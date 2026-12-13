import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const ref = value => ({ value })
function harness(api, refresh = async () => {}) {
  const storage = new Map(), session = ref({ id: 7 })
  let check, starts = 0, stops = 0
  const context = vm.createContext({
    ref, computed: fn => ({ get value() { return fn() } }),
    useProductApi: () => api, useRuntimeConfig: () => ({ public: { apiBase: 'https://market/api' } }), useAuthCredential: () => ref('bff-session'),
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    usePaymentPoll: fn => { check = fn; return { start() { starts++ }, dispose() { stops++ } } }
  })
  const source = fs.readFileSync(new URL('../app/composables/useTopupReward.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace('export const', 'const').replace(/import\.meta\.client/g, 'true')
  vm.runInContext(source + '\nglobalThis.create = useTopupReward', context)
  const reward = context.create({ session, refresh })
  return { reward, session, storage, check: () => check(() => true), starts: () => starts, stops: () => stops }
}

for (const status of ['pending', 'failed', 'fulfilled', 'not_eligible', 'legacy_fulfilled']) {
  test(`Reward ${status} uses backend confirmation and only refreshes terminal fulfillment`, async () => {
    let refreshes = 0, calls = 0
    const h = harness(async (url, options) => {
      calls++; assert.match(url, /topup\/reward-status$/); assert.equal(options.query.reference_id, 'PG-ORDER')
      return { success: true, data: { reference_id: 'PG-ORDER', reward_status: status } }
    }, async () => { refreshes++ })
    h.reward.start('PG-ORDER')
    const terminal = ['fulfilled', 'not_eligible', 'legacy_fulfilled'].includes(status)
    assert.equal(await h.check(), terminal); assert.equal(h.reward.status.value, status)
    assert.equal(refreshes, terminal ? 1 : 0); assert.equal(calls, 1)
    assert.equal(JSON.parse(h.storage.get('icmarket_topup_rewards:7')).length, terminal ? 0 : 1)
  })
}

test('Query loading blocks repeated retry and stale account responses cannot update reward state', async () => {
  let done
  const h = harness(() => new Promise(resolve => { done = resolve }))
  h.reward.start('PG-ORDER')
  const request = h.check()
  assert.equal(h.reward.busy.value, true)
  h.reward.retry(); h.reward.retry(); assert.equal(h.starts(), 1)
  h.session.value = { id: 8 }
  done({ success: true, data: { reference_id: 'PG-ORDER', reward_status: 'fulfilled' } })
  assert.equal(await request, false); assert.equal(h.reward.status.value, 'pending')
  assert.equal(h.reward.busy.value, false)
})

test('Failed refresh remains recoverable without issuing a payment or granting anything in browser', async () => {
  const h = harness(async () => ({ success: true, data: { reference_id: 'PG-ORDER', reward_status: 'fulfilled' } }), async () => { throw Error('offline') })
  h.reward.start('PG-ORDER'); assert.equal(await h.check(), false)
  assert.match(h.reward.message.value, /belum dapat diperbarui/)
  assert.deepEqual(JSON.parse(h.storage.get('icmarket_topup_rewards:7')), ['PG-ORDER'])
  h.reward.restore(); assert.equal(h.starts(), 2)
  h.reward.dispose(); assert.equal(h.stops(), 1)
})

test('Confirmed topup fulfillment refreshes wallet, voucher list, and badge profile together', async () => {
  let refresh, profileResult = { id: 7 }, walletCalls = 0, profileCalls = 0, voucherCalls = 0
  const context = vm.createContext({
    ref, definePageMeta() {}, computed: fn => ({ get value() { return fn() } }), watch() {}, onMounted() {}, onUnmounted() {},
    useRouter: () => ({}), useUiStore: () => ({ push() {} }), useRuntimeConfig: () => ({ public: { apiBase: 'https://market/api' } }),
    useAuthCredential: () => ref('bff-session'),
    useDemoAuth: () => ({ session: ref({ id: 7 }), fetchWallet: async () => { walletCalls++; return true }, syncSession: async force => { assert.equal(force, true); profileCalls++; return profileResult } }),
    useProductApi: () => async url => { assert.match(url, /my-vouchers$/); voucherCalls++; return { success: true, data: [{ code: 'T1M_TEST', type: 'flat', amount: 75000 }] } },
    useTopupReward: options => { refresh = options.refresh; return { message: ref(''), busy: ref(false) } },
    usePaymentPoll: () => ({})
  })
  const script = fs.readFileSync(new URL('../app/pages/topup.vue', import.meta.url), 'utf8').split('<script setup>')[1].split('</script>')[0].replace(/^import .*$/gm, '')
  vm.runInContext(script + '\nglobalThis.voucherList = vouchers', context)
  await refresh()
  assert.equal(walletCalls, 1); assert.equal(profileCalls, 1); assert.equal(voucherCalls, 1)
  assert.equal(context.voucherList.value[0].code, 'T1M_TEST')
  profileResult = null
  await assert.rejects(refresh(), /Data reward belum dapat diperbarui/)
})

test('DOKU topup checkout creates invoice with selected method, stores expires_at, and supports opening DOKU portal', async () => {
  const storage = new Map()
  let postPayload = null
  let redirectedUrl = null
  const context = vm.createContext({
    ref, definePageMeta() {}, computed: fn => ({ get value() { return fn() } }), watch() {}, onMounted() {}, onUnmounted() {},
    Date, Number, String, JSON, setTimeout() {}, clearTimeout() {}, setInterval() { return 1 }, clearInterval() {},
    window: { location: { set href(val) { redirectedUrl = val } }, open() {} },
    sessionStorage: {
      getItem: k => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    },
    useRouter: () => ({ push() {} }), useUiStore: () => ({ push() {} }), useRuntimeConfig: () => ({ public: { apiBase: 'https://market/api' } }),
    useAuthCredential: () => ref('bff-session'),
    useDemoAuth: () => ({ session: ref({ id: 7 }), syncSession: async () => ({ id: 7 }), fetchWallet: async () => true, walletBalance: ref(50000), walletStatus: ref('fresh'), walletHistories: ref([]), walletMeta: ref(null), initializeWallet: async () => true, walletInitializationPending: ref(false) }),
    useProductApi: () => async (url, options) => {
      postPayload = { url, body: options.body }
      return {
        success: true,
        data: {
          payment_url: 'https://sandbox.doku.com/checkout-link-v2/INV-ICZ-DOKU01',
          checkout_url: 'https://sandbox.doku.com/checkout-link-v2/INV-ICZ-DOKU01',
          qr_string: null,
          transactionId: 'INV-ICZ-DOKU01',
          order_id: 'INV-ICZ-DOKU01',
          expires_at: new Date(Date.now() + 1800000).toISOString(),
          provider: 'doku'
        }
      }
    },
    useTopupReward: () => ({ message: ref(''), busy: ref(false), restore() {}, start() {}, dispose() {} }),
    usePaymentPoll: () => ({ start() {}, stop() {}, dispose() {} })
  })
  const script = fs.readFileSync(new URL('../app/pages/topup.vue', import.meta.url), 'utf8').split('<script setup>')[1].split('</script>')[0].replace(/^import .*$/gm, '')
  vm.runInContext(script + '\nglobalThis.topupPage = { processTopup, selectedMethod, qrisUrl, pendingTransactionId, showQrisModal, goToDokuCheckout }', context)
  assert.equal(context.topupPage.selectedMethod.value, 'qris')
  await context.topupPage.processTopup()
  assert.equal(postPayload.body.method, 'qris')
  assert.equal(context.topupPage.qrisUrl.value, 'https://sandbox.doku.com/checkout-link-v2/INV-ICZ-DOKU01')
  assert.equal(context.topupPage.pendingTransactionId.value, 'INV-ICZ-DOKU01')
  assert.equal(context.topupPage.showQrisModal.value, true)
  context.topupPage.goToDokuCheckout()
  assert.equal(redirectedUrl, 'https://sandbox.doku.com/checkout-link-v2/INV-ICZ-DOKU01')
})

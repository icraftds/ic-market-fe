import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { ref, computed, watch } from 'vue'
import { selectedAddons, priceWithAddons } from '../app/utils/addons.js'

// Muat store/halaman .vue/.js di vm dengan auto-import Nuxt yang di-stub (tanpa Nuxt runtime).
const source = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8')
const scriptOf = (file) => source(file).split('<script setup>')[1].split('</script>')[0]
// Objek dari vm lintas-realm: bandingkan lewat JSON agar deepStrictEqual tidak gagal karena prototype.
const plain = (x) => JSON.parse(JSON.stringify(x))
const stripImports = (code) => code.replace(/^import .*$/gm, '').replace(/^export const /gm, 'const ').replace(/import\.meta\.client/g, 'true')

const productsById = {
  1: { id: 1, name: 'Satu', price: 10000, categoryName: 'Template', format: 'ZIP', seller: 'toko-a', sellerName: 'Toko A' },
  2: { id: 2, name: 'Dua', price: 20000, categoryName: 'Template', format: 'ZIP', seller: 'toko-a', sellerName: 'Toko A' },
  3: { id: 3, name: 'Tiga', price: 50000, categoryName: 'Plugin', format: 'ZIP', seller: 'toko-b', sellerName: 'Toko B' }
}

function loadCartStore({ dev = false, designMock = false, loggedIn = false } = {}) {
  const stored = new Map()
  const toasts = []
  let instance
  const context = vm.createContext({
    ref, computed, watch, mergeLines: undefined, selectedAddons, priceWithAddons,
    defineStore: (_id, setup) => () => (instance ||= setup()),
    useRuntimeConfig: () => ({ public: { designMock } }),
    useCatalogStore: () => ({ byId: (id) => productsById[id] || null, sellerBySlug: () => null }),
    useAuthStore: () => ({ isLoggedIn: loggedIn }),
    useUiStore: () => ({ push: (t) => toasts.push(t) }),
    cartTintById: {}, isMockMode: (o) => o.dev === true && o.designMock === true,
    cartApi: {}, parseStored: (raw) => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v : [] } catch { return [] } },
    mergeLines: (a) => a, itemsToPush: () => [],
    localStorage: { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k) },
    __dev: dev
  })
  const code = stripImports(source('../app/stores/cart.js')).replace(/import\.meta\.dev/g, '__dev')
  vm.runInContext(code + '\nglobalThis.useStore = useCartStore', context)
  return { store: context.useStore(), stored, toasts }
}

test('Cart selection toggles individual items and all items, and calculates selected totals (guest, API mode)', async () => {
  const { store, stored } = loadCartStore()
  assert.equal(store.count.value, 0) // mode API: tidak ada isi tiruan
  await store.add(1); await store.add(2); await store.add(3)
  await store.add(3) // produk digital: satu per keranjang
  assert.equal(store.count.value, 3)
  assert.equal(store.selectedCount.value, 3)
  assert.equal(store.selectedTotal.value, 80000)
  assert.equal(store.allSelected.value, true)

  store.toggle(1) // matikan Item 1
  assert.equal(store.selectedCount.value, 2)
  assert.equal(store.selectedTotal.value, 70000)
  assert.equal(store.allSelected.value, false)

  store.toggleAll(false)
  assert.equal(store.selectedCount.value, 0)
  assert.equal(store.selectedTotal.value, 0)
  store.toggleAll(true)
  assert.equal(store.selectedTotal.value, 80000)

  store.toggle(3)
  // Tamu: id + status pilih + salinan ringan data produk PUBLIK (supaya baris keranjang tampil tanpa API); tanpa data pribadi/token
  const saved = JSON.parse(stored.get('icmarket-cart-v2'))
  assert.deepEqual(saved.map((i) => [i.productId, i.selected]), [[1, true], [2, true], [3, false]])
  for (const i of saved) {
    assert.deepEqual(Object.keys(i).sort(), ['productId', 'selected', 'snap'])
    assert.equal(i.snap.id, i.productId)
    assert.equal(typeof i.snap.name, 'string')
    assert.equal(typeof i.snap.price, 'number')
    assert.equal('description' in i.snap, false) // tanpa teks panjang
  }

  store.dropSelected() // setelah checkout: hanya baris terpilih yang dibuang
  assert.deepEqual(plain(store.items.value.map((i) => i.productId)), [3])
})

test('Cart store memakai data tiruan hanya di dev + designMock, tidak di produksi', () => {
  assert.equal(loadCartStore({ dev: true, designMock: true }).store.count.value, 3)
  assert.equal(loadCartStore({ dev: false, designMock: true }).store.count.value, 0)
  assert.equal(loadCartStore({ dev: true, designMock: false }).store.count.value, 0)
})

test('Vouchers page Gunakan button saves pending voucher and routes to /cart when cart has items or / when empty', async () => {
  const stored = new Map()
  let routes = []

  let mockCart = [{ cart_id: 1, price: 50000 }]

  const context = vm.createContext({
    ref, onMounted() {}, definePageMeta() {},
    useRouter: () => ({ push: p => { routes.push(p) } }),
    useDemoAuth: () => ({ session: ref({ id: 1 }) }),
    useRuntimeConfig: () => ({ public: { apiBase: 'https://market/api' } }),
    useProductApi: () => async () => ({ success: true, data: [] }),
    useAuthCredential: () => ref('token'),
    useCart: () => ({ fetchCart: async () => mockCart }),
    localStorage: {
      getItem: k => stored.get(k) || null,
      setItem: (k, v) => stored.set(k, String(v)),
      removeItem: k => stored.delete(k)
    }
  })

  const voucherScript = fs.readFileSync(new URL('../app/pages/vouchers.vue', import.meta.url), 'utf8')
    .split('<script setup>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '')

  vm.runInContext(voucherScript + '\nglobalThis.page = { useVoucher }', context)

  // Case 1: Cart has items -> routes to /cart
  await context.page.useVoucher({ code: 'DISC50' })
  assert.equal(stored.get('icmarket_pending_voucher'), 'DISC50')
  assert.equal(routes.pop(), '/cart')

  // Case 2: Cart is empty -> routes to /
  mockCart = []
  await context.page.useVoucher({ code: 'EMPTY_CART_VOUCHER' })
  assert.equal(stored.get('icmarket_pending_voucher'), 'EMPTY_CART_VOUCHER')
  assert.equal(routes.pop(), '/')
})

function loadCheckout({ mock = false, lines, checkoutImpl, payImpl, voucherImpl, balance = 100000, reloadFails = false } = {}) {
  const calls = { checkout: [], pay: [], voucher: [], dropped: 0, removed: 0, reloaded: 0, toasts: [], sync: 0 }
  const cart = {
    lines: lines || [
      { productId: 1, selected: true, product: { price: 10000 } },
      { productId: 2, selected: false, product: { price: 20000 } },
      { productId: 3, selected: true, product: { price: 50000 } }
    ],
    get selectedTotal() { return this.lines.reduce((a, l) => a + (l.selected ? l.product.price : 0), 0) },
    dropSelected() { calls.dropped++ }, removeSelected() { calls.removed++ }, async reload() { calls.reloaded++ }
  }
  const wallet = { isMock: mock, balance, format: (n) => String(n), async syncBalance() { calls.sync++ } }
  const context = vm.createContext({
    ref, computed, watch() {}, onMounted() {}, definePageMeta() {}, useSeoMeta() {}, navigateTo() {},
    useAuthStore: () => ({ ensureSession: async () => {} }),
    validateVoucher: async (a) => { calls.voucher.push(a); if (voucherImpl) return voucherImpl(a); return { code: a.code, discount: 10000 } },
    useCartStore: () => cart, useWalletStore: () => wallet, useUiStore: () => ({ push: (t) => calls.toasts.push(t) }),
    checkoutOrder: async (a) => { calls.checkout.push(a); return checkoutImpl ? checkoutImpl(a) : { transaction_id: 'ORD-1', status: 'pending' } },
    payOrder: async (id) => { calls.pay.push(id); if (payImpl) return payImpl(id) },
    normalizeError: (e) => ({ message: e?.message || 'Terjadi kesalahan.' })
  })
  vm.runInContext(stripImports(scriptOf('../app/pages/checkout.vue')) + '\nglobalThis.page = { step, paying, lines, total, pay, paid, voucherCode, voucherDiscount, voucherError, applyVoucher, removeVoucher, payable, insufficient }', context)
  return { page: context.page, calls }
}

test('Checkout page (API mode) sends only selected items with iCoin method, pays the created order, then shows done', async () => {
  const { page, calls } = loadCheckout()
  assert.equal(page.voucherCode.value, '') // tanpa voucher: tidak mengirim voucherCode
  assert.equal(page.total.value, 60000)
  await page.pay()
  assert.deepEqual(plain(calls.checkout), [{ items: [{ productId: 1 }, { productId: 3 }], paymentMethod: 'icmarket_coins' }])
  assert.deepEqual(plain(calls.pay), ['ORD-1'])
  assert.equal(page.step.value, 'done')
  assert.deepEqual(plain(page.paid.value.map((l) => l.productId)), [1, 3])
  assert.equal(calls.dropped, 1); assert.equal(calls.removed, 0); assert.equal(calls.toasts.length, 0)
  assert.equal(calls.sync, 1) // saldo disegarkan
})

test('Checkout page (API mode) never shows success when the server rejects: error toast, stays on pay step, cart untouched', async () => {
  const a = loadCheckout({ checkoutImpl: () => { throw new Error('Produk tidak tersedia.') } })
  await a.page.pay()
  assert.equal(a.page.step.value, 'pay'); assert.equal(a.calls.pay.length, 0)
  assert.equal(a.calls.dropped, 0); assert.equal(a.calls.reloaded, 0)
  assert.deepEqual(plain(a.calls.toasts), [{ tone: 'danger', message: 'Produk tidak tersedia.' }])

  const b = loadCheckout({ payImpl: () => { throw new Error('Saldo iCoin tidak cukup.') } })
  await b.page.pay()
  assert.equal(b.page.step.value, 'pay'); assert.equal(b.calls.dropped, 0)
  assert.equal(b.calls.reloaded, 1) // pesanan sudah dibuat server: keranjang dimuat ulang
  assert.equal(b.calls.toasts[0].message, 'Saldo iCoin tidak cukup.')
  assert.equal(b.page.paying.value, false)
})

test('Checkout page skips pay for free orders already completed, and ignores double submit', async () => {
  const { page, calls } = loadCheckout({ checkoutImpl: () => ({ transaction_id: 'ORD-9', status: 'completed' }) })
  await Promise.all([page.pay(), page.pay()])
  assert.equal(calls.checkout.length, 1); assert.equal(calls.pay.length, 0)
  assert.equal(page.step.value, 'done')
})

test('Checkout page (mock mode) makes no API calls', async () => {
  const { page, calls } = loadCheckout({ mock: true })
  assert.equal(calls.voucher.length, 0) // voucher mode mock = toggle tiruan di UI, tanpa panggilan server
  await page.pay()
  assert.equal(calls.checkout.length, 0); assert.equal(calls.pay.length, 0)
  assert.equal(calls.removed, 1); assert.equal(page.step.value, 'done')
})

test('Checkout page (API mode) applies a server-validated voucher and sends its code with the order', async () => {
  const { page, calls } = loadCheckout()
  await page.applyVoucher('HEMAT10')
  assert.deepEqual(plain(calls.voucher), [{ code: 'HEMAT10', subtotal: 60000, items: [{ productId: 1 }, { productId: 3 }] }])
  assert.equal(page.voucherCode.value, 'HEMAT10')
  assert.equal(page.payable.value, 50000) // diskon dari SERVER (10.000), bukan hitungan klien
  await page.pay()
  assert.deepEqual(plain(calls.checkout), [{ items: [{ productId: 1 }, { productId: 3 }], paymentMethod: 'icmarket_coins', voucherCode: 'HEMAT10' }])
  assert.equal(page.voucherCode.value, '') // voucher dilepas setelah dipakai
})

test('Checkout page (API mode) shows the server reason for a rejected voucher and keeps the full total', async () => {
  const { page } = loadCheckout({ voucherImpl: async () => { throw new Error('Voucher sudah kedaluwarsa.') } })
  await page.applyVoucher('LAMA')
  assert.equal(page.voucherError.value, 'Voucher sudah kedaluwarsa.')
  assert.equal(page.voucherCode.value, '')
  assert.equal(page.payable.value, 60000)
})

test('Checkout page (API mode) blocks paying when the iCoin balance is not enough, without creating an order', async () => {
  const { page, calls } = loadCheckout({ balance: 20000 })
  assert.equal(page.insufficient.value, true)
  await page.pay()
  assert.equal(calls.checkout.length, 0)
  assert.equal(page.step.value, 'pay')
})

test('Cart add-on: harga baris dan total menyertakan add-on terpilih, lalu bisa dilepas', async () => {
  productsById[4] = { id: 4, name: 'Empat', price: 1000, categoryName: 'Software', format: 'ZIP', seller: 'toko-a', addons: [{ id: 'dep', name: 'Deploy', price: 500 }] }
  const { store } = loadCartStore()
  await store.add(4, ['dep'])
  assert.equal(store.selectedTotal.value, 1500)
  await store.add(4) // tombol kartu produk: pilihan tidak diubah
  assert.equal(store.selectedTotal.value, 1500)
  await store.setAddons(4, [])
  assert.equal(store.selectedTotal.value, 1000)
})

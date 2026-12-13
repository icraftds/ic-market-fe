<script setup>
const productApi = useProductApi()
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({ layout: 'storefront', middleware: 'require-login' })

const router = useRouter()
const { session, syncSession, fetchWallet, walletBalance, walletStatus, walletHistories, walletMeta, initializeWallet, walletInitializationPending } = useDemoAuth()

const isProcessing = ref(false)
const successMsg = ref('')
const showTnC = ref(false)
const showQrisModal = ref(false)
const showSuccessModal = ref(false)
const showExpiredModal = ref(false)
const qrisUrl = ref('')
const qrisString = ref('')
const topupAmount = ref(0)
const invoiceUncertain = ref(false)
const vouchers = ref([])
const config = useRuntimeConfig()
const token = useAuthCredential()
const historyPage = ref(1)
const loadHistory = async (page) => { historyPage.value = page; await fetchWallet(page) }
const isRefreshingWallet = ref(false)
const handleRetryWallet = async () => {
  if (isRefreshingWallet.value || walletInitializationPending.value) return
  isRefreshingWallet.value = true
  try {
    await initializeWallet(true)
    await fetchWallet(historyPage.value)
  } catch (err) {
    console.warn('Gagal menyinkronkan saldo:', err)
  } finally {
    isRefreshingWallet.value = false
  }
}
const qrisTimerInterval = ref(null)
const qrisTimeLeft = ref('30:00')
const pendingTransactionId = ref('')
let successTimer = null

const paymentMethods = [
  { id: 'doku', name: 'DOKU Checkout', sub: 'QRIS, Virtual Account (BCA, Mandiri, BRI, BNI), E-Wallet & Kartu', icon: 'material-symbols:credit-card-outline', badge: 'Semua Metode' },
  { id: 'qris', name: 'QRIS (DOKU)', sub: 'GoPay, OVO, DANA, LinkAja, ShopeePay, Mobile Banking', icon: 'material-symbols:qr-code-2', badge: 'Instan' }
]
const selectedMethod = ref('doku')
const activeTab = ref('topup')

const filterType = ref('all')
const filterDate = ref('all')

const filteredHistories = computed(() => {
  if (!walletHistories.value) return []

  return walletHistories.value.filter(h => {
    if (filterType.value !== 'all' && h.type !== filterType.value) return false

    if (filterDate.value !== 'all') {
      const date = new Date(h.created_at)
      const now = new Date()
      const diffTime = Math.abs(now - date)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      if (filterDate.value === '7days' && diffDays > 7) return false
      if (filterDate.value === '30days' && diffDays > 30) return false
    }

    return true
  })
})

const amounts = [
  { value: 1000, price: 1000, discount: 'Testing' },
  { value: 20000, price: 21000, discount: '' },
  { value: 50000, price: 51000, discount: '' },
  { value: 100000, price: 100000, discount: 'Bebas Admin' },
  { value: 250000, price: 250000, discount: '+ Voucher 5%' },
  { value: 500000, price: 500000, discount: '+ Voucher Rp 25rb' },
  { value: 1000000, price: 1000000, discount: '+ Voucher Rp 75rb & Sultan' }
]

const selectedAmount = ref(amounts[0])
const selectedMethodObj = computed(() => paymentMethods.find(m => m.id === selectedMethod.value) || paymentMethods[0])
const adminFee = computed(() => Math.max(0, Number(selectedAmount.value.price) - Number(selectedAmount.value.value)))

onMounted(async () => {
  await syncSession()
  await loadHistory(1)
  reward.restore()
  const owner = sessionStorage.getItem('icmarket_pending_qris_owner')
  invoiceUncertain.value = sessionStorage.getItem(`icmarket_topup_uncertain:${session.value?.id}`) === 'true'
  if (!session.value) {
    router.push('/login')
    return
  }

  // Restore pending DOKU / QRIS payment if any
  const pendingQris = sessionStorage.getItem('icmarket_pending_qris')
  const pendingQrisString = sessionStorage.getItem('icmarket_pending_qris_string')
  const pendingAmount = sessionStorage.getItem('icmarket_pending_qris_amount')
  const pendingTx = sessionStorage.getItem('icmarket_pending_qris_transaction')

  if (owner === String(session.value?.id) && (pendingQris || pendingQrisString)) {
    qrisUrl.value = pendingQris || ''
    qrisString.value = pendingQrisString || ''
    topupAmount.value = Number(pendingAmount) || 0
    pendingTransactionId.value = pendingTx || ''

    const expiresAt = Number(sessionStorage.getItem('icmarket_pending_qris_expires_at'))
    if (expiresAt && Date.now() >= expiresAt) {
      qrisTimeLeft.value = '00:00'
      showExpiredModal.value = true
    } else {
      showQrisModal.value = true
      startPolling()
      startQrisTimer()
    }
  }
})

const formatCoin = (value) => Number(value || 0).toLocaleString('id-ID')
const topupPriceForAmount = (val) => {
  const found = amounts.find(a => a.value === Number(val))
  return found ? found.price : Number(val || 0)
}

const processTopup = async () => {
  if (isProcessing.value || !session.value || invoiceUncertain.value || qrisUrl.value || qrisString.value) return

  isProcessing.value = true
  successMsg.value = ''

  try {
    sessionStorage.setItem(`icmarket_topup_uncertain:${session.value.id}`, 'true')
    invoiceUncertain.value = true

    const response = await productApi(`${config.public.apiBase}/topup`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${useAuthCredential().value}`
      },
      body: {
        amount: selectedAmount.value.value,
        method: selectedMethod.value
      }
    })

    const paymentLink = response.data?.payment_url || response.data?.checkout_url || ''
    const qrCodeString = response.data?.qr_string || ''
    const txId = response.data?.transactionId || response.data?.order_id || ''

    if (response.success && (paymentLink || qrCodeString)) {
      invoiceUncertain.value = false
      sessionStorage.removeItem(`icmarket_topup_uncertain:${session.value.id}`)
      sessionStorage.setItem('icmarket_pending_qris_owner', String(session.value.id))
      sessionStorage.setItem('icmarket_pending_qris_transaction', txId)
      pendingTransactionId.value = txId
      qrisUrl.value = paymentLink
      qrisString.value = qrCodeString
      topupAmount.value = selectedAmount.value.value

      sessionStorage.setItem('icmarket_pending_qris', qrisUrl.value)
      sessionStorage.setItem('icmarket_pending_qris_string', qrisString.value)
      sessionStorage.setItem('icmarket_pending_qris_amount', topupAmount.value)

      const backendExpiresAt = response.data?.expires_at ? new Date(response.data.expires_at).getTime() : 0
      const resolvedExpiresAt = backendExpiresAt && !Number.isNaN(backendExpiresAt)
        ? backendExpiresAt
        : Date.now() + (30 * 60 * 1000)
      sessionStorage.setItem('icmarket_pending_qris_expires_at', String(resolvedExpiresAt))

      showQrisModal.value = true
      startPolling()
      startQrisTimer()
    } else {
      alert(response.message || 'Gagal memproses Top Up')
    }
  } catch (error) {
    if ([400, 401, 403, 409, 422, 429].includes(error.response?.status || error.statusCode)) {
      invoiceUncertain.value = false
      sessionStorage.removeItem(`icmarket_topup_uncertain:${session.value.id}`)
    }
    if (invoiceUncertain.value) { alert('Invoice belum dapat dikonfirmasi. Periksa pembayaran atau hubungi dukungan sebelum membuat invoice baru.'); return }
    const status = error.response?.status
    const errorMsg = error.data?.message || error.message || ''

    if (status === 500 || status === 502 || status === 503 || status === 504 || status === 522 || errorMsg.includes('522') || errorMsg.toLowerCase().includes('doku')) {
      alert('Maaf Server Pembayaran DOKU sedang sibuk, silakan coba dalam beberapa saat.')
    } else {
      alert('Terjadi kesalahan saat memproses top up. Pastikan server backend berjalan.')
    }
  } finally {
    isProcessing.value = false
  }
}

const findTopupCredit = async (transactionId, amount) => {
  let page = 1
  let lastPage = 1
  do {
    const response = await productApi(`${config.public.apiBase}/wallet`, {
      headers: { Authorization: `Bearer ${token.value}` },
      query: { page, limit: 50, include_histories: 1 }
    })
    if (!response.success) throw new Error('Riwayat wallet belum tersedia.')
    const credit = response.data?.histories?.find(history =>
      String(history.reference_id) === transactionId && history.type === 'credit' && Number(history.amount) === amount
    )
    if (credit) return credit
    lastPage = Number(response.meta?.last_page || 1)
    page++
  } while (page <= lastPage)
  return null
}

const refreshTopupVouchers = async () => {
  const owner = String(session.value?.id)
  const response = await productApi(`${config.public.apiBase}/my-vouchers`, { headers: { Authorization: `Bearer ${token.value}` } })
  if (!response.success) throw Error('Daftar voucher belum tersedia.')
  if (String(session.value?.id) === owner) vouchers.value = response.data || []
}

const reward = useTopupReward({ session, refresh: async () => {
  const results = await Promise.allSettled([fetchWallet(), refreshTopupVouchers(), syncSession(true)])
  if (results.some(result => result.status === 'rejected' || result.value === false || result.value === null)) throw Error('Data reward belum dapat diperbarui.')
} })
const rewardMessage = reward.message
const rewardRefreshing = reward.busy

const poll = usePaymentPoll(async (isCurrent) => {
  const owner = String(session.value?.id)
  const transactionId = sessionStorage.getItem('icmarket_pending_qris_transaction')
  if (!transactionId || sessionStorage.getItem('icmarket_pending_qris_owner') !== owner) return false
  const credit = await findTopupCredit(transactionId, topupAmount.value)
  if (!isCurrent() || String(session.value?.id) !== owner || !credit) return false
  await fetchWallet()
  if (!isCurrent() || String(session.value?.id) !== owner) return false
  showQrisModal.value = false
  if (qrisTimerInterval.value) clearInterval(qrisTimerInterval.value)
  qrisUrl.value = ''
  qrisString.value = ''
  pendingTransactionId.value = ''
  invoiceUncertain.value = false
  sessionStorage.removeItem(`icmarket_topup_uncertain:${owner}`)
  for (const suffix of ['', '_string', '_amount', '_expires_at', '_owner', '_transaction']) sessionStorage.removeItem(`icmarket_pending_qris${suffix}`)
  successMsg.value = 'Topup iCoinz berhasil. Status reward ditampilkan terpisah.'
  reward.start(transactionId)
  successTimer = setTimeout(() => {
    if (String(session.value?.id) !== owner) return
    showSuccessModal.value = true
  }, 1500)
  return true
}, { isAuthenticated: () => !!session.value, onTimeout: () => { successMsg.value = 'Pembayaran masih diproses. Buka kembali detail pembayaran DOKU untuk memeriksa status top-up.' } })

const startPolling = () => poll.start()
const closeQrisModal = () => {
  showQrisModal.value = false
  poll.stop()
  if (qrisTimerInterval.value) clearInterval(qrisTimerInterval.value)
}
onUnmounted(() => { clearTimeout(successTimer); reward.dispose(); poll.dispose(); if (qrisTimerInterval.value) clearInterval(qrisTimerInterval.value) })

const startQrisTimer = () => {
  if (qrisTimerInterval.value) clearInterval(qrisTimerInterval.value)

  const updateTimer = () => {
    const expiresAt = Number(sessionStorage.getItem('icmarket_pending_qris_expires_at'))
    if (!expiresAt) return

    const now = Date.now()
    const diff = Math.floor((expiresAt - now) / 1000)

    if (diff <= 0) {
      qrisTimeLeft.value = '00:00'
      clearInterval(qrisTimerInterval.value)
      successMsg.value = 'Waktu pembayaran berakhir. Periksa saldo dan voucher sebelum membuat transaksi baru.'
      return
    }

    const m = String(Math.floor(diff / 60)).padStart(2, '0')
    const s = String(diff % 60).padStart(2, '0')
    qrisTimeLeft.value = `${m}:${s}`
  }

  updateTimer()
  qrisTimerInterval.value = setInterval(updateTimer, 1000)
}

const newTopupError = ref('')
const isManualChecking = ref(false)

const checkPaymentManually = async () => {
  if (isManualChecking.value || !session.value) return
  isManualChecking.value = true
  try {
    startPolling()
    await fetchWallet(historyPage.value)
  } finally {
    setTimeout(() => { isManualChecking.value = false }, 800)
  }
}

const beginNewTopup = () => {
  if (invoiceUncertain.value || isProcessing.value) return
  const storageKey = `icmarket_topup_invoices:${session.value.id}`
  const invoices = JSON.parse(sessionStorage.getItem(storageKey) || '[]')

  if (invoices.length >= 1) {
    const lastTime = Number(sessionStorage.getItem('icmarket_last_new_topup_time') || '0')
    const now = Date.now()
    if (now - lastTime < 60000) {
      newTopupError.value = 'Tunggu waktu 1 menit lagi untuk melakukan topup.'
      setTimeout(() => { newTopupError.value = '' }, 5000)
      return
    }
  }

  invoices.push({ transactionId: sessionStorage.getItem('icmarket_pending_qris_transaction'), payment_url: qrisUrl.value, qr_string: qrisString.value, amount: topupAmount.value })
  sessionStorage.setItem(storageKey, JSON.stringify(invoices))
  sessionStorage.setItem('icmarket_last_new_topup_time', Date.now().toString())

  closeQrisModal()
  qrisUrl.value = ''
  qrisString.value = ''
  pendingTransactionId.value = ''
  for (const suffix of ['', '_string', '_amount', '_expires_at', '_owner', '_transaction']) sessionStorage.removeItem(`icmarket_pending_qris${suffix}`)
  newTopupError.value = ''
}

const openInNewTab = () => {
  if (qrisUrl.value) {
    window.open(qrisUrl.value, '_blank', 'noopener,noreferrer')
  }
}

const goToDokuCheckout = () => {
  if (qrisUrl.value) {
    window.location.href = qrisUrl.value
  }
}

const handleOpenQris = () => {
  const expiresAt = Number(sessionStorage.getItem('icmarket_pending_qris_expires_at'))
  if (expiresAt && Date.now() >= expiresAt) {
    qrisTimeLeft.value = '00:00'
    showExpiredModal.value = true
    return
  }
  showQrisModal.value = true
  startPolling()
  startQrisTimer()
}
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:px-4 tw:pt-8 tw:pb-20 tw:lg:px-6">
    <!-- Top Header & Segmented Tabs -->
    <div class="tw:mb-6 tw:flex tw:flex-wrap tw:items-end tw:justify-between tw:gap-4">
      <div>
        <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.1em] tw:text-brand tw:uppercase">Dompet iCoin-Z</span>
        <h1 class="tw:mt-1 tw:mb-0 tw:font-display tw:text-[length:clamp(26px,3.2vw,36px)] tw:leading-[1.1] tw:font-extrabold tw:tracking-[-0.025em] tw:text-ink">Top Up iCoin-Z</h1>
        <p class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:text-ink-2">Isi saldo iCoin-Z instan untuk belanja aset digital dan layanan di IC Market.</p>
      </div>

      <div class="tw:inline-flex tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-1 tw:shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
        <button
          type="button"
          class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border-0 tw:px-4 tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:transition-colors"
          :class="activeTab === 'topup' ? 'tw:bg-ink tw:text-white' : 'tw:bg-transparent tw:text-ink-2 tw:hover:text-ink'"
          @click="activeTab = 'topup'"
        >
          <Icon name="material-symbols:add-card-outline" class="tw:size-4" aria-hidden="true" />
          Isi Saldo
        </button>
        <button
          type="button"
          class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border-0 tw:px-4 tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:transition-colors"
          :class="activeTab === 'history' ? 'tw:bg-ink tw:text-white' : 'tw:bg-transparent tw:text-ink-2 tw:hover:text-ink'"
          @click="activeTab = 'history'; loadHistory(historyPage)"
        >
          <Icon name="material-symbols:history" class="tw:size-4" aria-hidden="true" />
          Riwayat Transaksi
        </button>
      </div>
    </div>

    <!-- Wallet Balance Card -->
    <section class="tw:relative tw:mb-6 tw:overflow-hidden tw:rounded-[22px] tw:bg-gradient-to-br tw:from-[#0b1220] tw:via-[#13203a] tw:to-[#1d4ed8] tw:p-6 tw:text-white tw:shadow-[0_14px_36px_rgba(15,23,42,0.16)] tw:md:px-8 tw:md:py-7">
      <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:-top-20 tw:-right-16 tw:size-64 tw:rounded-full tw:bg-[#60a5fa]/20 tw:blur-3xl" />
      <div class="tw:relative tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-5">
        <div>
          <span class="tw:font-mono tw:text-[11px] tw:font-semibold tw:tracking-[0.08em] tw:text-[#bfdbfe] tw:uppercase">Saldo Aktif Anda</span>
          <div class="tw:mt-1.5 tw:flex tw:items-center tw:gap-3">
            <img src="/icoinz.svg" alt="iCoinz" class="tw:size-10 tw:shrink-0 tw:drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)]">
            <span class="tw:font-display tw:text-[length:clamp(30px,4vw,42px)] tw:leading-none tw:font-extrabold tw:tracking-[-0.02em] tw:text-white">
              {{ walletBalance === null ? '—' : formatCoin(walletBalance) }}
            </span>
            <span class="tw:self-end tw:pb-1 tw:font-mono tw:text-xs tw:font-semibold tw:text-[#93c5fd]">iCoin-Z</span>
          </div>
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2.5">
          <button
            v-if="walletStatus !== 'fresh' || walletInitializationPending"
            type="button"
            :disabled="isRefreshingWallet || walletInitializationPending"
            class="tw:m-0 tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-[#fde68a]/40 tw:bg-[#f59e0b]/20 tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-[#fef3c7] tw:hover:bg-[#f59e0b]/30 tw:disabled:opacity-60"
            @click="handleRetryWallet"
          >
            <Icon name="material-symbols:refresh" class="tw:size-4" :class="isRefreshingWallet || walletInitializationPending ? 'tw:animate-spin' : ''" aria-hidden="true" />
            {{ isRefreshingWallet || walletInitializationPending ? 'Menyinkronkan...' : 'Sinkronkan Saldo' }}
          </button>
          <span v-else class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-solid tw:border-white/15 tw:bg-white/10 tw:px-3.5 tw:py-1.5 tw:font-sans tw:text-xs tw:font-semibold tw:text-[#dcfce7]">
            <span class="tw:size-2 tw:rounded-full tw:bg-[#4ade80]" />
            Saldo Tersinkronisasi
          </span>
        </div>
      </div>
    </section>

    <!-- Status Banners -->
    <div class="tw:mb-6 tw:space-y-3">
      <!-- Pending DOKU Invoice Banner -->
      <div v-if="qrisUrl || qrisString" class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-4 tw:rounded-2xl tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:p-4">
        <div class="tw:flex tw:items-center tw:gap-3.5">
          <span class="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-brand tw:text-white">
            <Icon name="material-symbols:schedule" class="tw:size-5" aria-hidden="true" />
          </span>
          <div>
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
              <strong class="tw:font-sans tw:text-sm tw:text-ink">Menunggu Pembayaran DOKU</strong>
              <span class="tw:rounded-full tw:bg-white tw:px-2.5 tw:py-0.5 tw:font-mono tw:text-[11px] tw:font-bold tw:text-brand">{{ qrisTimeLeft }}</span>
            </div>
            <p class="tw:m-0 tw:mt-0.5 tw:font-sans tw:text-xs tw:text-ink-2">
              Top Up <strong>{{ formatCoin(topupAmount) }} iCoin-Z</strong> (Rp {{ formatCoin(topupPriceForAmount(topupAmount)) }})
              <span v-if="pendingTransactionId" class="tw:font-mono"> · #{{ pendingTransactionId }}</span>
            </p>
          </div>
        </div>
        <div class="tw:flex tw:flex-wrap tw:gap-2">
          <button
            type="button"
            class="tw:m-0 tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-xl tw:border-0 tw:bg-brand tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:hover:bg-[#1d4ed8]"
            @click="handleOpenQris"
          >
            <Icon name="material-symbols:credit-card-outline" class="tw:size-4" aria-hidden="true" />
            Buka Modal Pembayaran
          </button>
          <button
            v-if="!invoiceUncertain"
            type="button"
            class="tw:m-0 tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-xl tw:border tw:border-solid tw:border-[#cbd5e1] tw:bg-white tw:px-3.5 tw:font-sans tw:text-xs tw:font-bold tw:text-ink tw:hover:bg-[#f8fafc]"
            @click="beginNewTopup"
          >
            Ganti Nominal
          </button>
        </div>
      </div>

      <!-- Reward Status Alert -->
      <div v-if="rewardMessage" role="status" class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:rounded-2xl tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#f5f9ff] tw:p-4">
        <div class="tw:flex tw:items-start tw:gap-3">
          <Icon name="material-symbols:redeem" class="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-brand" aria-hidden="true" />
          <div>
            <div class="tw:font-sans tw:text-xs tw:font-bold tw:text-ink">Status Reward</div>
            <div class="tw:font-sans tw:text-xs tw:text-ink-2">{{ rewardMessage }}</div>
          </div>
        </div>
        <button
          type="button"
          :disabled="rewardRefreshing"
          class="tw:m-0 tw:inline-flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-line tw:bg-white tw:px-3 tw:font-sans tw:text-xs tw:font-bold tw:text-ink tw:hover:bg-subtle tw:disabled:opacity-50"
          @click="reward.retry"
        >
          <Icon name="material-symbols:refresh" class="tw:size-4" :class="rewardRefreshing ? 'tw:animate-spin' : ''" aria-hidden="true" />
          {{ rewardRefreshing ? 'Memperbarui...' : 'Cek Reward' }}
        </button>
      </div>

      <!-- Success / Uncertain Alert -->
      <div v-if="successMsg" role="status" class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-2xl tw:border tw:border-solid tw:border-[#bbf7d0] tw:bg-[#f0fdf4] tw:px-4 tw:py-3 tw:font-sans tw:text-sm tw:font-semibold tw:text-[#166534]">
        <Icon name="material-symbols:check-circle" class="tw:size-5 tw:shrink-0" aria-hidden="true" />
        <span>{{ successMsg }}</span>
      </div>

      <div v-if="invoiceUncertain" role="status" class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-2xl tw:border tw:border-solid tw:border-[#fde68a] tw:bg-[#fffbeb] tw:px-4 tw:py-3 tw:font-sans tw:text-xs tw:font-semibold tw:text-[#92400e]">
        <Icon name="material-symbols:warning-amber-rounded" class="tw:size-5 tw:shrink-0" aria-hidden="true" />
        <span>Invoice belum dapat dikonfirmasi. Periksa pembayaran atau hubungi dukungan sebelum membuat invoice baru.</span>
      </div>
    </div>

    <!-- TAB 1: TOP UP (2-Column Checkout UX) -->
    <div v-if="activeTab === 'topup'" id="topup-form" class="tw:grid tw:items-start tw:gap-6 tw:lg:grid-cols-[1.55fr_1fr]">
      <!-- Left: Steps -->
      <div class="tw:space-y-6">
        <!-- Step 1: Nominal -->
        <section class="tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-5 tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)] tw:md:p-6">
          <div class="tw:mb-4 tw:flex tw:items-center tw:gap-2.5">
            <span class="tw:grid tw:size-7 tw:place-items-center tw:rounded-lg tw:bg-brand tw:font-mono tw:text-xs tw:font-bold tw:text-white">1</span>
            <div>
              <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Pilih Nominal Top Up</h2>
              <p class="tw:m-0 tw:font-sans tw:text-xs tw:text-muted">Pilih jumlah iCoin-Z yang ingin ditambahkan ke dompetmu.</p>
            </div>
          </div>

          <div class="tw:grid tw:grid-cols-2 tw:gap-3 tw:sm:grid-cols-3">
            <button
              v-for="amt in amounts"
              :key="amt.value"
              type="button"
              class="tw:relative tw:m-0 tw:flex tw:cursor-pointer tw:flex-col tw:items-start tw:gap-1.5 tw:rounded-2xl tw:border-[1.5px] tw:border-solid tw:p-4 tw:text-left tw:transition-all"
              :class="selectedAmount.value === amt.value
                ? 'tw:border-brand tw:bg-[#f5f9ff] tw:shadow-[0_8px_22px_rgba(15,102,234,0.12)]'
                : 'tw:border-line tw:bg-surface tw:hover:border-[#cbd5e1] tw:hover:bg-[#fafaf8]'"
              @click="selectedAmount = amt"
            >
              <div class="tw:flex tw:w-full tw:items-center tw:justify-between tw:gap-2">
                <span class="tw:flex tw:items-center tw:gap-1.5 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">
                  <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:size-5 tw:shrink-0">
                  {{ formatCoin(amt.value) }}
                </span>
                <span
                  class="tw:grid tw:size-5 tw:shrink-0 tw:place-items-center tw:rounded-full tw:border tw:border-solid tw:transition-colors"
                  :class="selectedAmount.value === amt.value ? 'tw:border-brand tw:bg-brand tw:text-white' : 'tw:border-[#d4d4ce] tw:bg-white'"
                >
                  <Icon v-if="selectedAmount.value === amt.value" name="material-symbols:check" class="tw:size-3.5" aria-hidden="true" />
                </span>
              </div>

              <div class="tw:font-sans tw:text-xs tw:font-semibold tw:text-ink-2">
                Rp {{ formatCoin(amt.price) }}
              </div>

              <span
                v-if="amt.discount"
                class="tw:mt-0.5 tw:inline-flex tw:rounded-md tw:px-2 tw:py-0.5 tw:font-sans tw:text-[10.5px] tw:font-bold"
                :class="amt.discount === 'Testing' ? 'tw:bg-[#fef3c7] tw:text-[#92400e]' : 'tw:bg-[#dcfce7] tw:text-[#166534]'"
              >
                {{ amt.discount }}
              </span>
            </button>
          </div>

          <div class="tw:mt-4 tw:flex tw:items-start tw:gap-2.5 tw:rounded-xl tw:bg-[#f8fafc] tw:p-3.5 tw:font-sans tw:text-xs tw:leading-relaxed tw:text-ink-2">
            <Icon name="material-symbols:info-outline" class="tw:mt-0.5 tw:size-4 tw:shrink-0 tw:text-brand" aria-hidden="true" />
            <span>Voucher reward top up berlaku 7 hari (sekali pakai) untuk nominal tepat <strong>250.000</strong>, <strong>500.000</strong>, atau minimal <strong>1.000.000</strong>.</span>
          </div>
        </section>

        <!-- Step 2: Metode Pembayaran -->
        <section class="tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-5 tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)] tw:md:p-6">
          <div class="tw:mb-4 tw:flex tw:items-center tw:gap-2.5">
            <span class="tw:grid tw:size-7 tw:place-items-center tw:rounded-lg tw:bg-brand tw:font-mono tw:text-xs tw:font-bold tw:text-white">2</span>
            <div>
              <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Metode Pembayaran</h2>
              <p class="tw:m-0 tw:font-sans tw:text-xs tw:text-muted">Diproses aman via DOKU Payment Gateway langsung di modal.</p>
            </div>
          </div>

          <div class="tw:grid tw:gap-3 tw:sm:grid-cols-2">
            <button
              v-for="method in paymentMethods"
              :key="method.id"
              type="button"
              class="tw:m-0 tw:flex tw:cursor-pointer tw:items-start tw:gap-3 tw:rounded-2xl tw:border-[1.5px] tw:border-solid tw:p-4 tw:text-left tw:transition-all"
              :class="selectedMethod === method.id
                ? 'tw:border-brand tw:bg-[#f5f9ff] tw:shadow-[0_8px_22px_rgba(15,102,234,0.1)]'
                : 'tw:border-line tw:bg-surface tw:hover:border-[#cbd5e1]'"
              @click="selectedMethod = method.id"
            >
              <span
                class="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-xl"
                :class="selectedMethod === method.id ? 'tw:bg-brand tw:text-white' : 'tw:bg-[#f1f5f9] tw:text-ink-2'"
              >
                <Icon :name="method.icon" class="tw:size-5" aria-hidden="true" />
              </span>
              <div class="tw:min-w-0 tw:flex-1">
                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-1.5">
                  <span class="tw:font-sans tw:text-sm tw:font-bold tw:text-ink">{{ method.name }}</span>
                  <span class="tw:rounded-full tw:bg-[#eff6ff] tw:px-2 tw:py-0.5 tw:font-mono tw:text-[10px] tw:font-bold tw:text-brand">{{ method.badge }}</span>
                </div>
                <p class="tw:m-0 tw:mt-1 tw:font-sans tw:text-xs tw:leading-relaxed tw:text-muted">{{ method.sub }}</p>
              </div>
            </button>
          </div>
        </section>
      </div>

      <!-- Right: Sticky Checkout Summary -->
      <aside class="tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-5 tw:shadow-[0_4px_20px_rgba(15,23,42,0.05)] tw:md:p-6 tw:lg:sticky tw:lg:top-28">
        <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Ringkasan Top Up</h2>
        <p class="tw:m-0 tw:mt-0.5 tw:font-sans tw:text-xs tw:text-muted">Periksa detail sebelum membuka pembayaran DOKU.</p>

        <dl class="tw:m-0 tw:mt-5 tw:space-y-3 tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:pt-4 tw:font-sans tw:text-sm">
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
            <dt class="tw:text-ink-2">Saldo Diterima</dt>
            <dd class="tw:m-0 tw:flex tw:items-center tw:gap-1.5 tw:font-bold tw:text-ink">
              <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:size-4">
              +{{ formatCoin(selectedAmount.value) }} iCoin-Z
            </dd>
          </div>
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
            <dt class="tw:text-ink-2">Metode</dt>
            <dd class="tw:m-0 tw:font-semibold tw:text-ink">{{ selectedMethodObj.name }}</dd>
          </div>
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
            <dt class="tw:text-ink-2">Biaya Admin</dt>
            <dd class="tw:m-0 tw:font-semibold" :class="adminFee === 0 ? 'tw:text-ok' : 'tw:text-ink'">
              {{ adminFee === 0 ? 'Gratis' : `Rp ${formatCoin(adminFee)}` }}
            </dd>
          </div>
          <div v-if="selectedAmount.discount && selectedAmount.discount !== 'Testing'" class="tw:flex tw:items-center tw:justify-between tw:gap-2">
            <dt class="tw:text-ink-2">Bonus</dt>
            <dd class="tw:m-0 tw:rounded-md tw:bg-[#dcfce7] tw:px-2 tw:py-0.5 tw:text-xs tw:font-bold tw:text-[#166534]">{{ selectedAmount.discount }}</dd>
          </div>
        </dl>

        <div class="tw:mt-4 tw:flex tw:items-baseline tw:justify-between tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:pt-4">
          <span class="tw:font-sans tw:text-sm tw:font-bold tw:text-ink">Total Bayar</span>
          <span class="tw:font-display tw:text-2xl tw:font-extrabold tw:text-brand">Rp {{ formatCoin(selectedAmount.price) }}</span>
        </div>

        <button
          type="button"
          :disabled="isProcessing || invoiceUncertain || !!qrisUrl || !!qrisString"
          class="tw:m-0 tw:mt-5 tw:flex tw:min-h-12 tw:w-full tw:cursor-pointer tw:items-center tw:justify-center tw:gap-2 tw:rounded-xl tw:border-0 tw:bg-brand tw:px-5 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:shadow-[0_10px_24px_rgba(15,102,234,0.28)] tw:transition-colors tw:hover:bg-[#1d4ed8] tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
          @click="processTopup"
        >
          <Icon v-if="isProcessing" name="material-symbols:progress-activity" class="tw:size-5 tw:animate-spin" aria-hidden="true" />
          <Icon v-else name="material-symbols:verified-user-outline" class="tw:size-5" aria-hidden="true" />
          <span>{{ isProcessing ? 'Menyiapkan Pembayaran...' : `Bayar Rp ${formatCoin(selectedAmount.price)}` }}</span>
        </button>

        <div v-if="newTopupError" class="tw:mt-3 tw:rounded-xl tw:bg-[#fef2f2] tw:px-3.5 tw:py-2.5 tw:font-sans tw:text-xs tw:font-semibold tw:text-[#b91c1c]">
          {{ newTopupError }}
        </div>

        <p class="tw:m-0 tw:mt-3.5 tw:text-center tw:font-sans tw:text-[11.5px] tw:leading-relaxed tw:text-muted">
          Dengan melanjutkan, Anda menyetujui
          <a href="#" class="tw:font-semibold tw:text-brand tw:no-underline tw:hover:underline" @click.prevent="showTnC = true">Syarat &amp; Ketentuan</a>
          Top Up iCoin-Z.
        </p>

        <div class="tw:mt-4 tw:flex tw:items-center tw:justify-center tw:gap-4 tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:pt-3.5 tw:font-mono tw:text-[10.5px] tw:text-muted">
          <span class="tw:inline-flex tw:items-center tw:gap-1"><Icon name="material-symbols:lock-outline" class="tw:size-3.5 tw:text-ok" aria-hidden="true" />Terenkripsi DOKU</span>
          <span class="tw:inline-flex tw:items-center tw:gap-1"><Icon name="material-symbols:bolt-outline" class="tw:size-3.5 tw:text-brand" aria-hidden="true" />Saldo Otomatis</span>
        </div>
      </aside>
    </div>

    <!-- TAB 2: RIWAYAT TRANSAKSI -->
    <section v-if="activeTab === 'history'" class="tw:overflow-hidden tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-line tw:p-5">
        <div>
          <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Riwayat Transaksi iCoin-Z</h2>
          <p class="tw:m-0 tw:mt-0.5 tw:font-sans tw:text-xs tw:text-muted">Catatan pemasukan top up dan pengeluaran belanja.</p>
        </div>
        <div class="tw:flex tw:flex-wrap tw:gap-2.5">
          <UiSelect v-model="filterType" :options="[{ value: 'all', label: 'Semua Tipe' }, { value: 'credit', label: 'Pemasukan (Top Up)' }, { value: 'debit', label: 'Pengeluaran (Belanja)' }]" width="min(100%, 200px)" />
          <UiSelect v-model="filterDate" :options="[{ value: 'all', label: 'Semua Waktu' }, { value: '7days', label: '7 Hari Terakhir' }, { value: '30days', label: '30 Hari Terakhir' }]" width="min(100%, 180px)" />
        </div>
      </div>

      <div v-if="filteredHistories.length > 0" class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:min-w-[680px] tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-muted">
              <th class="tw:px-5 tw:py-3.5">Referensi</th>
              <th class="tw:px-4 tw:py-3.5">Deskripsi</th>
              <th class="tw:px-4 tw:py-3.5">Jumlah</th>
              <th class="tw:px-5 tw:py-3.5">Waktu</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="h in filteredHistories" :key="h.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:hover:bg-[#fafaf8]">
              <td class="tw:px-5 tw:py-3.5 tw:font-mono tw:text-xs tw:font-semibold tw:text-ink">{{ h.reference_id }}</td>
              <td class="tw:px-4 tw:py-3.5 tw:text-ink-2">{{ h.description }}</td>
              <td class="tw:px-4 tw:py-3.5">
                <span
                  class="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:px-2.5 tw:py-0.5 tw:font-sans tw:text-xs tw:font-bold"
                  :class="h.type === 'credit' ? 'tw:bg-[#dcfce7] tw:text-[#166534]' : 'tw:bg-[#fee2e2] tw:text-[#991b1b]'"
                >
                  {{ h.type === 'credit' ? '+' : '-' }}
                  <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:size-3.5">
                  {{ formatCoin(h.amount) }}
                </span>
              </td>
              <td class="tw:px-5 tw:py-3.5 tw:text-xs tw:text-muted">
                {{ new Date(h.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="tw:px-6 tw:py-14 tw:text-center">
        <Icon name="material-symbols:history" class="tw:mx-auto tw:size-10 tw:text-muted" aria-hidden="true" />
        <p class="tw:m-0 tw:mt-2 tw:font-sans tw:text-sm tw:font-semibold tw:text-ink">Tidak ada riwayat transaksi</p>
        <p class="tw:m-0 tw:mt-1 tw:font-sans tw:text-xs tw:text-muted">Transaksi top up dan belanja iCoin-Z kamu akan muncul di sini.</p>
      </div>

      <div v-if="walletMeta" class="tw:border-0 tw:border-t tw:border-solid tw:border-line tw:p-4">
        <ApiPagination :meta="{ ...walletMeta, current_page: historyPage }" :busy="isProcessing" @page="loadHistory" />
      </div>
    </section>

    <!-- MODAL: PEMBAYARAN DOKU / QRIS (EMBEDDED IN-MODAL) -->
    <Teleport to="body">
      <div v-if="showQrisModal" class="tw:fixed tw:inset-0 tw:z-[9990] tw:flex tw:items-center tw:justify-center tw:bg-[#0b1220]/70 tw:p-3 tw:backdrop-blur-sm tw:sm:p-5" @click.self="closeQrisModal">
        <div
          class="tw:flex tw:max-h-[92vh] tw:w-full tw:flex-col tw:overflow-hidden tw:rounded-[24px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-[0_24px_60px_rgba(15,23,42,0.35)]"
          :class="qrisString ? 'tw:max-w-[480px]' : 'tw:max-w-[820px]'"
        >
          <!-- Modal Header -->
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-line tw:bg-[#f8fafc] tw:px-5 tw:py-4">
            <div class="tw:flex tw:items-center tw:gap-3">
              <span class="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-brand tw:text-white">
                <Icon name="material-symbols:verified-user-outline" class="tw:size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 class="tw:m-0 tw:font-display tw:text-base tw:font-extrabold tw:text-ink">Pembayaran DOKU</h3>
                <div class="tw:mt-0.5 tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:font-mono tw:text-[11px] tw:text-muted">
                  <span class="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:bg-[#eff6ff] tw:px-2 tw:py-0.5 tw:font-bold tw:text-brand">
                    <Icon name="material-symbols:schedule" class="tw:size-3.5" aria-hidden="true" />
                    {{ qrisTimeLeft }}
                  </span>
                  <span v-if="pendingTransactionId">#{{ pendingTransactionId }}</span>
                </div>
              </div>
            </div>

            <div class="tw:flex tw:items-center tw:gap-1.5">
              <button
                v-if="qrisUrl"
                type="button"
                title="Buka di Tab Baru"
                class="tw:m-0 tw:grid tw:size-9 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border tw:border-solid tw:border-line tw:bg-white tw:text-ink-2 tw:hover:text-brand"
                @click="openInNewTab"
              >
                <Icon name="material-symbols:open-in-new" class="tw:size-[18px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Tutup"
                class="tw:m-0 tw:grid tw:size-9 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border tw:border-solid tw:border-line tw:bg-white tw:text-ink-2 tw:hover:text-ink"
                @click="closeQrisModal"
              >
                <Icon name="material-symbols:close" class="tw:size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <!-- Compact Payment Summary Strip -->
          <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-[#efefea] tw:bg-white tw:px-5 tw:py-3">
            <div>
              <div class="tw:font-sans tw:text-[11px] tw:font-semibold tw:text-muted">Total Tagihan</div>
              <div class="tw:font-display tw:text-xl tw:font-extrabold tw:text-ink">Rp {{ formatCoin(topupPriceForAmount(topupAmount)) }}</div>
            </div>
            <div class="tw:text-right">
              <div class="tw:font-sans tw:text-[11px] tw:font-semibold tw:text-muted">Saldo Diterima</div>
              <div class="tw:flex tw:items-center tw:justify-end tw:gap-1.5 tw:font-sans tw:text-sm tw:font-bold tw:text-brand">
                <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:size-4">
                +{{ formatCoin(topupAmount) }} iCoin-Z
              </div>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="tw:flex-1 tw:overflow-y-auto tw:bg-[#f8fafc] tw:p-4 tw:sm:p-5">
            <!-- Direct QRIS -->
            <template v-if="qrisString">
              <div class="tw:flex tw:flex-col tw:items-center tw:text-center">
                <p class="tw:m-0 tw:mb-3 tw:font-sans tw:text-sm tw:font-bold tw:text-ink">Scan QRIS di bawah untuk menyelesaikan pembayaran</p>
                <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-white tw:p-4 tw:shadow-sm">
                  <img :src="'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(qrisString)" alt="QRIS Code" class="tw:block tw:size-[220px]">
                </div>
                <p class="tw:m-0 tw:mt-3 tw:max-w-[340px] tw:font-sans tw:text-xs tw:leading-relaxed tw:text-muted">
                  Mendukung <strong>GoPay, OVO, DANA, ShopeePay, LinkAja</strong>, dan seluruh aplikasi Mobile Banking berstandar QRIS Nasional.
                </p>
              </div>
            </template>

            <!-- Embedded DOKU Checkout in Modal -->
            <template v-else-if="qrisUrl">
              <div class="tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-white tw:shadow-sm">
                <iframe
                  :src="qrisUrl"
                  title="DOKU Checkout Payment"
                  class="tw:block tw:h-[520px] tw:w-full tw:border-0"
                  allow="payment *"
                  referrerpolicy="no-referrer-when-downgrade"
                />
              </div>

              <div class="tw:mt-3 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-[#e2e8f0] tw:bg-white tw:px-3.5 tw:py-2.5">
                <span class="tw:font-sans tw:text-xs tw:text-muted">Halaman DOKU tidak termuat atau butuh redirect bank?</span>
                <div class="tw:flex tw:flex-wrap tw:gap-2">
                  <button
                    type="button"
                    class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-solid tw:border-line tw:bg-[#f8fafc] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-ink tw:hover:border-brand tw:hover:text-brand"
                    @click="openInNewTab"
                  >
                    <Icon name="material-symbols:open-in-new" class="tw:size-3.5" aria-hidden="true" />
                    Buka di Tab Baru
                  </button>
                  <button
                    type="button"
                    class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border-0 tw:bg-ink tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:hover:bg-ink-2"
                    @click="goToDokuCheckout"
                  >
                    Buka Halaman DOKU
                    <Icon name="material-symbols:arrow-forward" class="tw:size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </template>
          </div>

          <!-- Modal Footer: Auto-detection & Actions -->
          <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-t tw:border-solid tw:border-line tw:bg-white tw:px-5 tw:py-3.5">
            <div class="tw:flex tw:items-center tw:gap-2 tw:font-sans tw:text-xs tw:font-semibold tw:text-[#166534]">
              <span class="tw:size-2.5 tw:animate-pulse tw:rounded-full tw:bg-[#22c55e]" />
              <span>Otomatis mendeteksi pembayaran masuk...</span>
            </div>
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
              <button
                type="button"
                :disabled="isManualChecking"
                class="tw:m-0 tw:inline-flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-xl tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:px-3.5 tw:font-sans tw:text-xs tw:font-bold tw:text-brand tw:hover:bg-[#dbeafe] tw:disabled:opacity-50"
                @click="checkPaymentManually"
              >
                <Icon name="material-symbols:refresh" class="tw:size-4" :class="isManualChecking ? 'tw:animate-spin' : ''" aria-hidden="true" />
                {{ isManualChecking ? 'Memeriksa...' : 'Cek Status' }}
              </button>
              <button
                v-if="!invoiceUncertain"
                type="button"
                class="tw:m-0 tw:inline-flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-white tw:px-3 tw:font-sans tw:text-xs tw:font-bold tw:text-ink-2 tw:hover:bg-[#f8fafc] tw:hover:text-ink"
                @click="beginNewTopup"
              >
                Ganti Nominal
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL: SYARAT & KETENTUAN -->
    <Teleport to="body">
      <div v-if="showTnC" class="tw:fixed tw:inset-0 tw:z-[9995] tw:flex tw:items-center tw:justify-center tw:bg-[#0b1220]/70 tw:p-4 tw:backdrop-blur-sm" @click.self="showTnC = false">
        <div class="tw:flex tw:max-h-[85vh] tw:w-full tw:max-w-[560px] tw:flex-col tw:overflow-hidden tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-2xl">
          <div class="tw:flex tw:items-center tw:justify-between tw:border-0 tw:border-b tw:border-solid tw:border-line tw:px-5 tw:py-4">
            <div>
              <h3 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Syarat &amp; Ketentuan Top Up</h3>
              <p class="tw:m-0 tw:text-xs tw:text-muted">Ketentuan penggunaan saldo iCoin-Z di IC Market</p>
            </div>
            <button type="button" class="tw:m-0 tw:grid tw:size-8 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border tw:border-solid tw:border-line tw:bg-white tw:text-ink-2" @click="showTnC = false">
              <Icon name="material-symbols:close" class="tw:size-5" aria-hidden="true" />
            </button>
          </div>
          <div class="tw:space-y-4 tw:overflow-y-auto tw:p-5 tw:font-sans tw:text-sm tw:leading-relaxed tw:text-ink-2">
            <div class="tw:rounded-xl tw:border tw:border-solid tw:border-[#fde68a] tw:bg-[#fffbeb] tw:p-3.5 tw:text-xs tw:text-[#92400e]">
              <strong>Penting:</strong> Saldo iCoin-Z yang telah dibeli tidak dapat diuangkan kembali.
            </div>
            <ul class="tw:m-0 tw:space-y-2 tw:pl-5">
              <li>iCoin-Z adalah alat tukar virtual yang hanya berlaku di dalam ekosistem IC Market.</li>
              <li>Pastikan nominal top up dan metode pembayaran sudah sesuai sebelum melanjutkan.</li>
              <li>Batas transaksi harian: Rp 2.000.000 (Basic) / Rp 10.000.000 (Premium).</li>
              <li>Jika saldo bank terpotong namun iCoin-Z belum bertambah, hubungi dukungan maksimal 1x24 jam dengan bukti transaksi.</li>
            </ul>
          </div>
          <div class="tw:flex tw:justify-end tw:gap-2 tw:border-0 tw:border-t tw:border-solid tw:border-line tw:px-5 tw:py-3.5">
            <button type="button" class="tw:m-0 tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-brand tw:px-5 tw:py-2.5 tw:font-sans tw:text-xs tw:font-bold tw:text-white" @click="showTnC = false">Saya Mengerti</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL: TOP UP BERHASIL -->
    <Teleport to="body">
      <div v-if="showSuccessModal" class="tw:fixed tw:inset-0 tw:z-[9999] tw:flex tw:items-center tw:justify-center tw:bg-[#0b1220]/80 tw:p-4 tw:backdrop-blur-md" @click.self="showSuccessModal = false">
        <div class="tw:w-full tw:max-w-[400px] tw:rounded-[26px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-8 tw:text-center tw:shadow-2xl">
          <div class="tw:mx-auto tw:grid tw:size-20 tw:place-items-center tw:rounded-full tw:bg-[#dcfce7]">
            <img src="/icoinz.svg" alt="iCoinz" class="tw:size-12">
          </div>
          <span class="tw:mt-4 tw:inline-block tw:rounded-full tw:bg-[#dcfce7] tw:px-3 tw:py-1 tw:font-mono tw:text-[11px] tw:font-bold tw:text-[#166534]">TOP UP BERHASIL</span>
          <div class="tw:mt-3 tw:font-display tw:text-4xl tw:font-extrabold tw:text-ink">+{{ formatCoin(topupAmount) }}</div>
          <p class="tw:m-0 tw:mt-1.5 tw:font-sans tw:text-sm tw:text-ink-2">Saldo iCoin-Z Anda telah bertambah dan siap digunakan.</p>
          <button
            type="button"
            class="tw:m-0 tw:mt-6 tw:min-h-11 tw:w-full tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-brand tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:hover:bg-[#1d4ed8]"
            @click="showSuccessModal = false"
          >
            Selesai
          </button>
        </div>
      </div>
    </Teleport>

    <!-- MODAL: WAKTU HABIS -->
    <Teleport to="body">
      <div v-if="showExpiredModal" class="tw:fixed tw:inset-0 tw:z-[9995] tw:flex tw:items-center tw:justify-center tw:bg-[#0b1220]/70 tw:p-4 tw:backdrop-blur-sm" @click.self="showExpiredModal = false">
        <div class="tw:w-full tw:max-w-[380px] tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-7 tw:text-center tw:shadow-2xl">
          <div class="tw:mx-auto tw:grid tw:size-14 tw:place-items-center tw:rounded-full tw:bg-[#fee2e2] tw:text-[#dc2626]">
            <Icon name="material-symbols:schedule" class="tw:size-7" aria-hidden="true" />
          </div>
          <h3 class="tw:mt-4 tw:mb-1.5 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Waktu Pembayaran Berakhir</h3>
          <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-relaxed tw:text-ink-2">Invoice pembayaran sebelumnya sudah kedaluwarsa. Silakan buat transaksi top up baru.</p>
          <button
            type="button"
            class="tw:m-0 tw:mt-5 tw:min-h-11 tw:w-full tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-ink tw:font-sans tw:text-sm tw:font-bold tw:text-white"
            @click="showExpiredModal = false"
          >
            Tutup
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

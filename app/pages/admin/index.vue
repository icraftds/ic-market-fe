<script setup>
import { computed, onMounted, ref } from 'vue'

definePageMeta({ layout: 'dashboard' })

const productApi = useProductApi()
const config = useRuntimeConfig()
const authToken = useAuthCredential()

const loading = ref(true)
const stats = ref({
  total_users: 0,
  total_sellers: 0,
  total_buyers: 0,
  total_stores: 0,
  pending_stores: 0,
  total_orders: 0,
  total_products: 0,
  pending_applications: 0,
  open_reports: 0,
  recent_orders: []
})

const loadDashboard = async () => {
  loading.value = true
  try {
    const res = await productApi(`${config.public.apiBase}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (res.success && res.data) {
      stats.value = { ...stats.value, ...res.data }
    }
  } catch (e) {
    console.error('Gagal memuat dashboard admin', e)
  } finally {
    loading.value = false
  }
}

const kpis = computed(() => [
  {
    label: 'Total Pengguna',
    value: stats.value.total_users,
    sub: `${stats.value.total_sellers} Seller · ${stats.value.total_buyers} Buyer`,
    icon: 'material-symbols:group-outline',
    tone: 'tw:bg-[#eff6ff] tw:text-[#2563eb]',
    to: '/admin/users'
  },
  {
    label: 'Total Toko',
    value: stats.value.total_stores,
    sub: stats.value.pending_stores > 0 ? `${stats.value.pending_stores} menunggu approval` : 'Semua toko terverifikasi',
    icon: 'material-symbols:storefront-outline',
    tone: 'tw:bg-[#ecfdf5] tw:text-[#16a34a]',
    to: '/admin/stores'
  },
  {
    label: 'Total Produk',
    value: stats.value.total_products,
    sub: 'Katalog aktif & draft',
    icon: 'material-symbols:inventory-2-outline',
    tone: 'tw:bg-[#f5f3ff] tw:text-[#7c3aed]',
    to: '/admin/products'
  },
  {
    label: 'Total Pesanan',
    value: stats.value.total_orders,
    sub: 'Transaksi ekosistem',
    icon: 'material-symbols:receipt-long-outline',
    tone: 'tw:bg-[#fffbeb] tw:text-[#d97706]',
    to: '/admin/orders'
  }
])

const quickLinks = computed(() => [
  { to: '/admin/reports', title: 'Laporan Kendala', desc: 'Tinjau & tindak lanjuti kendala yang dikirim pengguna', badge: stats.value.open_reports || null, icon: 'material-symbols:report-problem-outline' },
  { to: '/admin/onboardings', title: 'Approval Onboarding', desc: 'Review pengajuan buka toko seller baru', badge: stats.value.pending_applications || null, icon: 'material-symbols:fact-check-outline' },
  { to: '/admin/users', title: 'Kelola Seller & Buyer', desc: 'Atur peran pengguna di ekosistem IC Market', icon: 'material-symbols:manage-accounts-outline' },
  { to: '/admin/stores', title: 'Manajemen Toko', desc: 'Setujui, aktifkan, atau tangguhkan toko', badge: stats.value.pending_stores || null, icon: 'material-symbols:store-outline' },
  { to: '/admin/payouts', title: 'Approval Payouts', desc: 'Proses permintaan penarikan dana seller', icon: 'material-symbols:payments-outline' },
  { to: '/admin/vouchers', title: 'Kelola Voucher', desc: 'Buat & atur promo publik maupun eksklusif', icon: 'material-symbols:sell-outline' },
  { to: '/admin/settings', title: 'Pengaturan Platform', desc: 'Atur biaya platform dan konfigurasi sistem', icon: 'material-symbols:settings-outline' }
])

const formatDate = (val) => {
  if (!val) return '-'
  return new Date(val).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const statusCls = (s) => {
  const v = String(s || '').toLowerCase()
  if (['completed', 'paid', 'success', 'selesai'].includes(v)) return 'tw:bg-[#dcfce7] tw:text-[#166534]'
  if (['cancelled', 'failed'].includes(v)) return 'tw:bg-[#fee2e2] tw:text-[#991b1b]'
  return 'tw:bg-[#fef3c7] tw:text-[#92400e]'
}

onMounted(loadDashboard)
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:space-y-6">
    <!-- Hero banner -->
    <section class="tw:relative tw:overflow-hidden tw:rounded-2xl tw:bg-gradient-to-r tw:from-[#0b1220] tw:via-[#13203a] tw:to-[#1e3a8a] tw:p-6 tw:text-white tw:shadow-[0_10px_30px_rgba(15,23,42,0.14)]">
      <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:-top-16 tw:-right-12 tw:size-56 tw:rounded-full tw:bg-[#3b82f6]/25 tw:blur-3xl" />
      <div class="tw:relative tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-4">
        <div>
          <span class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:bg-white/10 tw:px-3 tw:py-1 tw:font-mono tw:text-[11px] tw:font-semibold tw:text-[#bfdbfe]">
            <Icon name="material-symbols:verified-user-outline" class="tw:size-3.5" aria-hidden="true" />
            SUPER ADMIN · icraft.digitals@gmail.com
          </span>
          <h2 class="tw:mt-2.5 tw:mb-1 tw:font-display tw:text-2xl tw:font-extrabold tw:tracking-[-0.02em] tw:text-white">Pusat Kendali IC Market</h2>
          <p class="tw:m-0 tw:font-sans tw:text-sm tw:text-[#cbd5e1]">Kelola seluruh approval toko, seller, buyer, produk, pesanan, voucher, dan payout dalam satu tempat.</p>
        </div>
        <button
          type="button"
          class="tw:m-0 tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-white/20 tw:bg-white/10 tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:transition-colors tw:hover:bg-white/20"
          @click="loadDashboard"
        >
          <Icon name="material-symbols:refresh" class="tw:size-4" :class="loading ? 'tw:animate-spin' : ''" aria-hidden="true" />
          Segarkan Data
        </button>
      </div>
    </section>

    <!-- KPI Grid -->
    <section class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:xl:grid-cols-4">
      <NuxtLink
        v-for="k in kpis"
        :key="k.label"
        :to="k.to"
        class="tw:group tw:flex tw:flex-col tw:gap-3 tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-5 tw:no-underline tw:shadow-[0_2px_10px_rgba(15,23,42,0.03)] tw:transition-all tw:hover:-translate-y-0.5 tw:hover:border-[#cbd5e1] tw:hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
      >
        <div class="tw:flex tw:items-center tw:justify-between">
          <span class="tw:font-sans tw:text-xs tw:font-semibold tw:text-[#64748b]">{{ k.label }}</span>
          <span class="tw:grid tw:size-9 tw:place-items-center tw:rounded-xl" :class="k.tone">
            <Icon :name="k.icon" class="tw:size-5" aria-hidden="true" />
          </span>
        </div>
        <div class="tw:font-display tw:text-3xl tw:font-extrabold tw:tracking-[-0.02em] tw:text-[#0f172a]">
          {{ loading ? '—' : Number(k.value || 0).toLocaleString('id-ID') }}
        </div>
        <div class="tw:font-sans tw:text-xs tw:font-medium tw:text-[#64748b]">{{ k.sub }}</div>
      </NuxtLink>
    </section>

    <!-- Quick Actions -->
    <section>
      <div class="tw:mb-3 tw:flex tw:items-center tw:justify-between">
        <h3 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-[#0f172a]">Aksi Cepat &amp; Approval</h3>
      </div>
      <div class="tw:grid tw:gap-3.5 tw:sm:grid-cols-2 tw:lg:grid-cols-3">
        <NuxtLink
          v-for="item in quickLinks"
          :key="item.to"
          :to="item.to"
          class="tw:flex tw:items-start tw:gap-3.5 tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4 tw:no-underline tw:transition-all tw:hover:border-[#93c5fd] tw:hover:bg-[#f8fbff]"
        >
          <span class="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[#eff6ff] tw:text-[#2563eb]">
            <Icon :name="item.icon" class="tw:size-5" aria-hidden="true" />
          </span>
          <div class="tw:min-w-0 tw:flex-1">
            <div class="tw:flex tw:items-center tw:gap-2">
              <span class="tw:font-sans tw:text-sm tw:font-bold tw:text-[#0f172a]">{{ item.title }}</span>
              <span v-if="item.badge" class="tw:rounded-full tw:bg-[#ef4444] tw:px-2 tw:py-0.5 tw:font-mono tw:text-[10px] tw:font-bold tw:text-white">{{ item.badge }}</span>
            </div>
            <p class="tw:m-0 tw:mt-0.5 tw:font-sans tw:text-xs tw:leading-relaxed tw:text-[#64748b]">{{ item.desc }}</p>
          </div>
          <Icon name="material-symbols:chevron-right" class="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-[#94a3b8]" aria-hidden="true" />
        </NuxtLink>
      </div>
    </section>

    <!-- Recent Orders -->
    <section class="tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      <div class="tw:flex tw:items-center tw:justify-between tw:border-0 tw:border-b tw:border-solid tw:border-[#e5e9f0] tw:px-5 tw:py-4">
        <div>
          <h3 class="tw:m-0 tw:font-display tw:text-base tw:font-extrabold tw:text-[#0f172a]">Pesanan Terbaru</h3>
          <p class="tw:m-0 tw:mt-0.5 tw:font-sans tw:text-xs tw:text-[#64748b]">5 transaksi terakhir di IC Market</p>
        </div>
        <NuxtLink to="/admin/orders" class="tw:font-sans tw:text-xs tw:font-bold tw:text-[#2563eb] tw:no-underline tw:hover:underline">Lihat semua →</NuxtLink>
      </div>

      <div v-if="!stats.recent_orders?.length" class="tw:px-5 tw:py-10 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">
        {{ loading ? 'Memuat data pesanan...' : 'Belum ada pesanan terbaru.' }}
      </div>
      <div v-else class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-[#64748b]">
              <th class="tw:px-5 tw:py-3">Order ID</th>
              <th class="tw:px-4 tw:py-3">Pembeli</th>
              <th class="tw:px-4 tw:py-3">Total</th>
              <th class="tw:px-4 tw:py-3">Status</th>
              <th class="tw:px-5 tw:py-3">Waktu</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in stats.recent_orders" :key="o.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#f1f5f9] tw:hover:bg-[#fafbfd]">
              <td class="tw:px-5 tw:py-3 tw:font-mono tw:text-xs tw:font-semibold tw:text-[#0f172a]">#{{ o.transaction_id || `ORD-${String(o.id).padStart(5, '0')}` }}</td>
              <td class="tw:px-4 tw:py-3">
                <div class="tw:font-semibold tw:text-[#0f172a]">{{ o.buyer?.name || '-' }}</div>
                <div class="tw:text-xs tw:text-[#64748b]">{{ o.buyer?.email || '' }}</div>
              </td>
              <td class="tw:px-4 tw:py-3 tw:font-semibold tw:text-[#0f172a]">Rp {{ Number(o.total_amount || 0).toLocaleString('id-ID') }}</td>
              <td class="tw:px-4 tw:py-3">
                <span class="tw:inline-flex tw:rounded-full tw:px-2.5 tw:py-0.5 tw:text-[11px] tw:font-bold tw:capitalize" :class="statusCls(o.status)">{{ o.status }}</span>
              </td>
              <td class="tw:px-5 tw:py-3 tw:text-xs tw:text-[#64748b]">{{ formatDate(o.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

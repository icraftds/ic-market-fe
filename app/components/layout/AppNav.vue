<script setup>
/**
 * AppNav: baris kedua header (tautan utama + chip kepercayaan). Papan V2Home.
 * Tautan yang bergantung peran: Toko Saya (seller), Pesanan/Voucher (login), Seller Center (seller).
 */
import { computed } from 'vue'
import { sellerNavItem } from '~/utils/onboardingRouting'

defineProps({
  compact: { type: Boolean, default: false }
})

const route = useRoute()
const auth = useAuthStore()
// Menu toko mengikuti status sesi + aplikasi; disembunyikan sampai sesi terbaca (tanpa kedip label salah).
const sellerItem = computed(() => sellerNavItem({ role: auth.role, hasStore: auth.hasStore, applicationStatus: auth.applicationStatus }))

const links = computed(() => {
  const list = [
    { label: 'Beranda', to: '/', exact: true, tone: 'plain' },
    { label: 'Game-Z', to: '/game-z', tone: 'plain' }
  ]
  if (auth.ready && sellerItem.value.kind === 'store') list.push({ label: 'Toko Saya', to: auth.user?.storeSlug ? `/store/${auth.user.storeSlug}` : '/seller', tone: 'plain' })
  else if (auth.ready) list.push({ label: sellerItem.value.label, to: sellerItem.value.to, tone: 'plain' })
  if (!auth.isSeller) list.push({ label: 'Jasa Hosting', to: '/hosting', tone: 'plain' })
  if (auth.isLoggedIn) {
    list.push({ label: 'Pesanan Saya', to: '/orders', tone: 'plain' }, { label: 'Voucher Saya', to: '/vouchers', tone: 'plain' })
  }
  if (auth.ready && sellerItem.value.kind === 'store') list.push({ label: 'Seller Center', to: '/seller', tone: 'brand' })
  if (auth.ready && auth.role === 'admin') list.push({ label: 'Admin Panel', to: '/admin', tone: 'brand' })
  return list
})

const isActive = (l) => (l.exact ? route.path === l.to : route.path === l.to || route.path.startsWith(`${l.to}/`))
const linkCls = (l) => {
  if (isActive(l)) return 'tw:rounded-lg tw:bg-[#eef4ff] tw:text-brand'
  return l.tone === 'brand' ? 'tw:text-brand' : 'tw:text-[#44443f]'
}
</script>

<template>
  <div
    class="tw:relative tw:z-10 tw:border-0 tw:border-t tw:border-b tw:border-solid tw:border-t-[#efefea] tw:border-b-line tw:transition-all tw:duration-200"
    :class="compact ? 'tw:bg-[#fcfcfb]/95 tw:backdrop-blur-md' : 'tw:bg-[#fcfcfb]'"
  >
    <nav
      aria-label="Navigasi utama"
      class="tw:mx-auto tw:flex tw:max-w-[1200px] tw:flex-wrap tw:items-center tw:gap-1.5 tw:px-6 tw:font-sans tw:font-semibold tw:transition-all tw:duration-200"
      :class="compact ? 'tw:py-1 tw:text-[12px]' : 'tw:py-1.5 tw:text-[13px]'"
    >
      <template v-for="l in links" :key="l.label">
        <NuxtLink
          :to="l.to"
          :aria-current="isActive(l) ? 'page' : undefined"
          class="tw:flex tw:items-center tw:gap-1.5 tw:rounded-lg tw:no-underline tw:transition-all tw:duration-200 tw:hover:text-brand tw:focus-visible:ring-[3px] tw:focus-visible:ring-brand/30 tw:focus-visible:outline-none"
          :class="[linkCls(l), compact ? 'tw:px-2.5 tw:py-1' : 'tw:px-3 tw:py-1.5']"
        >
          {{ l.label }}
        </NuxtLink>
      </template>
      <span class="tw:ml-auto tw:flex tw:flex-wrap tw:gap-2 tw:font-semibold tw:transition-all tw:duration-200" :class="compact ? 'tw:text-[10px]' : 'tw:text-[11px]'">
        <span class="tw:rounded-full tw:bg-[#efefea] tw:text-[#5b5b55] tw:transition-all tw:duration-200" :class="compact ? 'tw:px-2 tw:py-[3px]' : 'tw:px-2.5 tw:py-[5px]'">50+ Produk Digital</span>
        <span class="tw:rounded-full tw:bg-[#efefea] tw:text-[#5b5b55] tw:transition-all tw:duration-200" :class="compact ? 'tw:px-2 tw:py-[3px]' : 'tw:px-2.5 tw:py-[5px]'">Support 30 Hari</span>
      </span>
    </nav>
  </div>
</template>

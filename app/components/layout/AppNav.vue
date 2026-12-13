<script setup>
/**
 * AppNav: baris kedua header (tautan utama + chip kepercayaan). Papan V2Home.
 * Tautan yang bergantung peran: Toko Saya (seller), Pesanan/Voucher (login), Seller Center (seller).
 */
import { computed } from 'vue'
import { sellerNavItem } from '~/utils/onboardingRouting'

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
  return list
})

const isActive = (l) => (l.exact ? route.path === l.to : route.path === l.to || route.path.startsWith(`${l.to}/`))
const linkCls = (l) => {
  if (isActive(l)) return 'tw:rounded-lg tw:bg-[#eef4ff] tw:text-brand'
  return l.tone === 'brand' ? 'tw:text-brand' : 'tw:text-[#44443f]'
}
</script>

<template>
  <div class="tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:bg-[#fcfcfb]">
    <nav aria-label="Navigasi utama" class="tw:mx-auto tw:flex tw:max-w-[1200px] tw:flex-wrap tw:items-center tw:gap-1.5 tw:px-6 tw:py-1.5 tw:font-sans tw:text-[13px] tw:font-semibold">
      <template v-for="l in links" :key="l.label">
        <NuxtLink
          :to="l.to"
          :aria-current="isActive(l) ? 'page' : undefined"
          class="tw:flex tw:items-center tw:gap-1.5 tw:rounded-lg tw:px-3 tw:py-1.5 tw:no-underline tw:transition-colors tw:hover:text-brand tw:focus-visible:ring-[3px] tw:focus-visible:ring-brand/30 tw:focus-visible:outline-none"
          :class="linkCls(l)"
        >
          {{ l.label }}
        </NuxtLink>
      </template>
      <span class="tw:ml-auto tw:flex tw:flex-wrap tw:gap-2 tw:text-[11px] tw:font-semibold">
        <span class="tw:rounded-full tw:bg-[#efefea] tw:px-2.5 tw:py-[5px] tw:text-[#5b5b55]">50+ Produk Digital</span>
        <span class="tw:rounded-full tw:bg-[#efefea] tw:px-2.5 tw:py-[5px] tw:text-[#5b5b55]">Support 30 Hari</span>
      </span>
    </nav>
  </div>
</template>

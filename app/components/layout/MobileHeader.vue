<script setup>
/**
 * MobileHeader: header ponsel beranda (V2Mobile #1): logo, chip iCoin, keranjang, avatar (membuka drawer),
 * kolom cari, dan navigasi geser horizontal.
 */
import { sellerNavItem } from '~/utils/onboardingRouting'

defineProps({
  compact: { type: Boolean, default: false }
})

const auth = useAuthStore()
const wallet = useWalletStore()
const cart = useCartStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const focused = ref(false)
const searchWrap = ref(null)
const openSuggest = computed(() => focused.value && q.value.trim().length > 0)

watch(() => route.query.q, (v) => {
  q.value = typeof v === 'string' ? v : ''
  focused.value = false
})
watch(() => route.fullPath, () => { focused.value = false })

const onDocPointerDown = (e) => {
  if (focused.value && searchWrap.value && !searchWrap.value.contains(e.target)) focused.value = false
}
onMounted(() => document.addEventListener('pointerdown', onDocPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocPointerDown))
const coin = computed(() => {
  const n = Number(wallet.balance) || 0
  const f = (v, d) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: d }).format(v)
  return n >= 1000000 ? `${f(n / 1000000, 2)} jt` : f(n, 0)
})
const sellerItem = computed(() => sellerNavItem({ role: auth.role, hasStore: auth.hasStore, applicationStatus: auth.applicationStatus }))
// Menu toko menunggu sesi terbaca agar label tidak berganti setelah tampil.
const links = computed(() => [
  { label: 'Beranda', to: '/', exact: true, tone: 'plain' },
  { label: 'Game-Z', to: '/game-z', tone: 'plain' },
  ...(auth.ready ? [{ label: sellerItem.value.label, to: sellerItem.value.to, tone: 'plain' }] : []),
  { label: 'Pesanan', to: '/orders', tone: 'plain' },
  { label: 'Voucher', to: '/vouchers', tone: 'plain' }
])
const isActive = (l) => (l.exact ? route.path === l.to : route.path === l.to || route.path.startsWith(`${l.to}/`))

function submit() {
  const term = q.value.trim()
  focused.value = false
  router.push(term ? { path: '/cari', query: { q: term } } : '/cari')
}

const hit = "tw:relative tw:after:absolute tw:after:-inset-2.5 tw:after:content-['']"
</script>

<template>
  <header
    class="tw:flex tw:flex-col tw:border-0 tw:border-b tw:border-solid tw:border-line tw:px-4 tw:transition-all tw:duration-200"
    :class="compact ? 'tw:gap-1.5 tw:bg-surface/95 tw:pt-2 tw:pb-1.5 tw:backdrop-blur-md' : 'tw:gap-2.5 tw:bg-surface tw:pt-3 tw:pb-2.5'"
  >
    <div class="tw:flex tw:items-center tw:justify-between">
      <NuxtLink to="/" aria-label="IC Market" class="tw:font-display tw:text-[22px] tw:font-extrabold tw:tracking-[-0.02em] tw:text-ink tw:no-underline">
        <img
          src="/logo-market.webp"
          alt="IC Market"
          width="126"
          height="24"
          class="tw:block tw:w-auto tw:transition-all tw:duration-200"
          :class="compact ? 'tw:h-5' : 'tw:h-6'"
        >
      </NuxtLink>
      <span class="tw:flex tw:items-center tw:transition-all tw:duration-200" :class="compact ? 'tw:gap-2.5' : 'tw:gap-3'">
        <NuxtLink
          to="/topup"
          :aria-label="`Saldo iCoin ${coin}, isi saldo`"
          class="tw:flex tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-[#e8f0ff] tw:bg-[#f5f9ff] tw:font-sans tw:font-bold tw:text-ink tw:no-underline tw:transition-all tw:duration-200"
          :class="[hit, compact ? 'tw:px-1.5 tw:py-0.5 tw:text-[10.5px]' : 'tw:px-2 tw:py-1 tw:text-[11.5px]']"
        >
          <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:shrink-0 tw:transition-all tw:duration-200" :class="compact ? 'tw:size-4' : 'tw:size-[18px]'">{{ coin }}
        </NuxtLink>
        <NuxtLink
          to="/cart"
          :aria-label="cart.count ? `Keranjang, ${cart.count} item` : 'Keranjang'"
          class="tw:flex tw:text-ink"
          :class="hit"
        >
          <Icon name="material-symbols:shopping-cart-outline" class="tw:transition-all tw:duration-200" :class="compact ? 'tw:size-[19px]' : 'tw:size-[22px]'" aria-hidden="true" />
        </NuxtLink>
        <button
          type="button"
          aria-label="Buka menu"
          aria-haspopup="dialog"
          :aria-expanded="ui.mobileNavOpen"
          class="tw:m-0 tw:grid tw:cursor-pointer tw:place-items-center tw:rounded-full tw:border-0 tw:bg-[#0ea5e9] tw:p-0 tw:font-sans tw:font-bold tw:text-white tw:transition-all tw:duration-200 tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:ring-offset-2 tw:focus-visible:outline-none"
          :class="[hit, compact ? 'tw:size-6 tw:text-[11px]' : 'tw:size-7 tw:text-xs']"
          @click="ui.toggleMobileNav()"
        >
          <span v-if="auth.ready && auth.isLoggedIn" aria-hidden="true">{{ auth.user.initial }}</span>
          <Icon v-else-if="auth.ready" name="material-symbols:person-outline" class="tw:size-3.5" aria-hidden="true" />
        </button>
      </span>
    </div>

    <div ref="searchWrap" class="tw:relative">
      <form
        role="search"
        class="tw:m-0 tw:flex tw:overflow-hidden tw:border-[1.5px] tw:border-solid tw:bg-[#f5f5f7] tw:transition-all tw:duration-200"
        :class="[
          compact ? 'tw:min-h-9 tw:rounded-[10px]' : 'tw:min-h-11 tw:rounded-xl',
          focused ? 'tw:border-brand tw:bg-surface' : 'tw:border-[#e8e8e8]'
        ]"
        @submit.prevent="submit"
      >
        <label for="mobile-header-q" class="tw:sr-only">Cari produk</label>
        <input
          id="mobile-header-q"
          v-model="q"
          type="search"
          autocomplete="off"
          placeholder="Cari template, UI kit…"
          class="tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:px-3 tw:font-sans tw:font-medium tw:text-ink tw:outline-none tw:transition-all tw:duration-200 tw:placeholder:text-muted"
          :class="compact ? 'tw:py-1.5 tw:text-[12.5px]' : 'tw:py-[11px] tw:text-[13.5px]'"
          @focus="focused = true"
          @keydown.esc="focused = false"
        >
        <button
          type="submit"
          class="ui-still tw:m-0 tw:flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:border-0 tw:bg-brand tw:font-sans tw:font-bold tw:text-white tw:transition-all tw:duration-200 tw:focus-visible:ring-2 tw:focus-visible:ring-inset tw:focus-visible:ring-white tw:focus-visible:outline-none"
          :class="compact ? 'tw:px-3 tw:text-[11.5px]' : 'tw:px-3.5 tw:text-[12.5px]'"
        ><Icon name="material-symbols:search" class="tw:size-4 tw:shrink-0" aria-hidden="true" />Cari</button>
      </form>
      <LayoutSearchSuggest v-if="openSuggest" :query="q" listbox-id="saran-pencarian-mobile" @select="focused = false" />
    </div>

    <nav
      aria-label="Navigasi utama"
      class="tw:flex tw:gap-1.5 tw:overflow-x-auto tw:font-sans tw:font-semibold tw:whitespace-nowrap tw:transition-all tw:duration-200 tw:[scrollbar-width:none] tw:[&::-webkit-scrollbar]:hidden"
      :class="compact ? 'tw:text-[11.5px]' : 'tw:text-[12.5px]'"
    >
      <NuxtLink
        v-for="l in links"
        :key="l.label"
        :to="l.to"
        :aria-current="isActive(l) ? 'page' : undefined"
        class="tw:shrink-0 tw:rounded-lg tw:no-underline tw:transition-all tw:duration-200 tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:outline-none"
        :class="[
          isActive(l) ? 'tw:bg-[#eef4ff] tw:text-brand' : l.tone === 'brand' ? 'tw:text-brand' : 'tw:text-[#44443f]',
          compact ? 'tw:px-2 tw:py-1' : 'tw:px-2.5 tw:py-[7px]'
        ]"
      >{{ l.label }}</NuxtLink>
    </nav>
  </header>
</template>

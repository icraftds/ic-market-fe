<script setup>
/**
 * AppHeader: header v2 (papan V2Home). Baris atas: logo, pencarian + saran, keranjang, dompet ICOINZ, profil.
 * Belum login: tautan Masuk menggantikan dompet & profil (gaya tombol ink dari V2Auth).
 * Baris kedua: <AppNav />.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { number } from '~/utils/format'

defineProps({
  compact: { type: Boolean, default: false }
})

const config = useRuntimeConfig()
const route = useRoute()
const auth = useAuthStore()
const wallet = useWalletStore()
const cart = useCartStore()

const menuOpen = ref(false)
const profileWrap = ref(null)

const closeMenu = () => { menuOpen.value = false }
const onDocClick = (e) => {
  if (menuOpen.value && profileWrap.value && !profileWrap.value.contains(e.target)) {
    menuOpen.value = false
  }
}
const onDocKeydown = (e) => {
  if (e.key === 'Escape' && menuOpen.value) menuOpen.value = false
}
watch(() => route.fullPath, closeMenu)

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onDocKeydown)
})

const handleLogout = async () => {
  menuOpen.value = false
  await auth.logout()
  await navigateTo('/')
}

const ddItemCls = 'tw:flex tw:w-full tw:items-center tw:gap-2.5 tw:rounded-lg tw:px-3 tw:py-2 tw:font-sans tw:text-[13px] tw:font-medium tw:text-[#33332f] tw:no-underline tw:transition-colors tw:hover:bg-[#f4f4f1] tw:hover:text-ink'

const uid = useId()
const inputId = `q-${uid}`
const listboxId = `saran-${uid}`

const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, (v) => { q.value = typeof v === 'string' ? v : '' })

const wrap = ref(null)
const input = ref(null)
const suggest = ref(null)
const focused = ref(false)
const dismissed = ref(false)
const active = ref(-1)

const searchPage = computed(() => route.path.startsWith('/cari'))
const open = computed(() => focused.value && !dismissed.value && q.value.trim().length > 0)
const highlighted = computed(() => focused.value || searchPage.value)
const activeId = computed(() => {
  const it = suggest.value?.items?.[active.value]
  return open.value && it ? `${listboxId}-${it.key}` : undefined
})
const roleLabel = computed(() => ({ seller: 'Seller', buyer: 'Pembeli', admin: 'Super Admin' })[auth.user?.role] || 'Pembeli')
const firstName = computed(() => String(auth.user?.name || '').trim().split(/\s+/)[0] || 'Akun')

watch(q, () => { active.value = -1; dismissed.value = false })

const onFocusin = () => { focused.value = true }
const onFocusout = (e) => {
  if (!wrap.value?.contains(e.relatedTarget)) { focused.value = false; active.value = -1 }
}
const close = () => { dismissed.value = true; active.value = -1 }
const submit = () => {
  const term = q.value.trim()
  if (!term) return
  close()
  navigateTo({ path: '/cari', query: { q: term } })
}
const onKey = (e) => {
  const n = suggest.value?.items?.length || 0
  if (e.key === 'Escape') { close(); return }
  if (!open.value || !n) return
  if (e.key === 'ArrowDown') { e.preventDefault(); active.value = (active.value + 1) % n }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active.value = (active.value - 1 + n) % n }
  else if (e.key === 'Enter' && active.value >= 0) {
    e.preventDefault()
    const to = suggest.value.items[active.value].to
    close()
    navigateTo(to)
  }
}
const clear = () => { q.value = ''; input.value?.focus() }
const select = () => { close(); input.value?.blur() }
</script>

<template>
  <header
    class="tw:relative tw:z-20 tw:border-0 tw:border-b tw:border-solid tw:border-line tw:font-sans tw:leading-normal tw:text-ink tw:transition-all tw:duration-200"
    :class="compact ? 'tw:bg-surface/95 tw:backdrop-blur-md' : 'tw:bg-surface'"
  >
    <div
      class="tw:mx-auto tw:flex tw:max-w-[1200px] tw:flex-wrap tw:items-center tw:px-6 tw:transition-all tw:duration-200"
      :class="compact ? 'tw:gap-3.5 tw:py-2' : 'tw:gap-5 tw:py-3.5'"
    >
      <NuxtLink to="/" aria-label="IC Market" class="tw:flex tw:items-baseline tw:gap-1.5 tw:font-display tw:text-[28px] tw:font-extrabold tw:tracking-[-.02em] tw:text-inherit tw:no-underline tw:hover:text-brand">
        <img
          src="/logo-market.webp"
          alt="IC Market"
          width="147"
          height="28"
          class="tw:block tw:w-auto tw:transition-all tw:duration-200"
          :class="compact ? 'tw:h-[22px]' : 'tw:h-7'"
        >
      </NuxtLink>

      <div ref="wrap" class="tw:relative tw:min-w-0 tw:flex-[1_1_360px]" @focusin="onFocusin" @focusout="onFocusout">
        <form
          role="search"
          class="tw:flex tw:min-w-0 tw:overflow-hidden tw:border-[1.5px] tw:border-solid tw:transition-all tw:duration-200"
          :class="[
            compact ? 'tw:rounded-[11px]' : 'tw:rounded-[14px]',
            highlighted ? 'tw:border-brand tw:bg-surface tw:shadow-[0_0_0_3px_#e8f0ff]' : 'tw:border-[#e8e8e8] tw:bg-[#f5f5f7]'
          ]"
          @submit.prevent="submit"
        >
          <label :for="inputId" class="tw:sr-only">Cari produk</label>
          <Icon
            name="material-symbols:search"
            class="tw:flex-none tw:self-center tw:text-ink-2 tw:transition-all tw:duration-200"
            :class="compact ? 'tw:ml-3 tw:size-[15px]' : 'tw:ml-4 tw:size-4'"
            aria-hidden="true"
          />
          <input
            :id="inputId"
            ref="input"
            v-model="q"
            name="q"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            :aria-expanded="open"
            :aria-controls="open ? listboxId : undefined"
            :aria-activedescendant="activeId"
            placeholder="Cari template, UI kit, source code, dan lainnya…"
            class="tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:font-sans tw:font-medium tw:outline-none tw:transition-all tw:duration-200"
            :class="compact ? 'tw:px-2.5 tw:py-[8px] tw:text-[13px]' : 'tw:px-3.5 tw:py-[13px] tw:text-[14.5px]'"
            @keydown="onKey"
          >
          <button v-if="q" type="button" aria-label="Hapus kata kunci" class="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:px-2.5 tw:font-sans tw:text-base tw:font-semibold tw:text-ink-2" :class="compact ? 'tw:min-h-9' : 'tw:min-h-11'" @click="clear"><Icon name="material-symbols:close" class="tw:size-[18px]" aria-hidden="true" /></button>
          <button
            type="submit"
            class="ui-still tw:flex tw:cursor-pointer tw:items-center tw:gap-[6px] tw:border-0 tw:bg-brand tw:font-sans tw:font-bold tw:text-white tw:transition-all tw:duration-200"
            :class="compact ? 'tw:min-h-[38px] tw:px-4 tw:text-[12.5px]' : 'tw:min-h-12 tw:px-[22px] tw:text-[13.5px]'"
          >
            <Icon name="material-symbols:search" class="tw:shrink-0 tw:transition-all tw:duration-200" :class="compact ? 'tw:size-4' : 'tw:size-[18px]'" aria-hidden="true" />Cari
          </button>
        </form>
        <LayoutSearchSuggest v-if="open" ref="suggest" :query="q" :listbox-id="listboxId" :active-index="active" @select="select" />
      </div>

      <div class="tw:flex tw:items-center tw:transition-all tw:duration-200" :class="compact ? 'tw:gap-2.5' : 'tw:gap-3.5'">
        <NuxtLink
          to="/cart"
          class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-0.5 tw:font-semibold tw:text-[#44443f] tw:no-underline tw:transition-all tw:duration-200 tw:hover:text-brand"
          :class="compact ? 'tw:min-h-9 tw:text-[10px]' : 'tw:min-h-11 tw:text-[11px]'"
        >
          <span class="tw:relative tw:flex">
            <Icon name="material-symbols:shopping-cart-outline" class="tw:transition-all tw:duration-200" :class="compact ? 'tw:size-[19px]' : 'tw:size-[22px]'" aria-hidden="true" />
            <span v-if="cart.count > 0" aria-hidden="true" class="tw:absolute tw:-top-1.5 tw:-right-2.5 tw:grid tw:h-4 tw:min-w-4 tw:place-items-center tw:rounded-full tw:bg-brand tw:px-1 tw:font-sans tw:text-[10px] tw:leading-none tw:font-bold tw:text-white">{{ cart.count }}</span>
          </span>
          Keranjang<span v-if="cart.count > 0" class="tw:sr-only"> ({{ cart.count }} produk)</span>
        </NuxtLink>

        <div v-if="!auth.ready" aria-hidden="true" class="tw:w-[112px] tw:animate-pulse tw:rounded-[12px] tw:bg-[#f0f0f2]" :class="compact ? 'tw:h-9' : 'tw:h-11'" />
        <template v-else-if="auth.isLoggedIn">
          <NuxtLink
            to="/topup"
            class="tw:flex tw:items-center tw:rounded-[10px] tw:border-[1.5px] tw:border-solid tw:border-[#e8f0ff] tw:bg-[#f5f9ff] tw:text-inherit tw:no-underline tw:transition-all tw:duration-200 tw:hover:text-brand"
            :class="compact ? 'tw:min-h-9 tw:gap-2 tw:px-2.5 tw:py-1' : 'tw:min-h-11 tw:gap-[9px] tw:px-3 tw:py-1.5'"
          >
            <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:shrink-0 tw:transition-all tw:duration-200" :class="compact ? 'tw:size-5' : 'tw:size-[26px]'">
            <span class="tw:flex tw:flex-col tw:leading-[1.15]">
              <span class="tw:font-mono tw:font-semibold tw:tracking-[.06em] tw:text-brand tw:transition-all tw:duration-200" :class="compact ? 'tw:text-[8.5px]' : 'tw:text-[9.5px]'">ICOINZ</span>
              <span class="tw:font-sans tw:font-bold tw:transition-all tw:duration-200" :class="compact ? 'tw:text-[12px]' : 'tw:text-[13px]'"><span class="tw:sr-only">Saldo </span>{{ number(wallet.balance) }}</span>
            </span>
          </NuxtLink>
          <div ref="profileWrap" class="tw:relative">
            <button
              type="button"
              aria-haspopup="menu"
              :aria-expanded="menuOpen"
              aria-label="Menu akun"
              class="tw:m-0 tw:flex tw:cursor-pointer tw:items-center tw:rounded-xl tw:border-0 tw:bg-transparent tw:px-2 tw:py-1 tw:text-left tw:text-inherit tw:transition-all tw:duration-200 tw:hover:bg-[#f5f5f3] tw:focus-visible:ring-[3px] tw:focus-visible:ring-brand/30 tw:focus-visible:outline-none"
              :class="compact ? 'tw:min-h-9 tw:gap-2' : 'tw:min-h-11 tw:gap-[9px]'"
              @click="menuOpen = !menuOpen"
            >
              <span
                aria-hidden="true"
                class="tw:grid tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-[#0ea5e9] tw:font-sans tw:font-bold tw:text-white tw:transition-all tw:duration-200"
                :class="compact ? 'tw:size-7 tw:text-xs' : 'tw:size-[34px] tw:text-sm'"
              >{{ auth.user?.initial }}</span>
              <span class="tw:flex tw:flex-col tw:leading-[1.2]">
                <span class="tw:font-sans tw:font-semibold tw:text-ink tw:transition-all tw:duration-200" :class="compact ? 'tw:text-[12px]' : 'tw:text-[13px]'">{{ firstName }}</span>
                <span class="tw:font-mono tw:font-medium tw:text-muted tw:transition-all tw:duration-200" :class="compact ? 'tw:text-[9.5px]' : 'tw:text-[10.5px]'">{{ roleLabel }}</span>
              </span>
              <Icon name="material-symbols:keyboard-arrow-down" class="tw:size-[18px] tw:shrink-0 tw:text-muted tw:transition-transform tw:duration-150" :class="menuOpen ? 'tw:rotate-180' : ''" aria-hidden="true" />
            </button>

            <div
              v-if="menuOpen"
              role="menu"
              class="tw:absolute tw:top-full tw:right-0 tw:z-50 tw:mt-2 tw:w-64 tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-pop"
            >
              <div class="tw:flex tw:items-center tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-line tw:bg-[#f8f9fb] tw:px-4 tw:py-3.5">
                <span aria-hidden="true" class="tw:grid tw:size-9 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-[#0ea5e9] tw:font-sans tw:text-sm tw:font-bold tw:text-white">{{ auth.user?.initial }}</span>
                <div class="tw:min-w-0">
                  <div class="tw:truncate tw:font-sans tw:text-[13.5px] tw:font-bold tw:text-ink">{{ auth.user?.name }}</div>
                  <div class="tw:truncate tw:font-sans tw:text-[11.5px] tw:text-muted">{{ auth.user?.email || roleLabel }}</div>
                </div>
              </div>

              <div class="tw:flex tw:flex-col tw:gap-0.5 tw:p-2">
                <template v-if="auth.role === 'buyer' || auth.role === 'seller'">
                  <NuxtLink to="/orders" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:package-2-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Pesanan Saya</span>
                  </NuxtLink>
                  <NuxtLink to="/vouchers" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:confirmation-number-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Voucher Saya</span>
                  </NuxtLink>
                </template>

                <template v-if="auth.isSeller">
                  <NuxtLink to="/seller" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:monitoring" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Dashboard Seller</span>
                  </NuxtLink>
                  <NuxtLink to="/seller/products" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:inventory-2-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Produk Saya</span>
                  </NuxtLink>
                  <NuxtLink to="/seller/orders" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:receipt-long-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Pesanan Masuk</span>
                  </NuxtLink>
                </template>

                <template v-if="auth.role === 'admin'">
                  <NuxtLink to="/admin" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:dashboard-outline" class="tw:size-[18px] tw:shrink-0 tw:text-brand" aria-hidden="true" />
                    <span class="tw:font-semibold tw:text-brand">Admin Dashboard</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/users" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:group-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Pengguna (Seller &amp; Buyer)</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/reports" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:report-problem-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Laporan Kendala</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/onboardings" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:fact-check-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Onboarding</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/stores" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:storefront-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Toko</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/products" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:inventory-2-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Produk</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/orders" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:receipt-long-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Pesanan</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/reviews" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:star-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Ulasan</span>
                  </NuxtLink>
                  <NuxtLink to="/admin/payouts" role="menuitem" :class="ddItemCls" @click="closeMenu">
                    <Icon name="material-symbols:account-balance-wallet-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                    <span>Payouts</span>
                  </NuxtLink>
                </template>

                <div class="tw:my-1 tw:h-px tw:bg-[#efefea]" />

                <NuxtLink to="/topup" role="menuitem" class="tw:flex tw:w-full tw:items-center tw:gap-2.5 tw:rounded-lg tw:px-3 tw:py-2 tw:font-sans tw:text-[13px] tw:font-semibold tw:text-brand tw:no-underline tw:transition-colors tw:hover:bg-[#eef4ff]" @click="closeMenu">
                  <img src="/icoinz.svg" alt="" aria-hidden="true" class="tw:size-[18px] tw:shrink-0">
                  <span>Top Up iCoinZ</span>
                </NuxtLink>
                <NuxtLink to="/profile" role="menuitem" :class="ddItemCls" @click="closeMenu">
                  <Icon name="material-symbols:account-circle-outline" class="tw:size-[18px] tw:shrink-0 tw:text-muted" aria-hidden="true" />
                  <span>Profil Saya</span>
                </NuxtLink>

                <div class="tw:my-1 tw:h-px tw:bg-[#efefea]" />

                <button type="button" role="menuitem" class="tw:m-0 tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-3 tw:py-2 tw:text-left tw:font-sans tw:text-[13px] tw:font-semibold tw:text-bad tw:transition-colors tw:hover:bg-[#fef2f2]" @click="handleLogout">
                  <Icon name="material-symbols:logout" class="tw:size-[18px] tw:shrink-0" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
                <a v-if="config.public.ssoEnabled && config.public.ssoGlobalLogoutEnabled" href="https://auth.icraftds.id/logout" role="menuitem" class="tw:flex tw:w-full tw:items-center tw:gap-2.5 tw:rounded-lg tw:px-3 tw:py-2 tw:font-sans tw:text-[12.5px] tw:font-medium tw:text-bad tw:no-underline tw:transition-colors tw:hover:bg-[#fef2f2]">
                  <Icon name="material-symbols:logout" class="tw:size-[18px] tw:shrink-0" aria-hidden="true" />
                  <span>Keluar dari semua aplikasi</span>
                </a>
              </div>
            </div>
          </div>
        </template>
        <a
          v-else
          :href="auth.loginHref(route.fullPath)"
          class="tw:flex tw:items-center tw:rounded-[12px] tw:bg-ink tw:font-sans tw:font-bold tw:text-white tw:no-underline tw:transition-all tw:duration-200 tw:hover:bg-ink-2 tw:hover:text-white"
          :class="compact ? 'tw:min-h-9 tw:px-4 tw:text-[12.5px]' : 'tw:min-h-11 tw:px-[22px] tw:text-[13.5px]'"
        ><Icon name="material-symbols:login" class="tw:mr-2 tw:shrink-0 tw:transition-all tw:duration-200" :class="compact ? 'tw:size-4' : 'tw:size-[18px]'" aria-hidden="true" />Masuk</a>
      </div>
    </div>
  </header>
</template>

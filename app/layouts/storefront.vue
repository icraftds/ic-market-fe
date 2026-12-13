<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const ui = useUiStore()
const scrolled = ref(false)

const onScroll = () => {
  const y = window.scrollY || 0
  // Hysteresis mencegah kedip saat tinggi header mengecil di sekitar ambang scroll.
  if (!scrolled.value && y > 48) scrolled.value = true
  else if (scrolled.value && y < 16) scrolled.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="tw:min-h-screen tw:bg-bg tw:font-sans tw:text-ink">
    <!-- Desktop (>= lg): header + nav lebar. Ponsel (< lg): header ponsel + drawer (papan V2Mobile #1). -->
    <div
      class="tw:sticky tw:top-0 tw:z-40 tw:transition-shadow tw:duration-200"
      :class="scrolled ? 'tw:shadow-[0_6px_24px_rgba(15,23,42,0.08)]' : ''"
    >
      <LayoutAppHeader :compact="scrolled" class="tw:max-lg:hidden" />
      <LayoutAppNav :compact="scrolled" class="tw:max-lg:hidden" />
      <LayoutMobileHeader :compact="scrolled" class="tw:lg:hidden" />
    </div>
    <LayoutMobileNavDrawer />
    <!-- Konten: tiap section halaman membatasi diri ke lebar 1200 (tw:max-w-shop) seperti papan; hero boleh full-bleed. -->
    <main>
      <slot />
    </main>
    <LayoutAppFooter />
    <LayoutSupportFab />
    <UiToaster :toasts="ui.toasts" @dismiss="ui.dismiss" />
  </div>
</template>

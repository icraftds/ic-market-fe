<script setup>
/**
 * HomeHero: hero papan V2Home (desktop: badge, H1, kipas kartu hot dinamis dari API is_hot=1, paragraf, 2 tombol)
 * dan V2Mobile beranda (H1 34px, kipas 5 kartu 100x130, 2 tombol).
 * Satu-satunya H1 halaman.
 */
import { computed } from 'vue'
import { heroFan } from '~/mocks/content'
import { number } from '~/utils/format'

const catalog = useCatalogStore()

const { data: hotProducts } = await useAsyncData(
  'home-hot-products',
  async () => (await catalog.fetchList({ hot: true, limit: 7, sort: 'newest' })).products,
  { default: () => [] }
)

// Kelas literal agar Tailwind dapat memindai.
const fanBg = [
  'tw:bg-[linear-gradient(160deg,#334155,#0f172a)]',
  'tw:bg-[linear-gradient(160deg,#1e3a8a,#0b1220)]',
  'tw:bg-[linear-gradient(160deg,#4c1d95,#0b1220)]',
  'tw:bg-[linear-gradient(160deg,#78350f,#0b1220)]',
  'tw:bg-[linear-gradient(160deg,#0f766e,#0b1220)]',
  'tw:bg-[linear-gradient(160deg,#1d4ed8,#0b1220)]',
  'tw:bg-[linear-gradient(160deg,#6d28d9,#0b1220)]'
]
// rotate/translateY/z-index per slot (simetris di sekitar tengah)
const fanSlot = [
  'tw:-rotate-13 tw:translate-y-[18px] tw:z-1',
  'tw:-rotate-8 tw:translate-y-2 tw:z-2',
  'tw:-rotate-4 tw:translate-y-0.5 tw:z-3',
  'tw:rotate-0 tw:translate-y-0 tw:z-4',
  'tw:rotate-4 tw:translate-y-0.5 tw:z-5',
  'tw:rotate-8 tw:translate-y-2 tw:z-6',
  'tw:rotate-13 tw:translate-y-[18px] tw:z-7'
]
const priceColor = { '#93c5fd': 'tw:text-[#93c5fd]', '#86efac': 'tw:text-[#86efac]' }

const slotIndex = (i, len) => {
  if (len >= 7) return i
  const start = Math.floor((7 - len) / 2)
  return Math.min(6, Math.max(0, start + i))
}

const fan = computed(() => {
  const real = (hotProducts.value || []).slice(0, 7)
  if (real.length > 0) {
    return real.map((p, i) => {
      const slot = slotIndex(i, real.length)
      const isFree = Number(p.price) === 0
      return {
        key: p.id,
        cat: p.categoryName || 'Produk',
        name: p.name,
        image: p.image || '',
        isFree,
        priceNum: number(p.price),
        to: `/product/${p.slug}`,
        cls: [fanBg[slot], fanSlot[slot]],
        priceCls: isFree ? 'tw:text-[#86efac]' : 'tw:text-[#93c5fd]'
      }
    })
  }
  return heroFan.map((c, i) => {
    const p = catalog.products.find((x) => x.name === c.name)
    const isFree = String(c.price).toLowerCase() === 'gratis'
    const priceNum = String(c.price).replace(/^Z\s*/i, '')
    return { ...c, isFree, priceNum, image: p?.image || '', key: `fallback-${i}`, to: p ? `/product/${p.slug}` : '/kategori/semua', cls: [fanBg[i], fanSlot[i]], priceCls: priceColor[c.priceColor] }
  })
})

// Kipas ponsel (V2Mobile): hingga 5 kartu
const mobileSlots = [
  'tw:bg-[linear-gradient(160deg,#334155,#0f172a)] tw:-rotate-10 tw:translate-y-3 tw:z-1',
  'tw:bg-[linear-gradient(160deg,#1e3a8a,#0b1220)] tw:-rotate-5 tw:translate-y-1 tw:z-2',
  'tw:bg-[linear-gradient(160deg,#4c1d95,#0b1220)] tw:rotate-0 tw:translate-y-0 tw:z-3',
  'tw:bg-[linear-gradient(160deg,#0f766e,#0b1220)] tw:rotate-5 tw:translate-y-1 tw:z-4',
  'tw:bg-[linear-gradient(160deg,#78350f,#0b1220)] tw:rotate-10 tw:translate-y-3 tw:z-5'
]

const mobileFan = computed(() => {
  const items = fan.value.slice(0, 5)
  const start = Math.floor((5 - items.length) / 2)
  return items.map((item, i) => ({
    ...item,
    cls: mobileSlots[Math.min(4, Math.max(0, start + i))]
  }))
})

const focusRing = 'tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:ring-offset-2 tw:focus-visible:outline-none'
</script>

<template>
  <section class="tw:overflow-hidden tw:bg-[radial-gradient(60%_70%_at_50%_0%,#e9f1ff_0%,#f7f7f5_70%)] tw:px-6 tw:pt-16 tw:pb-14 tw:text-center tw:max-lg:bg-[radial-gradient(80%_60%_at_50%_0%,#e9f1ff_0%,#f7f7f5_70%)] tw:max-lg:px-4 tw:max-lg:pt-6 tw:max-lg:pb-5">
    <span class="tw:hidden tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-[#cfe1ff] tw:bg-[#eaf2ff] tw:px-3.5 tw:py-[7px] tw:font-sans tw:text-xs tw:font-semibold tw:text-[#1d4ed8] tw:lg:inline-flex">
      <Icon name="material-symbols:bolt" class="tw:size-[16px] tw:shrink-0" aria-hidden="true" />IC Market · Open Store
    </span>
    <h1 class="tw:mx-auto tw:mt-[22px] tw:mb-0 tw:max-w-[900px] tw:font-display tw:text-[length:clamp(40px,6vw,72px)] tw:leading-[1.04] tw:font-extrabold tw:tracking-[-0.03em] tw:text-hero tw:max-lg:mt-0 tw:max-lg:max-w-none tw:max-lg:text-[34px] tw:max-lg:leading-[1.05]">Aset Digital <em class="tw:-mr-[0.14em] tw:bg-linear-90 tw:from-brand tw:to-[#7c5cff] tw:bg-clip-text tw:py-[0.06em] tw:pr-[0.14em] tw:text-transparent tw:italic tw:max-lg:bg-none tw:max-lg:bg-clip-border tw:max-lg:text-brand">Premium</em>,<br class="tw:max-lg:hidden"> Harga Terjangkau.</h1>

    <div role="group" aria-label="Produk hot" class="tw:mx-auto tw:mt-11 tw:flex tw:h-[290px] tw:items-end tw:justify-center tw:pl-[38px] tw:max-lg:hidden">
      <NuxtLink
        v-for="c in fan"
        :key="c.key"
        :to="c.to"
        class="tw:relative tw:-ml-[38px] tw:h-60 tw:w-[195px] tw:flex-none tw:cursor-pointer tw:overflow-hidden tw:rounded-[22px] tw:text-white tw:no-underline tw:shadow-[0_14px_30px_rgba(15,23,42,0.22)] tw:transition-all tw:duration-300 tw:ease-out tw:hover:z-30 tw:hover:-translate-y-6 tw:hover:rotate-0 tw:hover:scale-105 tw:hover:shadow-[0_24px_48px_rgba(15,23,42,0.34)] tw:focus-visible:z-30 tw:focus-visible:-translate-y-6 tw:focus-visible:rotate-0 tw:focus-visible:scale-105"
        :class="[c.cls, focusRing]"
      >
        <img v-if="c.image" :src="c.image" :alt="c.name" class="tw:absolute tw:inset-0 tw:size-full tw:object-cover tw:opacity-85">
        <span class="hot-fire-badge tw:absolute tw:top-3 tw:left-3 tw:z-10 tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:px-2 tw:py-[3px] tw:font-mono tw:text-[10px] tw:font-bold tw:tracking-[0.04em] tw:text-white"><Icon name="material-symbols:local-fire-department" class="tw:size-3" aria-hidden="true" />HOT</span>
        <span class="tw:absolute tw:inset-x-0 tw:bottom-0 tw:z-10 tw:bg-[linear-gradient(180deg,rgba(8,13,28,0)_0%,rgba(8,13,28,0.88)_55%)] tw:p-3.5 tw:text-left tw:text-white">
          <span class="tw:block tw:truncate tw:font-mono tw:text-[9.5px] tw:font-semibold tw:tracking-[0.07em] tw:text-[#a5b4fc] tw:uppercase">{{ c.cat }}</span>
          <span class="tw:mt-[3px] tw:line-clamp-2 tw:block tw:font-display tw:text-sm tw:leading-[1.25] tw:font-bold">{{ c.name }}</span>
          <span class="tw:mt-[5px] tw:flex tw:items-center tw:gap-1.5 tw:font-sans tw:text-[12.5px] tw:font-bold" :class="c.priceCls">
            <template v-if="c.isFree">Gratis</template>
            <template v-else>
              <img src="/icoinz.svg" alt="iCoin-Z" class="tw:size-4 tw:shrink-0">
              <span>{{ c.priceNum }}</span>
            </template>
          </span>
        </span>
      </NuxtLink>
    </div>

    <div aria-hidden="true" class="tw:mt-[22px] tw:flex tw:h-[150px] tw:items-end tw:justify-center tw:pl-[26px] tw:lg:hidden">
      <NuxtLink
        v-for="c in mobileFan"
        :key="`m-${c.key}`"
        :to="c.to"
        tabindex="-1"
        class="tw:relative tw:-ml-[26px] tw:h-[130px] tw:w-[100px] tw:flex-none tw:overflow-hidden tw:rounded-[14px] tw:shadow-[0_8px_20px_rgba(15,23,42,0.2)]"
        :class="c.cls"
      >
        <img v-if="c.image" :src="c.image" alt="" class="tw:size-full tw:object-cover tw:opacity-90">
      </NuxtLink>
    </div>

    <p class="tw:mx-auto tw:mt-[38px] tw:mb-0 tw:max-w-[560px] tw:font-sans tw:text-[16.5px] tw:leading-[1.6] tw:font-normal tw:text-[#475569] tw:max-lg:hidden">Kreator dapat memamerkan karya terbaiknya, dan pembeli dapat menemukan serta membeli aset digital terverifikasi yang siap pakai.</p>

    <div class="tw:mt-[26px] tw:flex tw:flex-wrap tw:justify-center tw:gap-3 tw:max-lg:mt-5 tw:max-lg:gap-2">
      <a
        href="#all-h"
        class="ui-cta-dark tw:inline-flex tw:items-center tw:gap-2.5 tw:rounded-full tw:bg-hero tw:px-7 tw:py-3.5 tw:font-sans tw:text-[14.5px] tw:font-semibold tw:text-white tw:no-underline tw:shadow-[0_4px_14px_rgba(15,23,42,0.15)] tw:max-lg:px-[18px] tw:max-lg:py-3 tw:max-lg:text-[13px] tw:max-lg:shadow-none"
        :class="focusRing"
      >Eksplor Katalog<span class="tw:max-lg:hidden"> Hot</span> <Icon name="material-symbols:arrow-forward" class="tw:size-[18px] tw:shrink-0 tw:max-lg:hidden" aria-hidden="true" /></a>
      <NuxtLink
        to="/seller/register"
        class="ui-cta-light tw:inline-flex tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-[#e2e8f0] tw:bg-surface tw:px-7 tw:py-3.5 tw:font-sans tw:text-[14.5px] tw:font-semibold tw:text-hero tw:no-underline tw:max-lg:px-[18px] tw:max-lg:py-3 tw:max-lg:text-[13px]"
        :class="focusRing"
      ><Icon name="material-symbols:storefront-outline" class="tw:size-[18px] tw:shrink-0" aria-hidden="true" />Buka Toko</NuxtLink>
    </div>
  </section>
</template>

<script setup>
definePageMeta({ layout: 'storefront' })
useSeoMeta({
  title: 'Blog & iPloration – Ilmu Tambahan Dunia IT | IC Market',
  description: 'Kamu butuh pemahaman mengenai dunia IT? Jelajahi iPloration (iploration.icraftds.id), portal pembelajaran dan ilmu tambahan seputar pemrograman, desain, dan teknologi dari ekosistem iCraft.'
})

const iplorationUrl = 'https://iploration.icraftds.id'

const topics = [
  {
    icon: 'material-symbols:code',
    title: 'Pemrograman & Web Dev',
    desc: 'Pahami dasar hingga praktik terbaik pengembangan web modern, frontend, backend, API, dan arsitektur aplikasi.'
  },
  {
    icon: 'material-symbols:design-services-outline',
    title: 'UI/UX & Produk Digital',
    desc: 'Pelajari cara merancang antarmuka yang rapi, mudah dipakai, serta siap diubah menjadi produk digital bernilai.'
  },
  {
    icon: 'material-symbols:cloud-outline',
    title: 'Cloud, Deployment & Karir IT',
    desc: 'Wawasan praktis seputar server, deployment project, keamanan dasar, hingga tips membangun portofolio IT.'
  }
]
</script>

<template>
  <div class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-10 tw:pb-20 tw:lg:px-6">
    <!-- Hero Light Card -->
    <section class="tw:relative tw:overflow-hidden tw:rounded-[28px] tw:border tw:border-solid tw:border-[#dbeafe] tw:bg-gradient-to-br tw:from-[#eff6ff] tw:via-surface tw:to-[#f5f3ff] tw:p-7 tw:shadow-[0_12px_36px_rgba(15,102,234,0.08)] tw:md:p-12">
      <div class="tw:grid tw:items-center tw:gap-8 tw:lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <span class="tw:inline-flex tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-surface tw:px-3.5 tw:py-1 tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.06em] tw:text-brand tw:uppercase">
            <Icon name="material-symbols:school-outline" class="tw:size-4" aria-hidden="true" />
            Blog &amp; Ilmu Tambahan · iPloration
          </span>

          <h1 class="tw:mt-4 tw:mb-0 tw:font-display tw:text-[length:clamp(30px,4.4vw,48px)] tw:leading-[1.08] tw:font-extrabold tw:tracking-[-0.03em] tw:text-ink">
            Kamu butuh pemahaman mengenai <span class="tw:text-brand">dunia IT</span>?
          </h1>

          <p class="tw:mt-4 tw:mb-0 tw:max-w-[580px] tw:font-sans tw:text-[15.5px] tw:leading-[1.65] tw:text-ink-2">
            Kunjungi <strong class="tw:text-ink">iPloration (iploration.icraftds.id)</strong> — ruang baca dan ilmu tambahan dari ekosistem iCraft yang membahas pemrograman, desain UI/UX, teknologi cloud, dan tips praktis membangun proyek digital dari nol.
          </p>

          <div class="tw:mt-7 tw:flex tw:flex-wrap tw:items-center tw:gap-3">
            <a
              :href="iplorationUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:bg-brand tw:px-6 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:no-underline tw:shadow-[0_10px_24px_rgba(15,102,234,0.28)] tw:transition-colors tw:hover:bg-[#1d4ed8]"
            >
              <Icon name="material-symbols:menu-book-outline" class="tw:size-5" aria-hidden="true" />
              Kunjungi iploration.icraftds.id
              <Icon name="material-symbols:open-in-new" class="tw:size-[17px]" aria-hidden="true" />
            </a>
            <NuxtLink
              to="/"
              class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-5 tw:font-sans tw:text-sm tw:font-bold tw:text-ink tw:no-underline tw:hover:border-brand tw:hover:text-brand"
            >
              Kembali ke Beranda
            </NuxtLink>
          </div>
        </div>

        <!-- Portal Info Card -->
        <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6 tw:shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div class="tw:flex tw:items-center tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-[#efefea] tw:pb-4">
            <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-[#eff6ff] tw:text-brand">
              <Icon name="material-symbols:explore-outline" class="tw:size-6" aria-hidden="true" />
            </span>
            <div>
              <div class="tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">iPloration</div>
              <div class="tw:font-mono tw:text-xs tw:text-brand">https://iploration.icraftds.id</div>
            </div>
          </div>

          <ul class="tw:m-0 tw:mt-4 tw:flex tw:list-none tw:flex-col tw:gap-2.5 tw:p-0 tw:font-sans tw:text-sm tw:text-ink-2">
            <li class="tw:flex tw:items-start tw:gap-2">
              <Icon name="material-symbols:check-circle" class="tw:mt-0.5 tw:size-4 tw:shrink-0 tw:text-ok" aria-hidden="true" />
              <span>Artikel &amp; panduan terstruktur seputar dunia IT</span>
            </li>
            <li class="tw:flex tw:items-start tw:gap-2">
              <Icon name="material-symbols:check-circle" class="tw:mt-0.5 tw:size-4 tw:shrink-0 tw:text-ok" aria-hidden="true" />
              <span>Ilmu tambahan untuk pelajar, mahasiswa, dan developer</span>
            </li>
            <li class="tw:flex tw:items-start tw:gap-2">
              <Icon name="material-symbols:check-circle" class="tw:mt-0.5 tw:size-4 tw:shrink-0 tw:text-ok" aria-hidden="true" />
              <span>Bagian resmi dari ekosistem edukasi iCraft</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Topics -->
    <section class="tw:mt-10 tw:grid tw:gap-5 tw:md:grid-cols-3">
      <article
        v-for="t in topics"
        :key="t.title"
        class="ui-lift tw:flex tw:flex-col tw:gap-3 tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6 tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
      >
        <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-[#eff6ff] tw:text-brand">
          <Icon :name="t.icon" class="tw:size-6" aria-hidden="true" />
        </span>
        <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">{{ t.title }}</h2>
        <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">{{ t.desc }}</p>
      </article>
    </section>
  </div>
</template>

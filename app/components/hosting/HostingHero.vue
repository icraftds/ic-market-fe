<script setup>
/** HostingHero: hero Jasa Hosting (badge, satu-satunya H1, CTA, trust highlights, chip stack). */
const hosting = useHostingStore()
const loading = computed(() => !hosting.isMock && hosting.loadState.plans.loading && !hosting.stacks.length)

const highlights = [
  { icon: 'material-symbols:bolt-outline', label: 'Setup & Deploy Cepat' },
  { icon: 'material-symbols:build-circle-outline', label: 'Codingan Error Dibantu' },
  { icon: 'material-symbols:verified-user-outline', label: 'SSL & Private Server (VPS)' }
]
</script>

<template>
  <section class="tw:relative tw:overflow-hidden tw:bg-[radial-gradient(70%_80%_at_50%_-10%,#dbeafe_0%,#f7f7f5_68%)] tw:px-4 tw:pt-14 tw:pb-12 tw:text-center tw:lg:px-6 tw:lg:pt-16 tw:lg:pb-14">
    <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:inset-0 tw:bg-[linear-gradient(to_right,rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.035)_1px,transparent_1px)] tw:bg-[size:36px_36px] tw:[mask-image:radial-gradient(ellipse_70%_70%_at_50%_15%,#000_40%,transparent_100%)]" />

    <div class="tw:relative tw:mx-auto tw:max-w-shop">
      <span class="tw:inline-flex tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-white/90 tw:px-4 tw:py-1.5 tw:font-mono tw:text-[11.5px] tw:font-semibold tw:text-[#1d4ed8] tw:shadow-[0_4px_14px_rgba(37,99,235,0.08)]">
        <span class="tw:size-2 tw:rounded-full tw:bg-brand" />
        iCraft Cloud · Managed VPS &amp; Deployment
      </span>

      <h1 class="tw:mx-auto tw:mt-5 tw:mb-0 tw:max-w-[880px] tw:font-display tw:text-[length:clamp(38px,5.4vw,64px)] tw:leading-[1.05] tw:font-extrabold tw:tracking-[-0.03em] tw:text-hero">
        Project kamu, <em class="tw:bg-linear-90 tw:from-brand tw:to-[#7c5cff] tw:bg-clip-text tw:text-transparent tw:italic">langsung online</em>.
      </h1>

      <p class="tw:mx-auto tw:mt-4 tw:mb-0 tw:max-w-[620px] tw:font-sans tw:text-[16.5px] tw:leading-[1.65] tw:text-[#475569]">
        Mulai dari tugas kuliah, project kelompok, sampai tugas akhir. Kirim repo atau ZIP project kamu — tim kami siapkan server, database, SSL, hingga bantu bereskan error deployment.
      </p>

      <div class="tw:mt-7 tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-3">
        <a
          href="#paket"
          class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:bg-ink tw:px-6 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:no-underline tw:shadow-[0_10px_24px_rgba(15,23,42,0.16)] tw:transition-colors tw:hover:bg-ink-2"
        >
          Lihat Paket Hosting
          <Icon name="material-symbols:arrow-downward" class="tw:size-[18px]" aria-hidden="true" />
        </a>
        <a
          href="#konsultasi"
          class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-[#d6d6cf] tw:bg-surface tw:px-5 tw:font-sans tw:text-sm tw:font-bold tw:text-ink tw:no-underline tw:transition-colors tw:hover:border-brand tw:hover:text-brand"
        >
          <Icon name="material-symbols:support-agent" class="tw:size-[18px]" aria-hidden="true" />
          Konsultasi Gratis
        </a>
      </div>

      <!-- Trust strip -->
      <div class="tw:mx-auto tw:mt-8 tw:flex tw:max-w-[780px] tw:flex-wrap tw:items-center tw:justify-center tw:gap-3 tw:md:gap-5">
        <div
          v-for="h in highlights"
          :key="h.label"
          class="tw:inline-flex tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-line tw:bg-surface/90 tw:px-3.5 tw:py-1.5 tw:font-sans tw:text-[12.5px] tw:font-semibold tw:text-[#334155]"
        >
          <Icon :name="h.icon" class="tw:size-[17px] tw:text-brand" aria-hidden="true" />
          <span>{{ h.label }}</span>
        </div>
      </div>

      <template v-if="hosting.stacks.length || loading">
        <div class="tw:mx-auto tw:mt-9 tw:max-w-[760px] tw:rounded-2xl tw:border tw:border-solid tw:border-[#e2e8f0] tw:bg-white/75 tw:px-5 tw:py-4 tw:backdrop-blur-sm">
          <p class="tw:m-0 tw:mb-3 tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-muted tw:uppercase">Satu paket untuk semua stack</p>
          <ul v-if="hosting.stacks.length" aria-label="Stack yang didukung" class="tw:m-0 tw:flex tw:list-none tw:flex-wrap tw:justify-center tw:gap-2 tw:p-0">
            <li
              v-for="s in hosting.stacks"
              :key="s"
              class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-3.5 tw:py-1.5 tw:font-sans tw:text-[13px] tw:font-semibold tw:text-ink tw:shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <span class="tw:size-1.5 tw:rounded-full tw:bg-brand/70" />
              {{ s }}
            </li>
          </ul>
          <div v-else aria-hidden="true" class="tw:flex tw:flex-wrap tw:justify-center tw:gap-2">
            <span v-for="n in 6" :key="n" class="tw:h-8 tw:w-28 tw:animate-pulse tw:rounded-full tw:bg-subtle" />
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
/** HostingHow: kartu gelap "Dari project sampai online" + "Pertanyaan umum" (details asli). */
const hosting = useHostingStore()
const loading = computed(() => !hosting.isMock && hosting.loadState.plans.loading && !hosting.steps.length && !hosting.faq.length)
</script>

<template>
  <section v-if="hosting.steps.length || hosting.faq.length || loading" class="tw:mx-auto tw:flex tw:max-w-shop tw:flex-wrap tw:gap-6 tw:px-4 tw:pt-16 tw:lg:px-6">
    <div v-if="hosting.steps.length || loading" class="tw:relative tw:min-w-0 tw:flex-[1_1_380px] tw:overflow-hidden tw:rounded-[24px] tw:bg-gradient-to-br tw:from-[#0b1220] tw:via-[#111d38] tw:to-[#172554] tw:p-7 tw:text-white tw:shadow-[0_18px_44px_rgba(15,23,42,0.16)]">
      <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:-top-16 tw:-right-16 tw:size-52 tw:rounded-full tw:bg-[#2563eb]/30 tw:blur-3xl" />

      <span class="tw:relative tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-[#93c5fd] tw:uppercase">Alur Deployment</span>
      <h2 class="tw:relative tw:mt-1.5 tw:mb-5 tw:font-display tw:text-2xl tw:font-extrabold tw:text-white">Dari project sampai online</h2>

      <div v-if="loading" aria-busy="true" class="tw:relative tw:flex tw:flex-col tw:gap-3">
        <div v-for="n in 4" :key="n" class="tw:h-12 tw:animate-pulse tw:rounded-lg tw:bg-white/10" />
      </div>
      <ol v-else class="tw:relative tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-4 tw:p-0">
        <li v-for="s in hosting.steps" :key="s.n" class="tw:flex tw:items-start tw:gap-3.5 tw:rounded-xl tw:bg-white/[0.05] tw:p-3.5">
          <span class="tw:grid tw:size-8 tw:shrink-0 tw:place-items-center tw:rounded-[10px] tw:bg-gradient-to-br tw:from-[#3b82f6] tw:to-[#2563eb] tw:font-mono tw:text-xs tw:font-bold tw:text-white tw:shadow-[0_4px_12px_rgba(37,99,235,0.4)]">{{ s.n }}</span>
          <span class="tw:flex tw:flex-col tw:gap-0.5">
            <span class="tw:font-sans tw:text-[15px] tw:font-bold tw:text-white">{{ s.t }}</span>
            <span class="tw:font-sans tw:text-[13.5px] tw:leading-normal tw:text-[#cbd5e1]">{{ s.d }}</span>
          </span>
        </li>
      </ol>
    </div>

    <div v-if="hosting.faq.length || loading" class="tw:flex tw:min-w-0 tw:flex-[1.3_1_460px] tw:flex-col tw:gap-2.5">
      <div>
        <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-brand tw:uppercase">FAQ</span>
        <h2 class="tw:mt-1 tw:mb-2 tw:font-display tw:text-2xl tw:font-extrabold tw:text-ink">Pertanyaan umum</h2>
      </div>
      <div v-if="loading" aria-busy="true" class="tw:flex tw:flex-col tw:gap-2">
        <div v-for="n in 4" :key="n" class="tw:h-13 tw:animate-pulse tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-surface" />
      </div>
      <template v-else>
        <details
          v-for="f in hosting.faq"
          :key="f.q"
          class="tw:group tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-5 tw:transition-colors tw:open:border-[#bfdbfe] tw:open:bg-[#f8fbff]"
        >
          <summary class="tw:flex tw:cursor-pointer tw:list-none tw:items-center tw:justify-between tw:gap-3 tw:py-4 tw:font-sans tw:text-[14.5px] tw:font-semibold tw:text-ink">
            <span>{{ f.q }}</span>
            <Icon name="material-symbols:keyboard-arrow-down" class="tw:size-5 tw:shrink-0 tw:text-muted tw:transition-transform tw:duration-150 tw:group-open:rotate-180 tw:group-open:text-brand" aria-hidden="true" />
          </summary>
          <p class="tw:m-0 tw:mb-4 tw:font-sans tw:text-sm tw:leading-[1.65] tw:text-ink-2">{{ f.a }}</p>
        </details>
      </template>
    </div>
  </section>
</template>

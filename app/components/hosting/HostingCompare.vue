<script setup>
/** HostingCompare: tabel "Bandingkan paket" Jasa Hosting. Data dari useHostingStore().comparison. */
const hosting = useHostingStore()
const loading = computed(() => !hosting.isMock && hosting.loadState.plans.loading && !hosting.comparison.length)
</script>

<template>
  <section v-if="hosting.comparison.length || loading" aria-labelledby="h-cmp" class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-16 tw:lg:px-6">
    <div class="tw:mb-5">
      <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-brand tw:uppercase">Perbandingan Lengkap</span>
      <h2 id="h-cmp" class="tw:mt-1 tw:mb-0 tw:font-display tw:text-[28px] tw:font-extrabold tw:tracking-[-0.02em] tw:text-ink">Bandingkan paket</h2>
    </div>

    <div v-if="loading" aria-busy="true" class="tw:h-64 tw:animate-pulse tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface" />
    <div v-else class="tw:overflow-x-auto tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
      <table class="tw:m-0 tw:w-full tw:min-w-[760px] tw:border-collapse tw:font-sans tw:text-sm">
        <caption class="tw:sr-only">Perbandingan fitur paket Nyoba, Satset, dan Meujeuh Euy</caption>
        <thead>
          <tr class="tw:bg-[#f8f9fb] tw:text-left">
            <th scope="col" class="tw:px-5 tw:py-4 tw:font-semibold tw:text-ink-2">Fitur</th>
            <th scope="col" class="tw:px-4 tw:py-4 tw:font-display tw:text-[15px] tw:font-extrabold tw:text-ink">Nyoba</th>
            <th scope="col" class="tw:bg-[#ecfdf5] tw:px-4 tw:py-4 tw:font-display tw:text-[15px] tw:font-extrabold tw:text-[#166534]">
              <span class="tw:inline-flex tw:items-center tw:gap-2">
                Satset
                <span class="tw:rounded-full tw:bg-ok tw:px-2 tw:py-0.5 tw:font-sans tw:text-[10px] tw:font-bold tw:text-white">Populer</span>
              </span>
            </th>
            <th scope="col" class="tw:px-5 tw:py-4 tw:font-display tw:text-[15px] tw:font-extrabold tw:text-ink">Meujeuh Euy</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in hosting.comparison" :key="r.k" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea] tw:transition-colors tw:hover:bg-[#fafaf8]">
            <td class="tw:px-5 tw:py-3.5 tw:font-medium tw:text-[#44443f]">{{ r.k }}</td>
            <td class="tw:px-4 tw:py-3.5 tw:font-semibold tw:text-ink">{{ r.a }}</td>
            <td class="tw:bg-[#f0fdf4]/80 tw:px-4 tw:py-3.5 tw:font-semibold tw:text-[#14532d]">{{ r.b }}</td>
            <td class="tw:px-5 tw:py-3.5 tw:font-semibold tw:text-ink">{{ r.c }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

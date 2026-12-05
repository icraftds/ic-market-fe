<script setup>
/** ProductShare: kartu Bagikan (Salin link, WhatsApp, Threads). */
const props = defineProps({
  url: { type: String, required: true },
  name: { type: String, required: true }
})
const ui = useUiStore()

const wa = computed(() => `https://wa.me/?text=${encodeURIComponent(`${props.name} ${props.url}`)}`)
const threads = computed(() => `https://www.threads.net/intent/post?text=${encodeURIComponent(`${props.name} ${props.url}`)}`)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.url)
    ui.push({ tone: 'success', title: 'Link disalin', message: props.url })
  } catch {
    ui.push({ tone: 'error', title: 'Gagal menyalin link', message: props.url })
  }
}

const btn = 'tw:grid tw:size-11 tw:place-items-center tw:rounded-[10px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-0 tw:text-ink tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:outline-none'
</script>

<template>
  <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2.5 tw:rounded-[14px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-4 tw:py-3.5">
    <span class="tw:font-sans tw:text-[13.5px] tw:font-semibold">Bagikan</span>
    <span class="tw:flex tw:flex-wrap tw:gap-2">
      <button type="button" aria-label="Salin link" title="Salin link" class="tw:m-0 tw:cursor-pointer tw:hover:text-brand" :class="btn" @click="copy"><Icon name="material-symbols:content-copy" class="tw:size-[18px]" aria-hidden="true" /></button>
      <a :href="wa" target="_blank" rel="noopener noreferrer" aria-label="Bagikan ke WhatsApp" title="WhatsApp" class="tw:no-underline tw:hover:text-[#16a34a]" :class="btn"><i class="fa-brands fa-whatsapp tw:text-xl" aria-hidden="true" /></a>
      <a :href="threads" target="_blank" rel="noopener noreferrer" aria-label="Bagikan ke Threads" title="Threads" class="tw:no-underline tw:hover:text-brand" :class="btn"><Icon name="material-symbols:alternate-email" class="tw:size-5" aria-hidden="true" /></a>
    </span>
  </div>
</template>

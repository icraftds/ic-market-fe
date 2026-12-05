<script setup>
/**
 * CatalogFilterPanel: sidebar filter desktop (papan V2Catalog). Draft ada di induk (v-model);
 * "Terapkan" -> emit apply, "Reset" -> emit reset.
 * modelValue: {harga:'semua'|'gratis'|'berbayar', min, maks, live, komersial, dok, tek:string[], seller:string[]}
 */
const props = defineProps({
  modelValue: { type: Object, required: true },
  technologies: { type: Array, default: () => [] },
  sellers: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'apply', 'reset'])

const patch = (p) => emit('update:modelValue', { ...props.modelValue, ...p })
const toggle = (key, v) => {
  const cur = props.modelValue[key] || []
  patch({ [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] })
}
const digits = (v) => String(v).replace(/\D/g, '')

const prices = [
  { value: 'semua', label: 'Semua harga' },
  { value: 'gratis', label: 'Gratis' },
  { value: 'berbayar', label: 'Berbayar' }
]
const features = [
  { key: 'live', label: 'Ada live preview' },
  { key: 'komersial', label: 'Lisensi komersial' },
  { key: 'dok', label: 'Termasuk dokumentasi' }
]

// Jumlah filter yang sedang dipilih (draft), ditampilkan di kepala panel.
const activeCount = computed(() => {
  const m = props.modelValue
  return (m.harga && m.harga !== 'semua' ? 1 : 0) + (m.min || m.maks ? 1 : 0) +
    features.filter((f) => m[f.key]).length + (m.tek?.length || 0) + (m.seller?.length || 0)
})

const fieldset = 'tw:m-0 tw:min-w-0 tw:border-0 tw:border-t tw:border-solid tw:border-t-[#efefea] tw:px-[18px] tw:pt-0 tw:pb-4'
const legend = 'tw:float-left tw:mb-3 tw:w-full tw:px-0 tw:pt-4 tw:pb-0 tw:font-sans tw:text-[11.5px] tw:font-bold tw:tracking-[0.06em] tw:text-muted tw:uppercase'
const row = 'tw:-mx-2 tw:flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-[10px] tw:px-2 tw:font-sans tw:text-sm tw:font-medium tw:text-ink tw:transition-colors tw:hover:bg-brand-soft'
const switchInput = 'tw:peer tw:absolute tw:inset-0 tw:m-0 tw:size-full tw:cursor-pointer tw:appearance-none tw:rounded-full tw:bg-[#d6d6cf] tw:transition-colors tw:checked:bg-brand tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:ring-offset-2 tw:focus-visible:outline-none'
const pill = 'tw:relative tw:flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-full tw:border tw:border-solid tw:px-3.5 tw:font-sans tw:text-[13px] tw:transition tw:has-[:focus-visible]:ring-2 tw:has-[:focus-visible]:ring-brand tw:has-[:focus-visible]:ring-offset-2'
const numLabel = 'tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-1 tw:font-sans tw:text-xs tw:font-medium tw:text-muted'
const numInput = 'tw:box-border tw:w-full tw:rounded-[10px] tw:border tw:border-solid tw:border-line tw:bg-bg tw:p-2.5 tw:font-sans tw:text-[13.5px] tw:font-semibold tw:text-ink tw:transition tw:outline-none tw:hover:border-muted tw:focus:border-brand tw:focus:bg-surface tw:focus:ring-4 tw:focus:ring-brand/15'
</script>

<template>
  <aside aria-label="Filter produk" class="tw:max-w-full tw:flex-[1_1_240px] tw:overflow-hidden tw:rounded-[16px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-[0_4px_18px_rgba(15,23,42,.05)]">
    <form class="tw:flex tw:flex-col" @submit.prevent="emit('apply')">
      <div class="tw:flex tw:items-center tw:gap-2 tw:px-[18px] tw:py-3.5">
        <Icon name="material-symbols:tune" class="tw:size-[18px] tw:text-brand" aria-hidden="true" />
        <span class="tw:font-display tw:text-base tw:font-bold tw:text-ink">Filter</span>
        <span v-if="activeCount" class="tw:ml-auto tw:rounded-full tw:bg-brand-soft tw:px-2.5 tw:py-1 tw:font-sans tw:text-[11.5px] tw:font-bold tw:text-brand">{{ activeCount }} dipilih</span>
      </div>

      <fieldset :class="fieldset">
        <legend :class="legend">Harga</legend>
        <div class="tw:clear-both tw:flex tw:flex-col tw:gap-3">
          <div class="tw:flex tw:gap-1 tw:rounded-[12px] tw:bg-subtle tw:p-1">
            <label
              v-for="p in prices"
              :key="p.value"
              class="tw:relative tw:flex tw:min-h-9 tw:flex-auto tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-[9px] tw:px-2 tw:text-center tw:font-sans tw:text-[12.5px] tw:whitespace-nowrap tw:transition tw:has-[:focus-visible]:ring-2 tw:has-[:focus-visible]:ring-brand"
              :class="modelValue.harga === p.value ? 'tw:bg-surface tw:font-bold tw:text-brand tw:shadow-[0_1px_4px_rgba(15,23,42,.12)]' : 'tw:font-medium tw:text-ink-2 tw:hover:text-ink'"
            ><input type="radio" name="harga" :value="p.value" :checked="modelValue.harga === p.value" class="tw:absolute tw:size-px tw:opacity-0" @change="patch({ harga: p.value })">{{ p.value === 'semua' ? 'Semua' : p.label }}</label>
          </div>
          <div class="tw:flex tw:items-center tw:gap-2">
            <label :class="numLabel">Min<input inputmode="numeric" placeholder="0" :value="modelValue.min" :class="numInput" @input="patch({ min: digits($event.target.value) })"></label>
            <label :class="numLabel">Maks<input inputmode="numeric" placeholder="500.000" :value="modelValue.maks" :class="numInput" @input="patch({ maks: digits($event.target.value) })"></label>
          </div>
        </div>
      </fieldset>

      <fieldset :class="fieldset">
        <legend :class="legend">Fitur</legend>
        <div class="tw:clear-both tw:flex tw:flex-col">
          <label v-for="f in features" :key="f.key" :class="row">
            {{ f.label }}
            <span class="tw:relative tw:ml-auto tw:h-5 tw:w-9 tw:shrink-0">
              <input type="checkbox" role="switch" :checked="!!modelValue[f.key]" :class="switchInput" @change="patch({ [f.key]: $event.target.checked })">
              <span aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:top-0.5 tw:left-0.5 tw:size-4 tw:rounded-full tw:bg-white tw:shadow tw:transition tw:peer-checked:translate-x-4" />
            </span>
          </label>
        </div>
      </fieldset>

      <fieldset v-if="technologies.length" :class="fieldset">
        <legend :class="legend">Teknologi</legend>
        <div class="tw:clear-both tw:flex tw:flex-wrap tw:gap-2">
          <label
            v-for="t in technologies"
            :key="t"
            :class="[pill, (modelValue.tek || []).includes(t) ? 'tw:border-brand tw:bg-brand tw:font-semibold tw:text-white' : 'tw:border-line tw:bg-surface tw:font-medium tw:text-ink tw:hover:border-brand tw:hover:bg-brand-soft tw:hover:text-brand']"
          ><input type="checkbox" :checked="(modelValue.tek || []).includes(t)" class="tw:absolute tw:size-px tw:opacity-0" @change="toggle('tek', t)"><Icon v-if="(modelValue.tek || []).includes(t)" name="material-symbols:check" class="tw:size-3.5" aria-hidden="true" />{{ t }}</label>
        </div>
      </fieldset>

      <fieldset v-if="sellers.length" :class="fieldset">
        <legend :class="legend">Seller</legend>
        <div class="tw:clear-both">
          <label v-for="s in sellers" :key="s.slug" :class="row"><input type="checkbox" :checked="(modelValue.seller || []).includes(s.slug)" class="tw:m-0 tw:size-[18px] tw:accent-brand" @change="toggle('seller', s.slug)">{{ s.name }} <span class="tw:ml-auto tw:rounded-full tw:bg-subtle tw:px-2 tw:py-0.5 tw:font-mono tw:text-[11px] tw:font-semibold tw:text-muted">{{ s.count }}</span></label>
        </div>
      </fieldset>

      <div class="tw:flex tw:gap-2 tw:border-0 tw:border-t tw:border-solid tw:border-t-[#efefea] tw:bg-bg tw:p-3">
        <button type="submit" class="tw:m-0 tw:inline-flex tw:min-h-11 tw:flex-1 tw:cursor-pointer tw:px-2 tw:items-center tw:justify-center tw:gap-2 tw:rounded-[10px] tw:border-0 tw:bg-brand tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:ring-offset-2 tw:focus-visible:outline-none"><Icon name="material-symbols:check" class="tw:size-[18px] tw:shrink-0" aria-hidden="true" />Terapkan</button>
        <button type="button" class="tw:m-0 tw:inline-flex tw:min-h-11 tw:flex-1 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-1.5 tw:px-2 tw:rounded-[10px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:font-sans tw:text-sm tw:font-semibold tw:text-ink tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:outline-none" @click="emit('reset')"><Icon name="material-symbols:refresh" class="tw:size-[18px] tw:shrink-0" aria-hidden="true" />Reset</button>
      </div>
    </form>
  </aside>
</template>

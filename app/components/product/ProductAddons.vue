<script setup>
/** ProductAddons: pilihan add-on di kotak beli. v-model = daftar id terpilih. */
import { addonIcon } from '~/utils/addons'
import { number } from '~/utils/format'

const props = defineProps({
  addons: { type: Array, required: true },
  modelValue: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue'])
const toggle = (id) => emit('update:modelValue', props.modelValue.includes(id) ? props.modelValue.filter((x) => x !== id) : [...props.modelValue, id])
</script>

<template>
  <fieldset class="tw:m-0 tw:mt-5 tw:min-w-0 tw:border-0 tw:p-0">
    <legend class="tw:mb-2 tw:flex tw:w-full tw:items-baseline tw:justify-between tw:p-0 tw:font-sans">
      <span class="tw:text-[13px] tw:font-bold tw:text-ink">Tambah layanan</span>
      <span class="tw:text-[11.5px] tw:font-medium tw:text-muted">{{ modelValue.length ? `${modelValue.length} dipilih` : 'Opsional' }}</span>
    </legend>
    <!-- Satu daftar ringkas; seluruh baris bisa diklik. -->
    <div class="tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-surface">
      <label
        v-for="a in addons"
        :key="a.id"
        class="tw:flex tw:cursor-pointer tw:items-center tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-line tw:p-3 tw:transition-colors tw:last:border-b-0 tw:has-focus-visible:ring-2 tw:has-focus-visible:ring-brand tw:has-focus-visible:ring-inset"
        :class="modelValue.includes(a.id) ? 'tw:bg-brand-soft' : 'tw:hover:bg-bg'"
      >
        <input type="checkbox" :checked="modelValue.includes(a.id)" class="tw:sr-only" @change="toggle(a.id)">
        <span class="tw:grid tw:size-9 tw:flex-none tw:place-items-center tw:rounded-[10px]" :class="modelValue.includes(a.id) ? 'tw:bg-brand tw:text-white' : 'tw:bg-brand-soft tw:text-brand'">
          <Icon :name="addonIcon(a.type)" class="tw:size-[18px]" aria-hidden="true" />
        </span>
        <span class="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:font-sans">
          <span class="tw:text-[13px] tw:font-semibold tw:text-ink">{{ a.name }}</span>
          <span v-if="a.description" class="tw:line-clamp-1 tw:text-[11.5px] tw:text-ink-2" :title="a.description">{{ a.description }}</span>
          <span class="tw:text-[12px] tw:font-bold tw:text-brand">{{ a.price ? `+${number(a.price)}` : 'Gratis' }}</span>
        </span>
        <span aria-hidden="true" class="tw:grid tw:size-6 tw:flex-none tw:place-items-center tw:rounded-full tw:border tw:border-solid" :class="modelValue.includes(a.id) ? 'tw:border-brand tw:bg-brand tw:text-white' : 'tw:border-line tw:bg-surface tw:text-muted'">
          <Icon :name="modelValue.includes(a.id) ? 'material-symbols:check' : 'material-symbols:add'" class="tw:size-4" />
        </span>
      </label>
    </div>
  </fieldset>
</template>

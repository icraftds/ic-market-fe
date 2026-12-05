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
  <fieldset class="tw:m-0 tw:mt-5 tw:flex tw:min-w-0 tw:flex-col tw:gap-2 tw:border-0 tw:p-0">
    <legend class="tw:mb-2 tw:p-0 tw:font-sans tw:text-[13px] tw:font-bold tw:text-ink">Tambahan (opsional)</legend>
    <label
      v-for="a in addons"
      :key="a.id"
      class="tw:flex tw:cursor-pointer tw:items-start tw:gap-2.5 tw:rounded-xl tw:border tw:border-solid tw:p-3 tw:transition tw:hover:border-brand"
      :class="modelValue.includes(a.id) ? 'tw:border-brand tw:bg-brand-soft' : 'tw:border-line tw:bg-surface'"
    >
      <input type="checkbox" :checked="modelValue.includes(a.id)" class="tw:m-0 tw:mt-0.5 tw:size-[18px] tw:shrink-0 tw:accent-brand" @change="toggle(a.id)">
      <span class="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-0.5">
        <span class="tw:flex tw:items-center tw:gap-1.5 tw:font-sans tw:text-[13.5px] tw:font-semibold tw:text-ink"><Icon :name="addonIcon(a.type)" class="tw:size-4 tw:shrink-0 tw:text-brand" aria-hidden="true" />{{ a.name }}</span>
        <span v-if="a.description" class="tw:font-sans tw:text-[12px] tw:text-ink-2">{{ a.description }}</span>
      </span>
      <span class="tw:font-sans tw:text-[13px] tw:font-bold tw:whitespace-nowrap tw:text-ink">{{ a.price ? `+${number(a.price)}` : 'Gratis' }}</span>
    </label>
  </fieldset>
</template>

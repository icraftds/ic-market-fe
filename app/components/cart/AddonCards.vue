<script setup>
/** CartAddonCards: slider kartu add-on satu produk; klik kartu untuk memilih atau melepas. */
import { addonIcon } from '~/utils/addons'
import { number } from '~/utils/format'

const props = defineProps({ line: { type: Object, required: true } })
const cart = useCartStore()
const picked = computed(() => props.line.addons.map((a) => a.id))
const has = (id) => picked.value.includes(id)
const toggle = (id) => cart.setAddons(props.line.productId, has(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id])
</script>

<template>
  <div class="tw:flex tw:w-full tw:min-w-0 tw:flex-col tw:gap-2">
    <span class="tw:font-sans tw:text-[12.5px] tw:font-bold tw:text-ink">Tambahan untuk produk ini</span>
    <!-- Slider: geser ke samping untuk melihat add-on lain. -->
    <div role="group" :aria-label="`Add-on untuk ${line.product.name}`" class="ui-thin-scroll tw:flex tw:snap-x tw:gap-2.5 tw:overflow-x-auto tw:p-0.5 tw:pb-2">
      <button
        v-for="a in line.product.addons"
        :key="a.id"
        type="button"
        :aria-pressed="has(a.id)"
        class="tw:m-0 tw:flex tw:w-[210px] tw:flex-none tw:cursor-pointer tw:snap-start tw:items-center tw:gap-2.5 tw:rounded-2xl tw:border tw:border-solid tw:p-2.5 tw:text-left tw:font-sans tw:text-ink tw:transition-colors tw:hover:border-brand tw:focus-visible:ring-2 tw:focus-visible:ring-brand tw:focus-visible:outline-none"
        :class="has(a.id) ? 'tw:border-brand tw:bg-brand-soft' : 'tw:border-line tw:bg-surface'"
        @click="toggle(a.id)"
      >
        <span class="tw:grid tw:size-10 tw:flex-none tw:place-items-center tw:rounded-xl" :class="has(a.id) ? 'tw:bg-brand tw:text-white' : 'tw:bg-brand-soft tw:text-brand'">
          <Icon :name="addonIcon(a.type)" class="tw:size-5" aria-hidden="true" />
        </span>
        <span class="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-0.5">
          <span class="tw:line-clamp-2 tw:text-[12.5px] tw:leading-[1.3] tw:font-semibold">{{ a.name }}</span>
          <span class="tw:text-[12px] tw:font-bold tw:text-brand">{{ a.price ? `+${number(a.price)}` : 'Gratis' }}</span>
        </span>
        <span class="tw:grid tw:size-5 tw:flex-none tw:place-items-center tw:self-start tw:rounded-full tw:border tw:border-solid" :class="has(a.id) ? 'tw:border-brand tw:bg-brand tw:text-white' : 'tw:border-line tw:text-muted'">
          <Icon :name="has(a.id) ? 'material-symbols:check' : 'material-symbols:add'" class="tw:size-3.5" aria-hidden="true" />
        </span>
      </button>
    </div>
  </div>
</template>

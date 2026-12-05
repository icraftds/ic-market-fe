<script setup>
/** SellerFormAddons: bagian 07 add-on berbayar (deploy, hosting, custom domain, dll.), maks. 10. */
import { ADDON_TYPES, addonIcon } from '~/utils/addons'

const seller = useSellerStore()
const form = computed(() => seller.form)
const err = computed(() => seller.errors.product || {})
const full = computed(() => (form.value.addons || []).length >= 10)

function add(type) {
  if (full.value) return
  form.value.addons = [...(form.value.addons || []), { id: '', type: type.value, name: type.name, description: '', price: '' }]
}
const remove = (i) => { form.value.addons = form.value.addons.filter((_, n) => n !== i) }
</script>

<template>
  <SellerFormSection id="addon" num="07" title="Add-on (opsional)">
    <p class="tw:m-0 tw:font-sans tw:text-[13px] tw:text-panel-ink">Layanan tambahan yang bisa dipilih pembeli, harga dalam iCoin. Layanan dikerjakan oleh Anda setelah pesanan dibayar.</p>
    <span v-if="err.addons" role="alert" class="tw:font-sans tw:text-[12px] tw:font-medium tw:text-bad">{{ err.addons }}</span>

    <div v-for="(a, i) in form.addons || []" :key="i" class="tw:flex tw:flex-col tw:gap-2.5 tw:rounded-xl tw:border tw:border-solid tw:border-panel-line tw:p-3.5">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
        <span class="tw:flex tw:items-center tw:gap-1.5 tw:font-sans tw:text-[13px] tw:font-bold"><Icon :name="addonIcon(a.type)" class="tw:size-4 tw:text-seller" aria-hidden="true" />{{ ADDON_TYPES.find((t) => t.value === a.type)?.label }}</span>
        <UiButton icon-only size="sm" variant="outline" icon="material-symbols:close" :label="`Hapus add-on ${i + 1}`" @click="remove(i)" />
      </div>
      <div class="tw:grid tw:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] tw:gap-2.5">
        <SellerFormField label="Nama add-on"><UiInput v-model="a.name" maxlength="80" placeholder="Nama layanan" /></SellerFormField>
        <SellerFormField label="Harga (iCoin)"><UiInput v-model="a.price" inputmode="numeric" placeholder="0" /></SellerFormField>
      </div>
      <SellerFormField label="Keterangan"><UiInput v-model="a.description" maxlength="200" placeholder="Apa yang pembeli dapatkan, dan data apa yang perlu dikirim" /></SellerFormField>
    </div>

    <div class="tw:flex tw:flex-wrap tw:gap-2">
      <UiButton v-for="t in ADDON_TYPES" :key="t.value" size="sm" variant="outline" :icon="t.icon" :disabled="full" @click="add(t)">{{ t.label }}</UiButton>
    </div>
  </SellerFormSection>
</template>

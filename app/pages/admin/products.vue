<script setup>
import { computed, onMounted, ref } from 'vue'

definePageMeta({ layout: 'dashboard' })

const productApi = useProductApi()
const config = useRuntimeConfig()
const authToken = useAuthCredential()

const products = ref([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('all')
const busyId = ref(null)
const notice = ref({ tone: '', text: '' })

const loadProducts = async () => {
  loading.value = true
  try {
    const response = await productApi(`${config.public.apiBase}/admin/products`, {
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (response.success) {
      products.value = response.data || []
    }
  } catch (e) {
    console.error(e)
    notice.value = { tone: 'error', text: 'Gagal memuat daftar produk.' }
  } finally {
    loading.value = false
  }
}

const toggleHotProduct = async (product) => {
  if (busyId.value) return
  busyId.value = product.id
  try {
    const response = await productApi(`${config.public.apiBase}/admin/products/${product.id}/toggle-hot`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (response.success) {
      product.is_hot = !product.is_hot
      notice.value = { tone: 'ok', text: `Label Hot Product untuk "${product.name}" berhasil diperbarui.` }
    }
  } catch (e) {
    notice.value = { tone: 'error', text: 'Gagal memperbarui status hot product.' }
  } finally {
    busyId.value = null
  }
}

const counts = computed(() => ({
  all: products.value.length,
  published: products.value.filter((p) => p.status === 'published').length,
  draft: products.value.filter((p) => p.status === 'draft').length,
  hot: products.value.filter((p) => p.is_hot).length
}))

const filteredProducts = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return products.value.filter((product) => {
    const matchesSearch = !keyword || [product.name, product.category, product.seller?.name].some((val) => String(val || '').toLowerCase().includes(keyword))
    const matchesStatus = statusFilter.value === 'all' || (statusFilter.value === 'hot' ? product.is_hot : product.status === statusFilter.value)
    return matchesSearch && matchesStatus
  })
})

onMounted(loadProducts)
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:space-y-5">
    <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Total Produk</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#0f172a]">{{ counts.all }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Published</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#16a34a]">{{ counts.published }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Draft</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#64748b]">{{ counts.draft }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Hot Product</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#ea580c]">{{ counts.hot }}</div>
      </div>
    </div>

    <div
      v-if="notice.text"
      role="status"
      class="tw:flex tw:items-center tw:justify-between tw:rounded-xl tw:border tw:border-solid tw:px-4 tw:py-3 tw:font-sans tw:text-sm tw:font-medium"
      :class="notice.tone === 'error' ? 'tw:border-[#fecaca] tw:bg-[#fef2f2] tw:text-[#b91c1c]' : 'tw:border-[#bbf7d0] tw:bg-[#f0fdf4] tw:text-[#166534]'"
    >
      <span>{{ notice.text }}</span>
      <button type="button" class="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:text-inherit" @click="notice.text = ''">✕</button>
    </div>

    <section class="tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-[#e5e9f0] tw:p-4">
        <div class="tw:relative tw:min-w-[220px] tw:flex-1">
          <Icon name="material-symbols:search" class="tw:pointer-events-none tw:absolute tw:top-1/2 tw:left-3 tw:size-[18px] tw:-translate-y-1/2 tw:text-[#94a3b8]" aria-hidden="true" />
          <input
            v-model="search"
            type="search"
            placeholder="Cari nama produk, kategori, atau penjual..."
            class="tw:min-h-10 tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:pr-3 tw:pl-9 tw:font-sans tw:text-sm tw:text-[#0f172a] tw:outline-none tw:focus:border-[#2563eb] tw:focus:bg-white"
          >
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <button
            v-for="tab in [
              { id: 'all', label: 'Semua' },
              { id: 'published', label: 'Published' },
              { id: 'draft', label: 'Draft' },
              { id: 'hot', label: 'Hot Product' }
            ]"
            :key="tab.id"
            type="button"
            class="tw:m-0 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:transition-colors"
            :class="statusFilter === tab.id ? 'tw:border-[#2563eb] tw:bg-[#eff6ff] tw:text-[#2563eb]' : 'tw:border-[#e2e8f0] tw:bg-white tw:text-[#475569] tw:hover:bg-[#f8fafc]'"
            @click="statusFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Memuat daftar produk...</div>
      <div v-else-if="!filteredProducts.length" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Tidak ada produk yang cocok.</div>
      <div v-else class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:min-w-[820px] tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-[#64748b]">
              <th class="tw:px-5 tw:py-3">Produk</th>
              <th class="tw:px-4 tw:py-3">Penjual</th>
              <th class="tw:px-4 tw:py-3">Harga</th>
              <th class="tw:px-4 tw:py-3">Interaksi</th>
              <th class="tw:px-4 tw:py-3">Status</th>
              <th class="tw:px-5 tw:py-3 tw:text-right">Hot Product</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in filteredProducts" :key="product.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#f1f5f9] tw:hover:bg-[#fafbfd]">
              <td class="tw:px-5 tw:py-3.5">
                <div class="tw:font-semibold tw:text-[#0f172a]">{{ product.name }}</div>
                <div class="tw:text-xs tw:text-[#64748b]">{{ product.category }}</div>
              </td>
              <td class="tw:px-4 tw:py-3.5 tw:text-sm tw:text-[#334155]">{{ product.seller?.name || '-' }}</td>
              <td class="tw:px-4 tw:py-3.5 tw:font-semibold tw:text-[#0f172a]">Rp {{ Number(product.price || 0).toLocaleString('id-ID') }}</td>
              <td class="tw:px-4 tw:py-3.5 tw:text-xs tw:text-[#64748b]">
                <div>{{ product.views || 0 }} dilihat</div>
                <div>{{ product.carts || 0 }} keranjang</div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <span
                  class="tw:inline-flex tw:rounded-full tw:px-2.5 tw:py-0.5 tw:text-[11px] tw:font-bold tw:capitalize"
                  :class="product.status === 'published' ? 'tw:bg-[#dcfce7] tw:text-[#166534]' : 'tw:bg-[#f1f5f9] tw:text-[#475569]'"
                >
                  {{ product.status || 'published' }}
                </span>
              </td>
              <td class="tw:px-5 tw:py-3.5 tw:text-right">
                <button
                  type="button"
                  :disabled="busyId === product.id"
                  class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:transition-colors tw:disabled:opacity-50"
                  :class="product.is_hot ? 'tw:border-[#fed7aa] tw:bg-[#fff7ed] tw:text-[#ea580c] tw:hover:bg-[#ffedd5]' : 'tw:border-[#e2e8f0] tw:bg-white tw:text-[#475569] tw:hover:bg-[#f8fafc]'"
                  @click="toggleHotProduct(product)"
                >
                  <Icon name="material-symbols:local-fire-department" class="tw:size-4" aria-hidden="true" />
                  {{ product.is_hot ? 'Hot Aktif' : 'Jadikan Hot' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

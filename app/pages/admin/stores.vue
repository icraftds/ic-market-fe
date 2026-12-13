<script setup>
import { computed, onMounted, ref } from 'vue'

definePageMeta({ layout: 'dashboard' })

const productApi = useProductApi()
const config = useRuntimeConfig()
const authToken = useAuthCredential()

const stores = ref([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('all')
const busyId = ref(null)
const notice = ref({ tone: '', text: '' })

const paginationMeta = ref(null)
const pageLoading = ref(false)
const currentPage = ref(1)

const changePage = async (page) => {
  if (pageLoading.value) return
  pageLoading.value = true
  currentPage.value = page
  try { await loadStores() } finally { pageLoading.value = false }
}

const loadStores = async () => {
  loading.value = true
  try {
    const response = await productApi(`${config.public.apiBase}/admin/stores`, {
      query: { page: currentPage.value, limit: 20 },
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (response.success) {
      paginationMeta.value = response.meta || null
      stores.value = response.data || []
    }
  } catch (e) {
    console.error(e)
    notice.value = { tone: 'error', text: 'Gagal memuat daftar toko.' }
  } finally {
    loading.value = false
  }
}

const approveStore = async (store) => {
  if (busyId.value) return
  busyId.value = store.id
  try {
    const response = await productApi(`${config.public.apiBase}/admin/stores/${store.id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (response.success) {
      store.status = 'active'
      notice.value = { tone: 'ok', text: `Toko "${store.name}" berhasil disetujui.` }
    }
  } catch (e) {
    notice.value = { tone: 'error', text: e?.data?.message || 'Gagal menyetujui toko.' }
  } finally {
    busyId.value = null
  }
}

const setStoreStatus = async (store, status) => {
  if (busyId.value) return
  busyId.value = store.id
  try {
    const response = await productApi(`${config.public.apiBase}/admin/stores/${store.id}/status`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken.value}` },
      body: { status }
    })
    if (response.success) {
      store.status = status
      notice.value = { tone: 'ok', text: response.message || `Status toko "${store.name}" diubah menjadi ${status}.` }
    }
  } catch (e) {
    notice.value = { tone: 'error', text: e?.data?.message || 'Gagal memperbarui status toko.' }
  } finally {
    busyId.value = null
  }
}

const counts = computed(() => ({
  all: stores.value.length,
  active: stores.value.filter((s) => s.status === 'active').length,
  pending: stores.value.filter((s) => s.status === 'pending').length,
  suspended: stores.value.filter((s) => s.status === 'suspended' || s.status === 'rejected').length
}))

const filteredStores = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return stores.value.filter((store) => {
    const matchesSearch = !keyword || [store.name, store.slug, store.user?.name, store.user?.email].some((val) => String(val || '').toLowerCase().includes(keyword))
    const matchesStatus = statusFilter.value === 'all' || store.status === statusFilter.value
    return matchesSearch && matchesStatus
  })
})

const statusMeta = (status) => {
  if (status === 'active') return { label: 'Aktif', cls: 'tw:bg-[#dcfce7] tw:text-[#166534]' }
  if (status === 'suspended') return { label: 'Ditangguhkan', cls: 'tw:bg-[#fee2e2] tw:text-[#991b1b]' }
  if (status === 'rejected') return { label: 'Ditolak', cls: 'tw:bg-[#fee2e2] tw:text-[#991b1b]' }
  return { label: 'Menunggu', cls: 'tw:bg-[#fef3c7] tw:text-[#92400e]' }
}

onMounted(loadStores)
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:space-y-5">
    <!-- Summary -->
    <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Total Toko</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#0f172a]">{{ counts.all }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Aktif</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#16a34a]">{{ counts.active }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Menunggu Approval</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#d97706]">{{ counts.pending }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Ditangguhkan / Ditolak</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#dc2626]">{{ counts.suspended }}</div>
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
            placeholder="Cari nama toko, slug, atau pemilik..."
            class="tw:min-h-10 tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:pr-3 tw:pl-9 tw:font-sans tw:text-sm tw:text-[#0f172a] tw:outline-none tw:focus:border-[#2563eb] tw:focus:bg-white"
          >
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <button
            v-for="tab in [
              { id: 'all', label: 'Semua' },
              { id: 'pending', label: 'Menunggu' },
              { id: 'active', label: 'Aktif' },
              { id: 'suspended', label: 'Ditangguhkan' }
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

      <div v-if="loading" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Memuat daftar toko...</div>
      <div v-else-if="!filteredStores.length" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Tidak ada toko yang sesuai filter.</div>
      <div v-else class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:min-w-[740px] tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-[#64748b]">
              <th class="tw:px-5 tw:py-3">Toko</th>
              <th class="tw:px-4 tw:py-3">Pemilik</th>
              <th class="tw:px-4 tw:py-3">Status</th>
              <th class="tw:px-5 tw:py-3 tw:text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="store in filteredStores" :key="store.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#f1f5f9] tw:hover:bg-[#fafbfd]">
              <td class="tw:px-5 tw:py-3.5">
                <div class="tw:font-semibold tw:text-[#0f172a]">{{ store.name }}</div>
                <div class="tw:font-mono tw:text-xs tw:text-[#64748b]">/store/{{ store.slug }}</div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <div class="tw:font-medium tw:text-[#0f172a]">{{ store.user?.name || '-' }}</div>
                <div class="tw:text-xs tw:text-[#64748b]">{{ store.user?.email || '' }}</div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <span class="tw:inline-flex tw:rounded-full tw:px-2.5 tw:py-0.5 tw:text-[11px] tw:font-bold" :class="statusMeta(store.status).cls">
                  {{ statusMeta(store.status).label }}
                </span>
              </td>
              <td class="tw:px-5 tw:py-3.5 tw:text-right">
                <div class="tw:inline-flex tw:items-center tw:gap-2">
                  <button
                    v-if="store.status === 'pending'"
                    type="button"
                    :disabled="busyId === store.id"
                    class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border-0 tw:bg-[#16a34a] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:hover:bg-[#15803d] tw:disabled:opacity-50"
                    @click="approveStore(store)"
                  >
                    <Icon name="material-symbols:check" class="tw:size-4" aria-hidden="true" />
                    Setujui
                  </button>
                  <button
                    v-if="store.status === 'active'"
                    type="button"
                    :disabled="busyId === store.id"
                    class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-solid tw:border-[#fecaca] tw:bg-[#fef2f2] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#dc2626] tw:hover:bg-[#fee2e2] tw:disabled:opacity-50"
                    @click="setStoreStatus(store, 'suspended')"
                  >
                    <Icon name="material-symbols:block" class="tw:size-4" aria-hidden="true" />
                    Tangguhkan
                  </button>
                  <button
                    v-if="store.status === 'suspended' || store.status === 'rejected'"
                    type="button"
                    :disabled="busyId === store.id"
                    class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-solid tw:border-[#bbf7d0] tw:bg-[#f0fdf4] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#166534] tw:hover:bg-[#dcfce7] tw:disabled:opacity-50"
                    @click="setStoreStatus(store, 'active')"
                  >
                    <Icon name="material-symbols:check-circle-outline" class="tw:size-4" aria-hidden="true" />
                    Aktifkan
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ApiPagination :meta="paginationMeta" :busy="pageLoading" @page="changePage" />
  </div>
</template>

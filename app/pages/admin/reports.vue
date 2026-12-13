<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

definePageMeta({ layout: 'dashboard' })

const productApi = useProductApi()
const config = useRuntimeConfig()
const authToken = useAuthCredential()

const reports = ref([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('all')
const activeReport = ref(null)
const attachmentBlobUrl = ref('')
const saving = ref(false)
const notice = ref({ tone: '', text: '' })

const statusOptions = [
  { value: 'open', label: 'Terbuka' },
  { value: 'in_progress', label: 'Sedang Diproses' },
  { value: 'resolved', label: 'Selesai' },
  { value: 'closed', label: 'Ditutup' }
]

const editForm = reactive({
  status: 'open',
  admin_note: ''
})

const loadReports = async () => {
  loading.value = true
  try {
    const res = await productApi(`${config.public.apiBase}/admin/support-reports`, {
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (res.success) reports.value = res.data || []
  } catch (e) {
    notice.value = { tone: 'error', text: 'Gagal memuat laporan kendala.' }
  } finally {
    loading.value = false
  }
}

const clearPreview = () => {
  if (attachmentBlobUrl.value) {
    URL.revokeObjectURL(attachmentBlobUrl.value)
    attachmentBlobUrl.value = ''
  }
}

const closeDetail = () => {
  clearPreview()
  activeReport.value = null
}

const attachmentHref = (id) => `${config.public.apiBase}/admin/support-reports/${id}/attachment`

const openDetail = async (r) => {
  clearPreview()
  activeReport.value = r
  editForm.status = r.status
  editForm.admin_note = r.admin_note || ''
  if (r.has_attachment && String(r.attachment_mime || '').startsWith('image/')) {
    try {
      const headers = authToken.value ? { Authorization: `Bearer ${authToken.value}` } : {}
      const blob = await productApi(attachmentHref(r.id), { headers, responseType: 'blob' })
      if (blob instanceof Blob && activeReport.value?.id === r.id) {
        attachmentBlobUrl.value = URL.createObjectURL(blob)
      }
    } catch {}
  }
}

const formatBytes = (bytes) => {
  if (!bytes) return ''
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const saveReport = async () => {
  if (!activeReport.value || saving.value) return
  saving.value = true
  try {
    const res = await productApi(`${config.public.apiBase}/admin/support-reports/${activeReport.value.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authToken.value}` },
      body: {
        status: editForm.status,
        admin_note: editForm.admin_note
      }
    })
    if (res.success && res.data) {
      Object.assign(activeReport.value, res.data)
      notice.value = { tone: 'ok', text: `Laporan #${activeReport.value.id} berhasil diperbarui.` }
      closeDetail()
    }
  } catch (e) {
    notice.value = { tone: 'error', text: e?.data?.message || 'Gagal memperbarui laporan.' }
  } finally {
    saving.value = false
  }
}

const counts = computed(() => ({
  all: reports.value.length,
  open: reports.value.filter((r) => r.status === 'open').length,
  in_progress: reports.value.filter((r) => r.status === 'in_progress').length,
  resolved: reports.value.filter((r) => r.status === 'resolved' || r.status === 'closed').length
}))

const filteredReports = computed(() => {
  const kw = search.value.trim().toLowerCase()
  return reports.value.filter((r) => {
    const matchStatus = statusFilter.value === 'all' || r.status === statusFilter.value
    const matchKw = !kw || [r.subject, r.message, r.name, r.email, r.category].some((v) => String(v || '').toLowerCase().includes(kw))
    return matchStatus && matchKw
  })
})

const catLabel = (c) => ({
  topup: 'Top Up iCoin-Z',
  order: 'Pesanan & Download',
  account: 'Akun & Login',
  seller: 'Toko & Seller',
  bug: 'Bug / Error',
  other: 'Lainnya'
}[c] || c)

const statusMeta = (s) => ({
  open: { label: 'Terbuka', cls: 'tw:bg-[#fee2e2] tw:text-[#991b1b]' },
  in_progress: { label: 'Diproses', cls: 'tw:bg-[#fef3c7] tw:text-[#92400e]' },
  resolved: { label: 'Selesai', cls: 'tw:bg-[#dcfce7] tw:text-[#166534]' },
  closed: { label: 'Ditutup', cls: 'tw:bg-[#f1f5f9] tw:text-[#475569]' }
}[s] || { label: s, cls: 'tw:bg-[#f1f5f9] tw:text-[#475569]' })

const formatDate = (val) => {
  if (!val) return '-'
  return new Date(val).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(loadReports)
onBeforeUnmount(clearPreview)
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:space-y-5">
    <!-- Summary -->
    <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Total Laporan</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#0f172a]">{{ counts.all }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Perlu Ditangani</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#dc2626]">{{ counts.open }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Sedang Diproses</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#d97706]">{{ counts.in_progress }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Selesai</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#16a34a]">{{ counts.resolved }}</div>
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

    <!-- Table Card -->
    <section class="tw:overflow-hidden tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-[#e5e9f0] tw:p-4">
        <div class="tw:relative tw:min-w-[220px] tw:flex-1">
          <Icon name="material-symbols:search" class="tw:pointer-events-none tw:absolute tw:top-1/2 tw:left-3 tw:size-[18px] tw:-translate-y-1/2 tw:text-[#94a3b8]" aria-hidden="true" />
          <input
            v-model="search"
            type="search"
            placeholder="Cari judul kendala, pelapor, atau email..."
            class="tw:min-h-10 tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:pr-3 tw:pl-9 tw:font-sans tw:text-sm tw:text-[#0f172a] tw:outline-none tw:focus:border-[#2563eb] tw:focus:bg-white"
          >
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <button
            v-for="tab in [
              { id: 'all', label: 'Semua' },
              { id: 'open', label: 'Terbuka' },
              { id: 'in_progress', label: 'Diproses' },
              { id: 'resolved', label: 'Selesai' }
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

      <div v-if="loading" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Memuat laporan kendala...</div>
      <div v-else-if="!filteredReports.length" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Belum ada laporan kendala yang sesuai filter.</div>
      <div v-else class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:min-w-[820px] tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-[#64748b]">
              <th class="tw:px-5 tw:py-3">Kendala</th>
              <th class="tw:px-4 tw:py-3">Pelapor</th>
              <th class="tw:px-4 tw:py-3">Kategori</th>
              <th class="tw:px-4 tw:py-3">Status</th>
              <th class="tw:px-4 tw:py-3">Waktu</th>
              <th class="tw:px-5 tw:py-3 tw:text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in filteredReports" :key="r.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#f1f5f9] tw:hover:bg-[#fafbfd]">
              <td class="tw:max-w-[300px] tw:px-5 tw:py-3.5">
                <div class="tw:flex tw:items-center tw:gap-1.5">
                  <span class="tw:truncate tw:font-semibold tw:text-[#0f172a]">{{ r.subject }}</span>
                  <Icon v-if="r.has_attachment" name="material-symbols:attach-file" class="tw:size-4 tw:shrink-0 tw:text-[#2563eb]" title="Ada lampiran" aria-hidden="true" />
                </div>
                <div class="tw:line-clamp-1 tw:text-xs tw:text-[#64748b]">{{ r.message }}</div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <div class="tw:font-medium tw:text-[#0f172a]">{{ r.name }}</div>
                <div class="tw:text-xs tw:text-[#64748b]">{{ r.email }}</div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <span class="tw:inline-flex tw:rounded-md tw:bg-[#f1f5f9] tw:px-2 tw:py-0.5 tw:font-mono tw:text-[11px] tw:font-semibold tw:text-[#334155]">
                  {{ catLabel(r.category) }}
                </span>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <span class="tw:inline-flex tw:rounded-full tw:px-2.5 tw:py-0.5 tw:text-[11px] tw:font-bold" :class="statusMeta(r.status).cls">
                  {{ statusMeta(r.status).label }}
                </span>
              </td>
              <td class="tw:px-4 tw:py-3.5 tw:text-xs tw:text-[#64748b]">{{ formatDate(r.created_at) }}</td>
              <td class="tw:px-5 tw:py-3.5 tw:text-right">
                <button
                  type="button"
                  class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#1d4ed8] tw:hover:bg-[#dbeafe]"
                  @click="openDetail(r)"
                >
                  <Icon name="material-symbols:visibility-outline" class="tw:size-4" aria-hidden="true" />
                  Tinjau
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Detail & Tindak Lanjut Modal -->
    <Teleport to="body">
      <div v-if="activeReport" class="tw:fixed tw:inset-0 tw:z-[9990] tw:flex tw:items-center tw:justify-center tw:bg-[#0b1220]/70 tw:p-4 tw:backdrop-blur-sm" @click.self="closeDetail">
        <div class="tw:w-full tw:max-w-[540px] tw:overflow-visible tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:shadow-2xl">
          <div class="tw:flex tw:items-center tw:justify-between tw:border-0 tw:border-b tw:border-solid tw:border-[#e5e9f0] tw:px-5 tw:py-4">
            <div>
              <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:text-[#2563eb]">LAPORAN #{{ activeReport.id }} · {{ catLabel(activeReport.category) }}</span>
              <h3 class="tw:m-0 tw:mt-0.5 tw:font-display tw:text-lg tw:font-extrabold tw:text-[#0f172a]">{{ activeReport.subject }}</h3>
            </div>
            <button type="button" class="tw:m-0 tw:grid tw:size-8 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:text-[#64748b]" @click="closeDetail">✕</button>
          </div>

          <div class="tw:space-y-4 tw:p-5">
            <div class="tw:flex tw:flex-wrap tw:justify-between tw:gap-2 tw:rounded-xl tw:bg-[#f8fafc] tw:p-3.5 tw:text-xs">
              <div>
                <div class="tw:font-bold tw:text-[#0f172a]">{{ activeReport.name }}</div>
                <div class="tw:text-[#64748b]">{{ activeReport.email }}</div>
              </div>
              <div class="tw:text-right">
                <div class="tw:text-[#64748b]">{{ formatDate(activeReport.created_at) }}</div>
                <div v-if="activeReport.page_url" class="tw:font-mono tw:text-[11px] tw:text-[#2563eb]">{{ activeReport.page_url }}</div>
              </div>
            </div>

            <div>
              <div class="tw:mb-1 tw:text-xs tw:font-bold tw:text-[#475569]">Deskripsi Kendala</div>
              <p class="tw:m-0 tw:whitespace-pre-wrap tw:rounded-xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-3.5 tw:font-sans tw:text-sm tw:leading-relaxed tw:text-[#0f172a]">{{ activeReport.message }}</p>
            </div>

            <div v-if="activeReport.has_attachment" class="tw:space-y-2">
              <div class="tw:text-xs tw:font-bold tw:text-[#475569]">Lampiran Pengguna</div>
              <div class="tw:rounded-xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-[#f8fafc] tw:p-3">
                <img
                  v-if="attachmentBlobUrl"
                  :src="attachmentBlobUrl"
                  :alt="activeReport.attachment_name || 'Lampiran'"
                  class="tw:mb-2.5 tw:max-h-[200px] tw:w-full tw:rounded-lg tw:bg-white tw:object-contain"
                >
                <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                  <div class="tw:min-w-0">
                    <div class="tw:truncate tw:text-xs tw:font-semibold tw:text-[#0f172a]">{{ activeReport.attachment_name || 'Lampiran' }}</div>
                    <div class="tw:font-mono tw:text-[11px] tw:text-[#64748b]">{{ formatBytes(activeReport.attachment_size) }}</div>
                  </div>
                  <a
                    :href="attachmentHref(activeReport.id)"
                    download
                    class="tw:inline-flex tw:shrink-0 tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#1d4ed8] tw:no-underline tw:hover:bg-[#dbeafe]"
                  >
                    <Icon name="material-symbols:download" class="tw:size-4" aria-hidden="true" />
                    Unduh
                  </a>
                </div>
              </div>
            </div>

            <div class="tw:grid tw:gap-3">
              <div class="tw:block">
                <span class="tw:mb-1 tw:block tw:text-xs tw:font-bold tw:text-[#475569]">Status Penanganan</span>
                <UiSelect v-model="editForm.status" :options="statusOptions" aria-label="Status Penanganan" />
              </div>

              <label class="tw:block">
                <span class="tw:mb-1 tw:block tw:text-xs tw:font-bold tw:text-[#475569]">Catatan Admin (Internal)</span>
                <textarea v-model="editForm.admin_note" rows="3" placeholder="Catat tindakan yang sudah dilakukan..." class="tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:p-3 tw:font-sans tw:text-sm tw:text-[#0f172a]" />
              </label>
            </div>
          </div>

          <div class="tw:flex tw:justify-end tw:gap-2 tw:border-0 tw:border-t tw:border-solid tw:border-[#e5e9f0] tw:px-5 tw:py-3.5">
            <button type="button" class="tw:m-0 tw:cursor-pointer tw:rounded-xl tw:border tw:border-solid tw:border-[#e2e8f0] tw:bg-white tw:px-4 tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:text-[#475569]" @click="closeDetail">Batal</button>
            <button type="button" :disabled="saving" class="tw:m-0 tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-[#2563eb] tw:px-5 tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:hover:bg-[#1d4ed8] tw:disabled:opacity-60" @click="saveReport">
              {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

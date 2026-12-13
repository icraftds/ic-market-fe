<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()
const auth = useAuthStore()
const productApi = useProductApi()
const authToken = useAuthCredential()

const open = ref(false)
const mode = ref('menu') // 'menu' | 'form' | 'sent'
const submitting = ref(false)
const errorMsg = ref('')
const wrap = ref(null)
const fabBtn = ref(null)
const fileInput = ref(null)
const attachmentFile = ref(null)
const attachmentPreview = ref('')
const MAX_ATTACHMENT_BYTES = 1024 * 1024 // 1 MB

// Page-aware default placement + free drag (mouse & touch)
const vw = ref(1280)
const vh = ref(800)
const customPos = ref(null) // { left, top } when user drags on current page
const dragging = ref(false)
let dragState = null
let suppressNextClick = false

const defaultOffset = computed(() => {
  const path = route.path || '/'
  if (vw.value < 1024) {
    if (/^\/product\//.test(path)) return { right: 14, bottom: 98 }
    if (/^\/seller(\/|$)/.test(path)) return { right: 14, bottom: 92 }
    if (/^\/(cart|checkout|topup)(\/|$)/.test(path)) return { right: 14, bottom: 86 }
    return { right: 14, bottom: 18 }
  }
  return { right: 20, bottom: 20 }
})

const fabSize = () => {
  const rect = fabBtn.value?.getBoundingClientRect()
  if (rect && rect.width > 0 && rect.height > 0) return { w: rect.width, h: rect.height }
  return vw.value < 640 ? { w: 48, h: 48 } : { w: 124, h: 48 }
}

const clampPos = (left, top) => {
  const { w, h } = fabSize()
  const maxLeft = Math.max(12, vw.value - w - 12)
  const maxTop = Math.max(64, vh.value - h - 12)
  return {
    left: Math.round(Math.min(maxLeft, Math.max(12, left))),
    top: Math.round(Math.min(maxTop, Math.max(64, top)))
  }
}

const fabAnchor = computed(() => {
  if (customPos.value) return customPos.value
  const { w, h } = fabSize()
  return {
    left: Math.max(12, vw.value - w - defaultOffset.value.right),
    top: Math.max(64, vh.value - h - defaultOffset.value.bottom)
  }
})

const fabStyle = computed(() => {
  if (customPos.value) {
    return { left: `${customPos.value.left}px`, top: `${customPos.value.top}px`, right: 'auto', bottom: 'auto' }
  }
  return { right: `${defaultOffset.value.right}px`, bottom: `${defaultOffset.value.bottom}px`, left: 'auto', top: 'auto' }
})

const dialogStyle = computed(() => {
  const dialogW = Math.min(344, vw.value - 24)
  const { w, h } = fabSize()
  const anchor = fabAnchor.value
  const centerX = anchor.left + w / 2
  const left = centerX > vw.value / 2
    ? Math.max(12, Math.min(vw.value - dialogW - 12, anchor.left + w - dialogW))
    : Math.max(12, Math.min(vw.value - dialogW - 12, anchor.left))

  const openBelow = anchor.top < vh.value * 0.42
  if (openBelow) {
    return { left: `${Math.round(left)}px`, top: `${Math.round(anchor.top + h + 10)}px`, bottom: 'auto' }
  }
  const bottom = Math.max(12, vh.value - anchor.top + 10)
  return { left: `${Math.round(left)}px`, bottom: `${Math.round(bottom)}px`, top: 'auto' }
})

const onFabPointerDown = (e) => {
  if (e.button !== undefined && e.button !== 0) return
  const rect = fabBtn.value?.getBoundingClientRect()
  if (!rect) return
  dragState = {
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    origLeft: rect.left,
    origTop: rect.top,
    moved: false
  }
  fabBtn.value?.setPointerCapture?.(e.pointerId)
}

const onFabPointerMove = (e) => {
  if (!dragState || e.pointerId !== dragState.pointerId) return
  const dx = e.clientX - dragState.startX
  const dy = e.clientY - dragState.startY
  if (!dragState.moved && Math.hypot(dx, dy) > 6) {
    dragState.moved = true
    dragging.value = true
  }
  if (dragState.moved) {
    customPos.value = clampPos(dragState.origLeft + dx, dragState.origTop + dy)
  }
}

const onFabPointerEnd = (e) => {
  if (!dragState || e.pointerId !== dragState.pointerId) return
  if (dragState.moved) suppressNextClick = true
  fabBtn.value?.releasePointerCapture?.(e.pointerId)
  dragState = null
  dragging.value = false
}

const onFabClick = () => {
  if (suppressNextClick) {
    suppressNextClick = false
    return
  }
  open.value = !open.value
}

const syncViewport = () => {
  if (typeof window === 'undefined') return
  vw.value = window.innerWidth
  vh.value = window.innerHeight
  if (customPos.value) customPos.value = clampPos(customPos.value.left, customPos.value.top)
}

const categories = [
  { value: 'topup', label: 'Top Up iCoin-Z' },
  { value: 'order', label: 'Pesanan & Download' },
  { value: 'account', label: 'Akun & Login' },
  { value: 'seller', label: 'Toko & Seller' },
  { value: 'bug', label: 'Bug / Error Tampilan' },
  { value: 'other', label: 'Kendala Lainnya' }
]

const form = reactive({
  name: '',
  email: '',
  category: 'topup',
  subject: '',
  message: ''
})

const prefillUser = () => {
  if (!form.name && auth.user?.name) form.name = auth.user.name
  if (!form.email && auth.user?.email) form.email = auth.user.email
}

const openForm = () => {
  prefillUser()
  errorMsg.value = ''
  mode.value = 'form'
}

const clearAttachment = () => {
  if (attachmentPreview.value) {
    URL.revokeObjectURL(attachmentPreview.value)
    attachmentPreview.value = ''
  }
  attachmentFile.value = null
  if (fileInput.value) fileInput.value.value = ''
}

const onFileChange = (e) => {
  const file = e.target?.files?.[0]
  if (!file) return
  errorMsg.value = ''
  if (file.size > MAX_ATTACHMENT_BYTES) {
    errorMsg.value = 'Ukuran file/foto maksimal 1 MB.'
    if (fileInput.value) fileInput.value.value = ''
    return
  }
  clearAttachment()
  attachmentFile.value = file
  if (file.type?.startsWith('image/')) {
    attachmentPreview.value = URL.createObjectURL(file)
  }
}

const formatFileSize = (bytes) => {
  if (!bytes) return ''
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const resetForm = () => {
  form.subject = ''
  form.message = ''
  clearAttachment()
  errorMsg.value = ''
  mode.value = 'form'
}

const submitReport = async () => {
  if (submitting.value) return
  errorMsg.value = ''
  const name = form.name.trim()
  const email = form.email.trim()
  const subject = form.subject.trim()
  const message = form.message.trim()

  if (name.length < 2 || !email || subject.length < 3 || message.length < 5) {
    errorMsg.value = 'Lengkapi nama, email aktif, judul kendala (min. 3 karakter), dan deskripsi (min. 5 karakter).'
    return
  }

  submitting.value = true
  try {
    const headers = authToken.value ? { Authorization: `Bearer ${authToken.value}` } : {}
    let body
    if (attachmentFile.value) {
      const fd = new FormData()
      fd.append('name', name)
      fd.append('email', email)
      fd.append('category', form.category)
      fd.append('subject', subject)
      fd.append('message', message)
      fd.append('page_url', route.fullPath)
      fd.append('attachment', attachmentFile.value)
      body = fd
    } else {
      body = {
        name,
        email,
        category: form.category,
        subject,
        message,
        page_url: route.fullPath
      }
    }
    const res = await productApi(`${config.public.apiBase}/support/reports`, {
      method: 'POST',
      headers,
      body
    })
    if (res?.success) {
      form.subject = ''
      form.message = ''
      clearAttachment()
      mode.value = 'sent'
    } else {
      errorMsg.value = res?.message || 'Gagal mengirim laporan kendala.'
    }
  } catch (err) {
    errorMsg.value = err?.data?.message || 'Gagal mengirim laporan. Silakan coba lagi sebentar.'
  } finally {
    submitting.value = false
  }
}

const onDocClick = (e) => {
  if (!open.value || !wrap.value) return
  const path = typeof e.composedPath === 'function' ? e.composedPath() : []
  if (path.includes(wrap.value) || wrap.value.contains(e.target)) return
  open.value = false
}
const onKey = (e) => {
  if (e.key === 'Escape' && open.value) open.value = false
}

watch(() => route.fullPath, () => {
  open.value = false
  customPos.value = null
})
watch(open, (v) => {
  if (!v && mode.value === 'sent') mode.value = 'menu'
  if (v) prefillUser()
})

onMounted(() => {
  syncViewport()
  window.addEventListener('resize', syncViewport, { passive: true })
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewport)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
  clearAttachment()
})

const inputCls = 'tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:px-3 tw:py-2 tw:font-sans tw:text-xs tw:text-ink tw:outline-none tw:focus:border-brand tw:focus:bg-white'
</script>

<template>
  <div ref="wrap">
    <div
      v-if="open"
      role="dialog"
      aria-label="Pusat Dukungan"
      :style="dialogStyle"
      class="tw:fixed tw:z-[45] tw:w-[344px] tw:max-w-[calc(100vw-24px)] tw:overflow-visible tw:rounded-2xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:shadow-pop"
      @click.stop
    >
      <!-- Header -->
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-t-2xl tw:bg-gradient-to-r tw:from-[#0b1220] tw:to-[#1d4ed8] tw:px-4 tw:py-3.5 tw:text-white">
        <div class="tw:flex tw:items-center tw:gap-2">
          <button
            v-if="mode !== 'menu'"
            type="button"
            aria-label="Kembali"
            class="tw:m-0 tw:grid tw:size-7 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border-0 tw:bg-white/15 tw:text-white tw:hover:bg-white/25"
            @click.stop="mode = 'menu'"
          >
            <Icon name="material-symbols:arrow-back" class="tw:size-4" aria-hidden="true" />
          </button>
          <div>
            <div class="tw:font-display tw:text-sm tw:font-extrabold">
              {{ mode === 'form' ? 'Laporkan Kendala' : mode === 'sent' ? 'Laporan Terkirim' : 'Butuh Bantuan?' }}
            </div>
            <div class="tw:mt-0.5 tw:font-sans tw:text-[11px] tw:text-[#cbd5e1]">
              {{ mode === 'form' ? 'Laporan langsung masuk ke Admin Utama.' : 'Tim dukungan IC Market siap membantu.' }}
            </div>
          </div>
        </div>
      </div>

      <Transition name="support-view" mode="out-in">
      <!-- Mode: Menu -->
      <div v-if="mode === 'menu'" key="menu" class="tw:flex tw:flex-col tw:gap-1 tw:p-2.5">
        <button
          type="button"
          class="tw:m-0 tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:px-3 tw:py-2.5 tw:text-left tw:font-sans tw:text-xs tw:font-semibold tw:text-ink tw:transition-colors tw:hover:bg-[#dbeafe]"
          @click.stop="openForm"
        >
          <span class="tw:grid tw:size-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand tw:text-white">
            <Icon name="material-symbols:report-outline" class="tw:size-[18px]" aria-hidden="true" />
          </span>
          <span class="tw:min-w-0 tw:flex-1">
            <span class="tw:block tw:font-bold tw:text-brand">Laporkan Kendala</span>
            <span class="tw:block tw:text-[11px] tw:font-normal tw:text-ink-2">Kirim langsung ke Admin Utama</span>
          </span>
          <Icon name="material-symbols:chevron-right" class="tw:size-4 tw:text-brand" aria-hidden="true" />
        </button>

        <NuxtLink
          to="/faq"
          class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-xl tw:px-3 tw:py-2.5 tw:font-sans tw:text-xs tw:font-semibold tw:text-ink tw:no-underline tw:hover:bg-[#f4f4f1]"
          @click="open = false"
        >
          <span class="tw:grid tw:size-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-[#ecfdf5] tw:text-ok">
            <Icon name="material-symbols:help-outline" class="tw:size-[18px]" aria-hidden="true" />
          </span>
          <span>
            <span class="tw:block tw:font-bold">FAQ &amp; Tanya Jawab</span>
            <span class="tw:block tw:text-[11px] tw:font-normal tw:text-muted">Jawaban cepat seputar layanan</span>
          </span>
        </NuxtLink>

        <NuxtLink
          to="/panduan"
          class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-xl tw:px-3 tw:py-2.5 tw:font-sans tw:text-xs tw:font-semibold tw:text-ink tw:no-underline tw:hover:bg-[#f4f4f1]"
          @click="open = false"
        >
          <span class="tw:grid tw:size-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-[#f5f3ff] tw:text-[#7c3aed]">
            <Icon name="material-symbols:menu-book-outline" class="tw:size-[18px]" aria-hidden="true" />
          </span>
          <span>
            <span class="tw:block tw:font-bold">Panduan Pembeli &amp; Seller</span>
            <span class="tw:block tw:text-[11px] tw:font-normal tw:text-muted">Langkah belanja &amp; buka toko</span>
          </span>
        </NuxtLink>

        <a
          href="mailto:icraft.digitals@gmail.com"
          class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-xl tw:px-3 tw:py-2.5 tw:font-sans tw:text-xs tw:font-semibold tw:text-ink tw:no-underline tw:hover:bg-[#f4f4f1]"
          @click="open = false"
        >
          <span class="tw:grid tw:size-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-[#f1f5f9] tw:text-ink-2">
            <Icon name="material-symbols:mail-outline" class="tw:size-[18px]" aria-hidden="true" />
          </span>
          <span class="tw:min-w-0">
            <span class="tw:block tw:font-bold">Email Dukungan</span>
            <span class="tw:block tw:truncate tw:text-[11px] tw:font-normal tw:text-muted">icraft.digitals@gmail.com</span>
          </span>
        </a>
      </div>

      <!-- Mode: Form -->
      <form v-else-if="mode === 'form'" key="form" class="tw:space-y-2.5 tw:p-3.5" @submit.prevent="submitReport">
        <div v-if="errorMsg" role="alert" class="tw:rounded-xl tw:bg-[#fef2f2] tw:px-3 tw:py-2 tw:font-sans tw:text-[11.5px] tw:font-medium tw:text-[#b91c1c]">
          {{ errorMsg }}
        </div>

        <div class="tw:grid tw:grid-cols-2 tw:gap-2">
          <label class="tw:block">
            <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Nama</span>
            <input v-model="form.name" type="text" required placeholder="Nama Anda" :class="inputCls">
          </label>
          <label class="tw:block">
            <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Email</span>
            <input v-model="form.email" type="email" required placeholder="nama@email.com" :class="inputCls">
          </label>
        </div>

        <div class="tw:block">
          <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Kategori Kendala</span>
          <UiSelect v-model="form.category" :options="categories" size="sm" aria-label="Kategori Kendala" />
        </div>

        <label class="tw:block">
          <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Judul Kendala</span>
          <input v-model="form.subject" type="text" required minlength="3" maxlength="180" placeholder="Contoh: Saldo top up belum masuk" :class="inputCls">
        </label>

        <label class="tw:block">
          <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Detail Kendala</span>
          <textarea v-model="form.message" rows="3" required minlength="5" maxlength="3000" placeholder="Jelaskan kendala, ID transaksi/pesanan bila ada..." :class="inputCls" />
        </label>

        <div>
          <span class="tw:mb-1 tw:block tw:font-sans tw:text-[11px] tw:font-semibold tw:text-ink-2">Lampiran Foto / File <span class="tw:font-normal tw:text-muted">(Opsional · Maks. 1 MB)</span></span>
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            class="tw:hidden"
            @change="onFileChange"
          >
          <div v-if="attachmentFile" class="tw:flex tw:items-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:p-2">
            <img
              v-if="attachmentPreview"
              :src="attachmentPreview"
              alt="Pratinjau lampiran"
              class="tw:size-10 tw:shrink-0 tw:rounded-lg tw:object-cover"
            >
            <span v-else class="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-white tw:text-brand">
              <Icon name="material-symbols:description-outline" class="tw:size-5" aria-hidden="true" />
            </span>
            <div class="tw:min-w-0 tw:flex-1">
              <div class="tw:truncate tw:font-sans tw:text-xs tw:font-semibold tw:text-ink">{{ attachmentFile.name }}</div>
              <div class="tw:font-mono tw:text-[10.5px] tw:text-ink-2">{{ formatFileSize(attachmentFile.size) }}</div>
            </div>
            <button
              type="button"
              aria-label="Hapus lampiran"
              class="tw:m-0 tw:grid tw:size-7 tw:shrink-0 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border-0 tw:bg-white tw:text-ink-2 tw:hover:text-[#dc2626]"
              @click.stop="clearAttachment"
            >
              <Icon name="material-symbols:close" class="tw:size-4" aria-hidden="true" />
            </button>
          </div>
          <button
            v-else
            type="button"
            class="tw:m-0 tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-xl tw:border tw:border-dashed tw:border-[#cbd5e1] tw:bg-[#f8fafc] tw:px-3 tw:py-2 tw:font-sans tw:text-xs tw:font-semibold tw:text-ink-2 tw:transition-colors tw:hover:border-brand tw:hover:bg-[#eff6ff] tw:hover:text-brand"
            @click.stop="fileInput?.click()"
          >
            <Icon name="material-symbols:attach-file" class="tw:size-4" aria-hidden="true" />
            <span>Pilih Foto atau PDF (Maks. 1 MB)</span>
          </button>
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="tw:m-0 tw:flex tw:min-h-10 tw:w-full tw:cursor-pointer tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-xl tw:border-0 tw:bg-brand tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:hover:bg-[#1d4ed8] tw:disabled:opacity-60"
        >
          <Icon :name="submitting ? 'material-symbols:progress-activity' : 'material-symbols:send-outline'" class="tw:size-4" :class="submitting ? 'tw:animate-spin' : ''" aria-hidden="true" />
          {{ submitting ? 'Mengirim...' : 'Kirim Laporan' }}
        </button>
      </form>

      <!-- Mode: Sent -->
      <div v-else key="sent" class="tw:p-5 tw:text-center">
        <span class="tw:mx-auto tw:grid tw:size-12 tw:place-items-center tw:rounded-full tw:bg-[#dcfce7] tw:text-ok">
          <Icon name="material-symbols:check-circle" class="tw:size-7" aria-hidden="true" />
        </span>
        <p class="tw:m-0 tw:mt-3 tw:font-display tw:text-base tw:font-extrabold tw:text-ink">Laporan Berhasil Dikirim!</p>
        <p class="tw:m-0 tw:mt-1 tw:font-sans tw:text-xs tw:leading-relaxed tw:text-ink-2">
          Kendala Anda sudah tercatat di panel Admin Utama dan akan segera ditindaklanjuti.
        </p>
        <div class="tw:mt-4 tw:flex tw:gap-2">
          <button type="button" class="tw:m-0 tw:flex-1 tw:cursor-pointer tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-white tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:text-ink" @click.stop="resetForm">Kirim Lagi</button>
          <button type="button" class="tw:m-0 tw:flex-1 tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-ink tw:py-2 tw:font-sans tw:text-xs tw:font-bold tw:text-white" @click.stop="open = false">Tutup</button>
        </div>
      </div>
      </Transition>
    </div>

    <button
      ref="fabBtn"
      type="button"
      :style="fabStyle"
      :aria-expanded="open"
      aria-label="Buka dukungan (bisa digeser)"
      title="Dukungan · Geser untuk memindahkan posisi"
      class="tw:fixed tw:z-[45] tw:m-0 tw:inline-flex tw:size-12 tw:touch-none tw:select-none tw:items-center tw:justify-center tw:gap-2 tw:rounded-full tw:border-0 tw:bg-brand tw:px-0 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:shadow-[0_10px_28px_rgba(15,102,234,0.38)] tw:transition-[background-color,box-shadow,transform] tw:hover:bg-[#1d4ed8] tw:focus-visible:ring-[3px] tw:focus-visible:ring-brand/40 tw:focus-visible:outline-none tw:sm:h-12 tw:sm:w-auto tw:sm:px-4"
      :class="dragging ? 'tw:cursor-grabbing tw:scale-105 tw:shadow-[0_14px_34px_rgba(15,102,234,0.5)]' : 'tw:cursor-grab'"
      @pointerdown="onFabPointerDown"
      @pointermove="onFabPointerMove"
      @pointerup="onFabPointerEnd"
      @pointercancel="onFabPointerEnd"
      @click.stop="onFabClick"
    >
      <Icon :name="open ? 'material-symbols:close' : 'material-symbols:support-agent'" class="tw:size-5 tw:shrink-0" aria-hidden="true" />
      <span class="tw:hidden tw:sm:inline">{{ open ? 'Tutup' : 'Dukungan' }}</span>
    </button>
  </div>
</template>

<style scoped>
.support-view-enter-active,
.support-view-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}
.support-view-enter-from {
  opacity: 0;
  transform: translateX(8px);
}
.support-view-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
</style>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { STRICT_ADMIN_EMAIL } from '~/utils/authRouting'

definePageMeta({ layout: 'dashboard' })

const productApi = useProductApi()
const config = useRuntimeConfig()
const authToken = useAuthCredential()

const users = ref([])
const loading = ref(true)
const search = ref('')
const roleFilter = ref('all')
const busyId = ref(null)
const notice = ref({ tone: '', text: '' })

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await productApi(`${config.public.apiBase}/admin/users`, {
      headers: { Authorization: `Bearer ${authToken.value}` }
    })
    if (res.success) {
      users.value = res.data || []
    }
  } catch (e) {
    notice.value = { tone: 'error', text: 'Gagal memuat daftar pengguna.' }
  } finally {
    loading.value = false
  }
}

const setRole = async (user, nextRole) => {
  if (busyId.value) return
  busyId.value = user.id
  notice.value = { tone: '', text: '' }
  try {
    const res = await productApi(`${config.public.apiBase}/admin/users/${user.id}/role`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authToken.value}` },
      body: { role: nextRole }
    })
    if (res.success) {
      user.role = nextRole
      notice.value = { tone: 'ok', text: res.message || `Peran ${user.name} diperbarui menjadi ${nextRole}.` }
    }
  } catch (e) {
    notice.value = { tone: 'error', text: e?.data?.message || 'Gagal mengubah peran pengguna.' }
  } finally {
    busyId.value = null
  }
}

const isStrictAdmin = (u) => String(u.email || '').trim().toLowerCase() === STRICT_ADMIN_EMAIL

const counts = computed(() => ({
  all: users.value.length,
  seller: users.value.filter((u) => u.role === 'seller').length,
  buyer: users.value.filter((u) => u.role === 'buyer').length,
  admin: users.value.filter((u) => u.role === 'admin').length
}))

const filteredUsers = computed(() => {
  const kw = search.value.trim().toLowerCase()
  return users.value.filter((u) => {
    const matchRole = roleFilter.value === 'all' || u.role === roleFilter.value
    const matchKw = !kw || [u.name, u.email, u.store?.name].some((v) => String(v || '').toLowerCase().includes(kw))
    return matchRole && matchKw
  })
})

const formatDate = (val) => {
  if (!val) return '-'
  return new Date(val).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const roleBadgeCls = (role) => {
  if (role === 'admin') return 'tw:bg-[#ede9fe] tw:text-[#6d28d9]'
  if (role === 'seller') return 'tw:bg-[#dbeafe] tw:text-[#1d4ed8]'
  return 'tw:bg-[#f1f5f9] tw:text-[#475569]'
}

onMounted(loadUsers)
</script>

<template>
  <div class="tw:mx-auto tw:max-w-[1200px] tw:space-y-5">
    <!-- Summary -->
    <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Total Pengguna</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#0f172a]">{{ counts.all }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Seller</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#2563eb]">{{ counts.seller }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Buyer</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#0f172a]">{{ counts.buyer }}</div>
      </div>
      <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-[#e5e9f0] tw:bg-white tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-[#64748b]">Super Admin (Strict)</div>
        <div class="tw:mt-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-[#7c3aed]">{{ counts.admin }}</div>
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
            placeholder="Cari nama, email, atau nama toko..."
            class="tw:min-h-10 tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-[#dce3ec] tw:bg-[#f8fafc] tw:pr-3 tw:pl-9 tw:font-sans tw:text-sm tw:text-[#0f172a] tw:outline-none tw:focus:border-[#2563eb] tw:focus:bg-white"
          >
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <button
            v-for="tab in [
              { id: 'all', label: 'Semua' },
              { id: 'seller', label: 'Seller' },
              { id: 'buyer', label: 'Buyer' },
              { id: 'admin', label: 'Admin' }
            ]"
            :key="tab.id"
            type="button"
            class="tw:m-0 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:transition-colors"
            :class="roleFilter === tab.id ? 'tw:border-[#2563eb] tw:bg-[#eff6ff] tw:text-[#2563eb]' : 'tw:border-[#e2e8f0] tw:bg-white tw:text-[#475569] tw:hover:bg-[#f8fafc]'"
            @click="roleFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Memuat daftar pengguna...</div>
      <div v-else-if="!filteredUsers.length" class="tw:px-5 tw:py-12 tw:text-center tw:font-sans tw:text-sm tw:text-[#64748b]">Tidak ada pengguna yang cocok dengan filter.</div>
      <div v-else class="tw:overflow-x-auto">
        <table class="tw:m-0 tw:w-full tw:min-w-[760px] tw:border-collapse tw:font-sans tw:text-sm">
          <thead>
            <tr class="tw:bg-[#f8fafc] tw:text-left tw:text-xs tw:font-semibold tw:text-[#64748b]">
              <th class="tw:px-5 tw:py-3">Pengguna</th>
              <th class="tw:px-4 tw:py-3">Peran</th>
              <th class="tw:px-4 tw:py-3">Toko</th>
              <th class="tw:px-4 tw:py-3">Aktivitas</th>
              <th class="tw:px-4 tw:py-3">Bergabung</th>
              <th class="tw:px-5 tw:py-3 tw:text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in filteredUsers" :key="u.id" class="tw:border-0 tw:border-t tw:border-solid tw:border-[#f1f5f9] tw:hover:bg-[#fafbfd]">
              <td class="tw:px-5 tw:py-3.5">
                <div class="tw:flex tw:items-center tw:gap-3">
                  <span class="tw:grid tw:size-9 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-[#0ea5e9] tw:font-sans tw:text-xs tw:font-bold tw:text-white">
                    {{ (u.name || '?').charAt(0).toUpperCase() }}
                  </span>
                  <div class="tw:min-w-0">
                    <div class="tw:truncate tw:font-semibold tw:text-[#0f172a]">{{ u.name }}</div>
                    <div class="tw:truncate tw:text-xs tw:text-[#64748b]">{{ u.email }}</div>
                  </div>
                </div>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <span class="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:px-2.5 tw:py-0.5 tw:text-[11px] tw:font-bold" :class="roleBadgeCls(u.role)">
                  <Icon v-if="u.role === 'admin'" name="material-symbols:verified-user" class="tw:size-3.5" aria-hidden="true" />
                  {{ u.role === 'admin' ? 'Super Admin' : u.role === 'seller' ? 'Seller' : 'Buyer' }}
                </span>
              </td>
              <td class="tw:px-4 tw:py-3.5">
                <template v-if="u.store">
                  <div class="tw:font-semibold tw:text-[#0f172a]">{{ u.store.name }}</div>
                  <div class="tw:font-mono tw:text-[11px] tw:text-[#64748b]">{{ u.store.status }}</div>
                </template>
                <span v-else class="tw:text-xs tw:text-[#94a3b8]">—</span>
              </td>
              <td class="tw:px-4 tw:py-3.5 tw:text-xs tw:text-[#475569]">
                <div>{{ u.products_count || 0 }} produk</div>
                <div>{{ u.orders_count || 0 }} pesanan</div>
              </td>
              <td class="tw:px-4 tw:py-3.5 tw:text-xs tw:text-[#64748b]">{{ formatDate(u.created_at) }}</td>
              <td class="tw:px-5 tw:py-3.5 tw:text-right">
                <span v-if="isStrictAdmin(u)" class="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-lg tw:bg-[#f5f3ff] tw:px-2.5 tw:py-1 tw:font-mono tw:text-[11px] tw:font-semibold tw:text-[#6d28d9]">
                  <Icon name="material-symbols:lock-outline" class="tw:size-3.5" aria-hidden="true" />
                  Terkunci
                </span>
                <button
                  v-else-if="u.role === 'buyer'"
                  type="button"
                  :disabled="busyId === u.id"
                  class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-[#bfdbfe] tw:bg-[#eff6ff] tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#1d4ed8] tw:transition-colors tw:hover:bg-[#dbeafe] tw:disabled:opacity-50"
                  @click="setRole(u, 'seller')"
                >
                  <Icon name="material-symbols:storefront-outline" class="tw:size-4" aria-hidden="true" />
                  Jadikan Seller
                </button>
                <button
                  v-else
                  type="button"
                  :disabled="busyId === u.id"
                  class="tw:m-0 tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-[#e2e8f0] tw:bg-white tw:px-3 tw:py-1.5 tw:font-sans tw:text-xs tw:font-bold tw:text-[#475569] tw:transition-colors tw:hover:bg-[#f8fafc] tw:disabled:opacity-50"
                  @click="setRole(u, 'buyer')"
                >
                  <Icon name="material-symbols:person-outline" class="tw:size-4" aria-hidden="true" />
                  Ubah ke Buyer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

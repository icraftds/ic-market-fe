<script setup>
const productApi = useProductApi()
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({ layout: 'storefront', middleware: 'require-login' })

const router = useRouter()
const { session, syncSession, fetchWallet, walletBalance, walletStatus } = useDemoAuth()

const form = ref({
  name: '',
  email: '',
  phone: '',
  role: '',
  coins: 0
})

const successMsg = ref('')

onMounted(async () => {
  await syncSession()
  if (session.value) {
    fetchWallet()
  }
  if (!session.value) {
    router.push('/login')
    return
  }
  
  form.value = {
    name: session.value.name || '',
    email: session.value.email || '',
    phone: session.value.phone || '',
    role: session.value.role || '',
    coins: session.value.coins || 0
  }
})

const isSubmitting = ref(false)

const saveProfile = async () => {
  if (!session.value) return
  
  isSubmitting.value = true
  const config = useRuntimeConfig()
  const token = useAuthCredential()
  
  try {
    const response = await productApi(`${config.public.apiBase}/user`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: {
        name: form.value.name
      }
    })
    
    if (response.success) {
      await syncSession()
      
      if (import.meta.client) {
        window.dispatchEvent(new CustomEvent('icmarket-auth-updated'))
      }
      
      successMsg.value = 'Profil berhasil diperbarui!'
      setTimeout(() => { successMsg.value = '' }, 3000)
    }
  } catch (error) {
    console.error('Failed to update profile:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="profile-page">
    <section class="page-heading">
      <div>
        <h2 class="eyebrow">PENGATURAN</h2>
        <h1>Profil Saya</h1>
        <p>Kelola informasi akun Anda di IC Market.</p>
      </div>
    </section>

    <section class="profile-content">
      <div class="profile-card">
        <div class="avatar-section">
          <div class="avatar-large">{{ form.name ? form.name.charAt(0).toUpperCase() : 'U' }}</div>
          <div class="avatar-info">
            <h3>{{ form.name || 'Pengguna' }}</h3>
            <span class="role-badge">{{ form.role || 'User' }}</span>
          </div>
        </div>

        <form @submit.prevent="saveProfile" class="profile-form">
          <div class="form-group">
            <label>Nama Lengkap</label>
            <input v-model="form.name" type="text" placeholder="Masukkan nama Anda" required />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input v-model="form.email" type="email" disabled title="Email tidak dapat diubah" />
            <span class="help-text">Email tidak dapat diubah.</span>
          </div>

          <div class="form-group">
            <label>Nomor Telepon</label>
            <input v-model="form.phone" type="tel" disabled title="Nomor telepon tidak dapat diubah" placeholder="Belum diatur" />
            <span class="help-text">Nomor telepon tidak dapat diubah.</span>
          </div>

          <div class="form-group">
            <label>Saldo iCoin-Z</label>
            <div class="coin-display">
              <img src="/icoinz.svg" alt="iCoinz" class="icoinz-icon" style="height:16px;vertical-align:middle;margin-right:4px;" /> {{ walletBalance === null ? '—' : Number(walletBalance).toLocaleString('id-ID') }} iCoin-Z
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="primary-button" :disabled="isSubmitting">
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
            <span v-if="successMsg" class="success-text"><i class="fa-solid fa-check"></i> {{ successMsg }}</span>
          </div>
        </form>
      </div>
    </section>
  </div>
</template>

<style scoped>
.profile-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 48px 24px 80px;
  color: var(--text);
}
.page-heading {
  margin-bottom: 24px;
}
.eyebrow {
  margin: 0;
  color: var(--accent-2);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .14em;
}
h1 {
  margin: 7px 0;
  font-size: clamp(2rem, 4vw, 3.2rem);
}
.page-heading p {
  margin: 0;
  color: var(--muted);
}

.profile-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 32px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--border);
}

.avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-size: 32px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-info h3 {
  margin: 0 0 6px 0;
  font-size: 24px;
}

.role-badge {
  display: inline-block;
  padding: 4px 10px;
  background: var(--subtle);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  border-radius: 6px;
  text-transform: capitalize;
}

.profile-form {
  display: grid;
  gap: 24px;
  max-width: 500px;
}

.form-group {
  display: grid;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.form-group input {
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
}

.form-group input:focus {
  outline: none;
  border-color: var(--accent-2);
  box-shadow: 0 0 0 3px rgba(20, 114, 255, .1);
}

.form-group input:disabled {
  background: var(--subtle);
  color: var(--muted);
  cursor: not-allowed;
}

.help-text {
  font-size: 12px;
  color: var(--muted);
}

.coin-display {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  color: #166534;
  font-weight: 700;
  font-size: 16px;
}

.form-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 12px;
}

.primary-button {
  padding: 12px 24px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}

.primary-button:hover {
  opacity: 0.9;
}

.success-text {
  color: #166534;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

@media(max-width: 600px) {
  .profile-card { padding: 24px; }
  .form-actions { flex-direction: column; align-items: flex-start; }
}
</style>

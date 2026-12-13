<script setup>
definePageMeta({ layout: 'storefront' })
useSeoMeta({
  title: 'Panduan Pembelian & Panduan Seller | IC Market',
  description: 'Panduan langkah demi langkah membeli aset digital dengan iCoin-Z serta panduan membuka toko dan berjualan sebagai seller di IC Market.'
})

const buyerSteps = [
  {
    num: '01',
    icon: 'material-symbols:search',
    title: 'Temukan Produk',
    desc: 'Jelajahi katalog template web, UI kit, source code, atau aset digital lain lewat pencarian maupun filter kategori.'
  },
  {
    num: '02',
    icon: 'material-symbols:add-shopping-cart',
    title: 'Tambahkan ke Keranjang',
    desc: 'Periksa preview, spesifikasi, dan add-on yang tersedia, lalu tambahkan produk pilihan ke keranjang belanja.'
  },
  {
    num: '03',
    icon: 'material-symbols:account-balance-wallet-outline',
    title: 'Bayar dengan iCoin-Z',
    desc: 'Pastikan saldo iCoin-Z mencukupi (top up instan via DOKU), pasang kode voucher bila ada, lalu konfirmasi checkout.'
  },
  {
    num: '04',
    icon: 'material-symbols:cloud-download-outline',
    title: 'Unduh Instan',
    desc: 'Begitu pembayaran berhasil, file produk langsung terbuka dan siap diunduh kapan saja dari halaman Pesanan Saya.'
  }
]

const sellerSteps = [
  {
    num: '01',
    icon: 'material-symbols:storefront-outline',
    title: 'Ajukan Buka Toko',
    desc: 'Masuk dengan akun iCraft lalu lengkapi profil toko, rekening pencairan, dan verifikasi identitas di halaman Buka Toko.'
  },
  {
    num: '02',
    icon: 'material-symbols:fact-check-outline',
    title: 'Verifikasi Admin',
    desc: 'Tim IC Market meninjau pengajuan toko kamu. Setelah disetujui, akses penuh Seller Center langsung aktif.'
  },
  {
    num: '03',
    icon: 'material-symbols:upload-file-outline',
    title: 'Unggah Produk Digital',
    desc: 'Lengkapi judul, deskripsi, galeri gambar/GIF, file ZIP produk, serta opsi add-on dan live preview agar lebih menarik.'
  },
  {
    num: '04',
    icon: 'material-symbols:payments-outline',
    title: 'Terima Pesanan & Cairkan Dana',
    desc: 'Pantau penjualan dari Seller Center dan ajukan penarikan saldo (payout) langsung ke rekening bank terdaftar.'
  }
]
</script>

<template>
  <div class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-10 tw:pb-20 tw:lg:px-6">
    <!-- Hero -->
    <section class="tw:mx-auto tw:max-w-[740px] tw:text-center">
      <span class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-solid tw:border-[#cfe1ff] tw:bg-[#eaf2ff] tw:px-3.5 tw:py-1 tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.06em] tw:text-brand tw:uppercase">
        <Icon name="material-symbols:menu-book-outline" class="tw:size-3.5" aria-hidden="true" />
        Panduan IC Market
      </span>
      <h1 class="tw:mt-4 tw:mb-0 tw:font-display tw:text-[length:clamp(30px,4.2vw,44px)] tw:leading-[1.1] tw:font-extrabold tw:tracking-[-0.03em] tw:text-ink">
        Panduan Pembeli &amp; Seller
      </h1>
      <p class="tw:mx-auto tw:mt-3 tw:mb-0 tw:max-w-[560px] tw:font-sans tw:text-[15.5px] tw:leading-[1.6] tw:text-ink-2">
        Langkah ringkas untuk mulai berbelanja aset digital maupun membuka toko kreator di ekosistem IC Market.
      </p>

      <div class="tw:mt-6 tw:flex tw:flex-wrap tw:justify-center tw:gap-2.5">
        <a href="#pembelian" class="tw:inline-flex tw:min-h-10 tw:items-center tw:gap-1.5 tw:rounded-xl tw:bg-ink tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:no-underline tw:hover:bg-ink-2">
          Panduan Pembelian
        </a>
        <a href="#seller" class="tw:inline-flex tw:min-h-10 tw:items-center tw:gap-1.5 tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-ink tw:no-underline tw:hover:border-brand tw:hover:text-brand">
          Panduan Seller
        </a>
      </div>
    </section>

    <!-- Panduan Pembelian -->
    <section id="pembelian" class="tw:mt-12 tw:scroll-mt-28">
      <div class="tw:mb-5 tw:flex tw:flex-wrap tw:items-end tw:justify-between tw:gap-3">
        <div>
          <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-brand tw:uppercase">Untuk Pembeli</span>
          <h2 class="tw:mt-1 tw:mb-0 tw:font-display tw:text-2xl tw:font-extrabold tw:text-ink">Panduan Pembelian</h2>
        </div>
        <NuxtLink to="/" class="tw:inline-flex tw:items-center tw:gap-1.5 tw:font-sans tw:text-sm tw:font-bold tw:text-brand tw:no-underline tw:hover:underline">
          Mulai Belanja <Icon name="material-symbols:arrow-forward" class="tw:size-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
        <article
          v-for="s in buyerSteps"
          :key="s.num"
          class="ui-lift tw:flex tw:flex-col tw:gap-3 tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6 tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
        >
          <div class="tw:flex tw:items-center tw:justify-between">
            <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-[#eff6ff] tw:text-brand">
              <Icon :name="s.icon" class="tw:size-6" aria-hidden="true" />
            </span>
            <span class="tw:font-mono tw:text-xs tw:font-bold tw:text-muted">{{ s.num }}</span>
          </div>
          <h3 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">{{ s.title }}</h3>
          <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">{{ s.desc }}</p>
        </article>
      </div>
    </section>

    <!-- Panduan Seller -->
    <section id="seller" class="tw:mt-14 tw:scroll-mt-28">
      <div class="tw:mb-5 tw:flex tw:flex-wrap tw:items-end tw:justify-between tw:gap-3">
        <div>
          <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-ok tw:uppercase">Untuk Kreator</span>
          <h2 class="tw:mt-1 tw:mb-0 tw:font-display tw:text-2xl tw:font-extrabold tw:text-ink">Panduan Seller</h2>
        </div>
        <NuxtLink to="/seller/register" class="tw:inline-flex tw:items-center tw:gap-1.5 tw:font-sans tw:text-sm tw:font-bold tw:text-brand tw:no-underline tw:hover:underline">
          Ajukan Buka Toko <Icon name="material-symbols:arrow-forward" class="tw:size-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="tw:grid tw:gap-4 tw:sm:grid-cols-2 tw:lg:grid-cols-4">
        <article
          v-for="s in sellerSteps"
          :key="s.num"
          class="ui-lift tw:flex tw:flex-col tw:gap-3 tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6 tw:shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
        >
          <div class="tw:flex tw:items-center tw:justify-between">
            <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-[#ecfdf5] tw:text-ok">
              <Icon :name="s.icon" class="tw:size-6" aria-hidden="true" />
            </span>
            <span class="tw:font-mono tw:text-xs tw:font-bold tw:text-muted">{{ s.num }}</span>
          </div>
          <h3 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">{{ s.title }}</h3>
          <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">{{ s.desc }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

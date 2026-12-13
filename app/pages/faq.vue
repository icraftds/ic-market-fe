<script setup>
import { ref } from 'vue'

definePageMeta({ layout: 'storefront' })
useSeoMeta({
  title: 'FAQ – Pertanyaan Umum Pembeli & Seller | IC Market',
  description: 'Jawaban atas pertanyaan umum tentang pembelian, pembayaran iCoin-Z, lisensi, dan penjualan di IC Market.'
})

const activeFaq = ref(0)

const faqs = [
  {
    q: 'Apa itu IC Market?',
    a: 'IC Market adalah platform marketplace aset digital untuk membeli dan menjual template website, UI kit, source code, grafis, dan audio berkualitas tinggi bagi developer dan desainer di Indonesia.'
  },
  {
    q: 'Bagaimana cara membeli produk?',
    a: 'Pilih produk yang diinginkan, tambahkan ke keranjang, lalu lanjutkan ke halaman checkout. Setelah pembayaran terverifikasi, file produk langsung tersedia dan bisa diunduh dari halaman Pesanan Saya.'
  },
  {
    q: 'Metode pembayaran apa saja yang tersedia?',
    a: 'Transaksi pembelian menggunakan saldo iCoin-Z. Kamu bisa top up saldo iCoin-Z secara instan melalui DOKU Payment Gateway (QRIS, Virtual Account, E-Wallet, dan Kartu).'
  },
  {
    q: 'Apakah saya mendapatkan pembaruan (update) produk?',
    a: 'Ya. Setiap pembelian mencakup pembaruan gratis apabila kreator mengunggah versi terbaru dari aset digital tersebut.'
  },
  {
    q: 'Apakah ada dukungan teknis setelah pembelian?',
    a: 'Setiap produk berhak mendapatkan dukungan teknis dasar langsung dari penjual (kreator) selama 30 hari pasca-pembelian terkait instalasi dan perbaikan bug fatal.'
  },
  {
    q: 'Bagaimana cara mulai berjualan di IC Market?',
    a: 'Klik menu Buka Toko, lengkapi formulir onboarding seller, lalu tunggu verifikasi admin. Setelah toko disetujui, kamu dapat langsung mengunggah dan menerbitkan produk digitalmu.'
  }
]

const faqItems = faqs.map((faq, id) => ({ id, title: faq.q, content: faq.a }))
</script>

<template>
  <div class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-10 tw:pb-20 tw:lg:px-6">
    <!-- Header -->
    <section class="tw:mx-auto tw:max-w-[720px] tw:text-center">
      <span class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-solid tw:border-[#cfe1ff] tw:bg-[#eaf2ff] tw:px-3.5 tw:py-1 tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.06em] tw:text-brand tw:uppercase">
        <Icon name="material-symbols:help-outline" class="tw:size-3.5" aria-hidden="true" />
        Pusat Bantuan
      </span>
      <h1 class="tw:mt-4 tw:mb-0 tw:font-display tw:text-[length:clamp(30px,4.2vw,44px)] tw:leading-[1.1] tw:font-extrabold tw:tracking-[-0.03em] tw:text-ink">
        Pertanyaan yang Sering Ditanyakan
      </h1>
      <p class="tw:mx-auto tw:mt-3 tw:mb-0 tw:max-w-[540px] tw:font-sans tw:text-[15.5px] tw:leading-[1.6] tw:text-ink-2">
        Temukan jawaban cepat seputar pembelian aset digital, top up iCoin-Z, lisensi, hingga cara berjualan di IC Market.
      </p>
    </section>

    <!-- Accordion -->
    <section class="tw:mx-auto tw:mt-10 tw:max-w-[820px]">
      <div class="tw:rounded-[22px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-4 tw:shadow-[0_4px_20px_rgba(15,23,42,0.04)] tw:md:p-6">
        <UiAccordion v-model="activeFaq" :items="faqItems" />
      </div>
    </section>

    <!-- Contact CTA -->
    <section class="tw:mx-auto tw:mt-8 tw:flex tw:max-w-[820px] tw:flex-wrap tw:items-center tw:justify-between tw:gap-4 tw:rounded-[20px] tw:border tw:border-solid tw:border-[#dbeafe] tw:bg-[#f5f9ff] tw:p-6">
      <div>
        <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">Masih ada pertanyaan lain?</h2>
        <p class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:text-ink-2">Lihat panduan lengkap atau hubungi tim dukungan IC Market.</p>
      </div>
      <div class="tw:flex tw:flex-wrap tw:gap-2.5">
        <NuxtLink to="/panduan" class="tw:inline-flex tw:min-h-10 tw:items-center tw:gap-1.5 tw:rounded-xl tw:border tw:border-solid tw:border-line tw:bg-surface tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-ink tw:no-underline tw:hover:border-brand tw:hover:text-brand">
          Lihat Panduan
        </NuxtLink>
        <NuxtLink to="/kebijakan#hubungi" class="tw:inline-flex tw:min-h-10 tw:items-center tw:gap-1.5 tw:rounded-xl tw:bg-brand tw:px-4 tw:font-sans tw:text-xs tw:font-bold tw:text-white tw:no-underline tw:hover:bg-[#1d4ed8]">
          Hubungi Kami
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

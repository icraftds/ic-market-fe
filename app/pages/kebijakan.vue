<script setup>
definePageMeta({ layout: 'storefront' })
useSeoMeta({
  title: 'Kebijakan Layanan & Hubungi Kami | IC Market',
  description: 'Syarat, ketentuan, lisensi penggunaan, kebijakan pengembalian dana, dan kontak resmi dukungan IC Market.'
})
</script>

<template>
  <div class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-10 tw:pb-20 tw:lg:px-6">
    <!-- Header -->
    <section class="tw:mx-auto tw:max-w-[740px] tw:text-center">
      <span class="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-solid tw:border-[#cfe1ff] tw:bg-[#eaf2ff] tw:px-3.5 tw:py-1 tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.06em] tw:text-brand tw:uppercase">
        <Icon name="material-symbols:gavel" class="tw:size-3.5" aria-hidden="true" />
        Ketentuan &amp; Kontak
      </span>
      <h1 class="tw:mt-4 tw:mb-0 tw:font-display tw:text-[length:clamp(30px,4.2vw,44px)] tw:leading-[1.1] tw:font-extrabold tw:tracking-[-0.03em] tw:text-ink">
        Kebijakan Layanan
      </h1>
      <p class="tw:mx-auto tw:mt-3 tw:mb-0 tw:max-w-[580px] tw:font-sans tw:text-[15.5px] tw:leading-[1.6] tw:text-ink-2">
        Transparansi adalah prioritas kami. Pelajari syarat penggunaan, lisensi aset digital, kebijakan refund, serta cara menghubungi tim IC Market.
      </p>
    </section>

    <!-- Policy Card -->
    <div class="tw:mx-auto tw:mt-10 tw:max-w-[880px] tw:space-y-6">
      <article class="tw:rounded-[24px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6 tw:shadow-[0_4px_20px_rgba(15,23,42,0.04)] tw:md:p-9">
        <!-- 1 -->
        <section>
          <div class="tw:flex tw:items-center tw:gap-3.5">
            <span class="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[#eff6ff] tw:text-brand">
              <Icon name="material-symbols:description-outline" class="tw:size-6" aria-hidden="true" />
            </span>
            <h2 class="tw:m-0 tw:font-display tw:text-xl tw:font-extrabold tw:text-ink">1. Lisensi Penggunaan</h2>
          </div>
          <div class="tw:mt-4 tw:space-y-3 tw:font-sans tw:text-[14.5px] tw:leading-[1.7] tw:text-ink-2">
            <p class="tw:m-0">
              Semua produk digital yang diunduh melalui IC Market dilengkapi lisensi pengguna tunggal (<em>Single User License</em>) kecuali dinyatakan lain secara eksplisit pada deskripsi produk.
            </p>
            <ul class="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
              <li class="tw:flex tw:items-start tw:gap-2.5">
                <Icon name="material-symbols:check-circle" class="tw:mt-1 tw:size-4 tw:shrink-0 tw:text-ok" aria-hidden="true" />
                <span>Diperbolehkan menggunakan aset untuk proyek pribadi maupun klien komersial.</span>
              </li>
              <li class="tw:flex tw:items-start tw:gap-2.5">
                <Icon name="material-symbols:cancel" class="tw:mt-1 tw:size-4 tw:shrink-0 tw:text-bad" aria-hidden="true" />
                <span><strong class="tw:text-ink">Tidak diperkenankan</strong> menjual kembali, mendistribusikan ulang, atau menyewakan aset mentah (source code, UI kit) kepada pihak ketiga.</span>
              </li>
              <li class="tw:flex tw:items-start tw:gap-2.5">
                <Icon name="material-symbols:check-circle" class="tw:mt-1 tw:size-4 tw:shrink-0 tw:text-ok" aria-hidden="true" />
                <span>Produk yang telah dimodifikasi secara substansial menjadi produk akhir yang utuh sah untuk digunakan pada proyek produksi.</span>
              </li>
            </ul>
          </div>
        </section>

        <hr class="tw:my-7 tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea]">

        <!-- 2 -->
        <section>
          <div class="tw:flex tw:items-center tw:gap-3.5">
            <span class="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[#fffbeb] tw:text-[#d97706]">
              <Icon name="material-symbols:currency-exchange" class="tw:size-6" aria-hidden="true" />
            </span>
            <h2 class="tw:m-0 tw:font-display tw:text-xl tw:font-extrabold tw:text-ink">2. Kebijakan Pengembalian Dana (Refund)</h2>
          </div>
          <div class="tw:mt-4 tw:space-y-3 tw:font-sans tw:text-[14.5px] tw:leading-[1.7] tw:text-ink-2">
            <p class="tw:m-0">
              Mengingat sifat produk digital yang dapat langsung disalin setelah diunduh, IC Market <strong class="tw:text-ink">tidak menyediakan layanan pengembalian dana (Refund)</strong> setelah transaksi berhasil dan berkas tersedia untuk diunduh.
            </p>
            <div class="tw:flex tw:items-start tw:gap-3 tw:rounded-xl tw:border tw:border-solid tw:border-[#fde68a] tw:bg-[#fffbeb] tw:p-4 tw:text-[#92400e]">
              <Icon name="material-symbols:warning-amber-rounded" class="tw:mt-0.5 tw:size-5 tw:shrink-0" aria-hidden="true" />
              <span class="tw:text-sm tw:leading-relaxed">Harap periksa spesifikasi produk, live preview, dan ulasan pembeli dengan saksama sebelum menyelesaikan pembayaran.</span>
            </div>
          </div>
        </section>

        <hr class="tw:my-7 tw:border-0 tw:border-t tw:border-solid tw:border-[#efefea]">

        <!-- 3 -->
        <section>
          <div class="tw:flex tw:items-center tw:gap-3.5">
            <span class="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[#ecfdf5] tw:text-ok">
              <Icon name="material-symbols:support-agent" class="tw:size-6" aria-hidden="true" />
            </span>
            <h2 class="tw:m-0 tw:font-display tw:text-xl tw:font-extrabold tw:text-ink">3. Dukungan Teknis Produk</h2>
          </div>
          <div class="tw:mt-4 tw:space-y-2.5 tw:font-sans tw:text-[14.5px] tw:leading-[1.7] tw:text-ink-2">
            <p class="tw:m-0">Dukungan teknis untuk setiap produk diberikan langsung oleh Penjual (Kreator) yang bersangkutan:</p>
            <ul class="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
              <li class="tw:flex tw:items-start tw:gap-2.5">
                <Icon name="material-symbols:check-circle" class="tw:mt-1 tw:size-4 tw:shrink-0 tw:text-brand" aria-hidden="true" />
                <span>Pembeli berhak atas dukungan teknis dasar terkait instalasi dan bug fatal selama 30 hari pasca-pembelian.</span>
              </li>
              <li class="tw:flex tw:items-start tw:gap-2.5">
                <Icon name="material-symbols:check-circle" class="tw:mt-1 tw:size-4 tw:shrink-0 tw:text-brand" aria-hidden="true" />
                <span>Kustomisasi fitur lanjutan di luar spesifikasi awal produk dapat didiskusikan secara terpisah bersama kreator.</span>
              </li>
            </ul>
          </div>
        </section>
      </article>

      <!-- Hubungi Kami -->
      <section id="hubungi" class="tw:scroll-mt-28 tw:rounded-[24px] tw:border tw:border-solid tw:border-[#dbeafe] tw:bg-[#f5f9ff] tw:p-6 tw:md:p-8">
        <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-5">
          <div>
            <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-brand tw:uppercase">Hubungi Kami</span>
            <h2 class="tw:mt-1 tw:mb-1 tw:font-display tw:text-2xl tw:font-extrabold tw:text-ink">Butuh Bantuan Tim IC Market?</h2>
            <p class="tw:m-0 tw:max-w-[520px] tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">
              Jika mengalami kendala transaksi, top up iCoin-Z, verifikasi toko, atau laporan produk, hubungi kami langsung lewat email resmi.
            </p>
          </div>
          <a
            href="mailto:icraft.digitals@gmail.com"
            class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:bg-brand tw:px-5 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:no-underline tw:shadow-[0_8px_20px_rgba(15,102,234,0.25)] tw:hover:bg-[#1d4ed8]"
          >
            <Icon name="material-symbols:mail-outline" class="tw:size-5" aria-hidden="true" />
            icraft.digitals@gmail.com
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

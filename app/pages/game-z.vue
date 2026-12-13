<script setup>
definePageMeta({ layout: 'storefront' })

const config = useRuntimeConfig()
const siteUrl = String(config.public.siteUrl || '').replace(/\/$/, '')

const gamezUrl = computed(() =>
  config.public.ssoEnabled
    ? 'https://gamez.icraftds.id/auth/start?return_to=%2F'
    : 'https://gamez.icraftds.id'
)

useSeoMeta({
  title: 'Game-Z – Portal Game Ekosistem iCraft | IC Market',
  description: 'Kunjungi Game-Z di gamez.icraftds.id — portal game interaktif bagian dari ekosistem iCraft yang terhubung dengan satu akun SSO dan iCoinZ.',
  ogTitle: 'Game-Z – Portal Game Ekosistem iCraft',
  ogDescription: 'Mainkan berbagai game seru langsung di browser melalui gamez.icraftds.id dengan akun iCraft kamu.',
  ogType: 'website',
  ogUrl: siteUrl + '/game-z',
  ogImage: siteUrl + '/og-default.png'
})

const highlights = [
  {
    icon: 'material-symbols:passkey-outline',
    title: 'Satu Akun iCraft (SSO)',
    desc: 'Masuk langsung ke gamez.icraftds.id menggunakan akun IC Market kamu tanpa perlu membuat akun baru.'
  },
  {
    icon: 'material-symbols:devices-outline',
    title: 'Langsung Main di Browser',
    desc: 'Tanpa unduh atau instalasi. Cukup buka portal Game-Z dari desktop maupun ponsel dan langsung main.'
  },
  {
    icon: 'material-symbols:workspace-premium-outline',
    title: 'Terintegrasi Ekosistem iCraft',
    desc: 'Terhubung dengan ekosistem iCraft dan iCoinZ untuk pengalaman bermain, leaderboard, dan event komunitas.'
  }
]

const features = [
  'Koleksi mini-game dan game interaktif yang terus diperbarui',
  'Sistem skor dan papan peringkat untuk bersaing bersama pengguna iCraft lain',
  'Akses instan melalui SSO iCraft — sekali login untuk semua layanan',
  'Tampilan ringan, responsif, dan nyaman dimainkan kapan saja'
]
</script>

<template>
  <div class="tw:mx-auto tw:max-w-shop tw:px-4 tw:pt-8 tw:pb-20 tw:lg:px-6">
    <!-- Hero -->
    <section class="tw:relative tw:overflow-hidden tw:rounded-[28px] tw:bg-gradient-to-br tw:from-[#0b1220] tw:via-[#111d38] tw:to-[#172554] tw:px-6 tw:py-12 tw:text-white tw:shadow-[0_20px_50px_rgba(15,23,42,0.18)] tw:md:px-12 tw:md:py-16">
      <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:-top-24 tw:-right-20 tw:size-80 tw:rounded-full tw:bg-[#2563eb]/30 tw:blur-3xl" />
      <div aria-hidden="true" class="tw:pointer-events-none tw:absolute tw:-bottom-28 tw:-left-16 tw:size-72 tw:rounded-full tw:bg-[#7c3aed]/25 tw:blur-3xl" />

      <div class="tw:relative tw:grid tw:items-center tw:gap-10 tw:lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <span class="tw:inline-flex tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-white/15 tw:bg-white/10 tw:px-3.5 tw:py-1.5 tw:font-mono tw:text-[11px] tw:font-semibold tw:tracking-[0.04em] tw:text-[#bfdbfe]">
            <span class="tw:size-2 tw:rounded-full tw:bg-[#22c55e]" />
            ONLINE · gamez.icraftds.id
          </span>

          <h1 class="tw:mt-5 tw:mb-0 tw:font-display tw:text-[length:clamp(32px,4.5vw,52px)] tw:leading-[1.08] tw:font-extrabold tw:tracking-[-0.03em] tw:text-white">
            Portal Game Resmi Ekosistem <span class="tw:bg-gradient-to-r tw:from-[#60a5fa] tw:to-[#a78bfa] tw:bg-clip-text tw:text-transparent">Game-Z</span>
          </h1>

          <p class="tw:mt-4 tw:mb-0 tw:max-w-[560px] tw:font-sans tw:text-[15.5px] tw:leading-[1.65] tw:text-[#cbd5e1]">
            Game-Z adalah portal hiburan dan game interaktif dari iCraft. Mainkan berbagai game langsung dari browser, kumpulkan skor terbaik, dan terhubung otomatis dengan akun iCraft kamu di <strong class="tw:text-white">gamez.icraftds.id</strong>.
          </p>

          <div class="tw:mt-7 tw:flex tw:flex-wrap tw:items-center tw:gap-3">
            <a
              :href="gamezUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:bg-brand tw:px-6 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:no-underline tw:shadow-[0_10px_24px_rgba(15,102,234,0.38)] tw:transition-colors tw:hover:bg-[#1d4ed8] tw:focus-visible:ring-[3px] tw:focus-visible:ring-white/40 tw:focus-visible:outline-none"
            >
              <Icon name="material-symbols:sports-esports" class="tw:size-5 tw:shrink-0" aria-hidden="true" />
              Buka gamez.icraftds.id
              <Icon name="material-symbols:open-in-new" class="tw:size-[17px] tw:shrink-0" aria-hidden="true" />
            </a>

            <NuxtLink
              to="/"
              class="tw:inline-flex tw:min-h-12 tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-white/20 tw:bg-white/5 tw:px-5 tw:font-sans tw:text-sm tw:font-semibold tw:text-white tw:no-underline tw:transition-colors tw:hover:bg-white/10"
            >
              Jelajahi IC Market
            </NuxtLink>
          </div>
        </div>

        <!-- Portal Preview Card -->
        <div class="tw:rounded-2xl tw:border tw:border-solid tw:border-white/15 tw:bg-white/[0.06] tw:p-6 tw:backdrop-blur-md">
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-0 tw:border-b tw:border-solid tw:border-white/10 tw:pb-4">
            <div class="tw:flex tw:items-center tw:gap-3">
              <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-gradient-to-br tw:from-[#3b82f6] tw:to-[#7c3aed] tw:text-white">
                <Icon name="material-symbols:sports-esports-outline" class="tw:size-6" aria-hidden="true" />
              </span>
              <div>
                <div class="tw:font-display tw:text-lg tw:font-extrabold tw:text-white">Game-Z Portal</div>
                <div class="tw:font-mono tw:text-xs tw:text-[#93c5fd]">https://gamez.icraftds.id</div>
              </div>
            </div>
            <span class="tw:rounded-full tw:bg-[#22c55e]/20 tw:px-2.5 tw:py-1 tw:font-mono tw:text-[10.5px] tw:font-bold tw:text-[#86efac]">AKTIF</span>
          </div>

          <dl class="tw:m-0 tw:mt-5 tw:grid tw:grid-cols-2 tw:gap-3">
            <div class="tw:rounded-xl tw:bg-white/[0.05] tw:p-3.5">
              <dt class="tw:font-mono tw:text-[10.5px] tw:tracking-[0.05em] tw:text-[#94a3b8] tw:uppercase">Akses</dt>
              <dd class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:font-bold tw:text-white">SSO iCraft</dd>
            </div>
            <div class="tw:rounded-xl tw:bg-white/[0.05] tw:p-3.5">
              <dt class="tw:font-mono tw:text-[10.5px] tw:tracking-[0.05em] tw:text-[#94a3b8] tw:uppercase">Platform</dt>
              <dd class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:font-bold tw:text-white">Web &amp; Mobile</dd>
            </div>
            <div class="tw:rounded-xl tw:bg-white/[0.05] tw:p-3.5">
              <dt class="tw:font-mono tw:text-[10.5px] tw:tracking-[0.05em] tw:text-[#94a3b8] tw:uppercase">Instalasi</dt>
              <dd class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:font-bold tw:text-white">Tanpa Unduh</dd>
            </div>
            <div class="tw:rounded-xl tw:bg-white/[0.05] tw:p-3.5">
              <dt class="tw:font-mono tw:text-[10.5px] tw:tracking-[0.05em] tw:text-[#94a3b8] tw:uppercase">Ekosistem</dt>
              <dd class="tw:m-0 tw:mt-1 tw:font-sans tw:text-sm tw:font-bold tw:text-white">iCraft · iCoinZ</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- Highlights -->
    <section aria-label="Keunggulan Game-Z" class="tw:mt-10 tw:grid tw:gap-5 tw:md:grid-cols-3">
      <article
        v-for="item in highlights"
        :key="item.title"
        class="ui-lift tw:flex tw:flex-col tw:gap-3 tw:rounded-[20px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-6"
      >
        <span class="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-[#eef4ff] tw:text-brand">
          <Icon :name="item.icon" class="tw:size-6" aria-hidden="true" />
        </span>
        <h2 class="tw:m-0 tw:font-display tw:text-lg tw:font-extrabold tw:text-ink">{{ item.title }}</h2>
        <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">{{ item.desc }}</p>
      </article>
    </section>

    <!-- Detail & CTA -->
    <section class="tw:mt-10 tw:grid tw:items-center tw:gap-6 tw:rounded-[24px] tw:border tw:border-solid tw:border-line tw:bg-surface tw:p-7 tw:md:grid-cols-[1.3fr_0.7fr] tw:md:p-9">
      <div>
        <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:tracking-[0.08em] tw:text-brand tw:uppercase">Tentang Game-Z</span>
        <h2 class="tw:mt-2 tw:mb-0 tw:font-display tw:text-2xl tw:font-extrabold tw:tracking-[-0.02em] tw:text-ink">Apa yang bisa kamu lakukan di Game-Z?</h2>
        <ul class="tw:m-0 tw:mt-4 tw:flex tw:list-none tw:flex-col tw:gap-2.5 tw:p-0">
          <li v-for="feat in features" :key="feat" class="tw:flex tw:items-start tw:gap-2.5 tw:font-sans tw:text-sm tw:leading-[1.55] tw:text-[#33332f]">
            <Icon name="material-symbols:check-circle" class="tw:mt-0.5 tw:size-[18px] tw:shrink-0 tw:text-ok" aria-hidden="true" />
            <span>{{ feat }}</span>
          </li>
        </ul>
      </div>

      <div class="tw:flex tw:flex-col tw:items-start tw:gap-3 tw:rounded-2xl tw:border tw:border-solid tw:border-[#dbeafe] tw:bg-[#f5f9ff] tw:p-6">
        <span class="tw:font-mono tw:text-[11px] tw:font-bold tw:text-brand">SIAP BERMAIN?</span>
        <p class="tw:m-0 tw:font-sans tw:text-sm tw:leading-[1.6] tw:text-ink-2">
          Kunjungi portal resmi Game-Z sekarang dan nikmati akses langsung memakai akun iCraft kamu.
        </p>
        <a
          :href="gamezUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="tw:mt-1 tw:inline-flex tw:min-h-11 tw:w-full tw:items-center tw:justify-center tw:gap-2 tw:rounded-xl tw:bg-ink tw:px-5 tw:font-sans tw:text-sm tw:font-bold tw:text-white tw:no-underline tw:transition-colors tw:hover:bg-ink-2"
        >
          Masuk ke Game-Z
          <Icon name="material-symbols:arrow-outward" class="tw:size-[18px]" aria-hidden="true" />
        </a>
      </div>
    </section>
  </div>
</template>

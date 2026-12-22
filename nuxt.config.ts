import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['@nuxtjs/i18n', 'nuxt-security', '@nuxt/eslint'],
  css: ['@fontsource-variable/noto-serif', '@fontsource-variable/source-sans-3', 'leaflet/dist/leaflet.css', '~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  // The generated Prisma client reads its own file path, which the server build turns into an
  // address that Windows rejects. The path is not used: the query engine is bundled as code.
  nitro: {
    rollupConfig: {
      plugins: [
        {
          name: 'prisma-file-path',
          transform: (code: string, id: string) => (id.replace(/\\/g, '/').endsWith('/server/generated/prisma/client.ts') ? { code: code.replace('fileURLToPath(import.meta.url)', '"."'), map: null } : null),
        },
      ],
    },
  },
  runtimeConfig: { public: { siteUrl: '' } },
  i18n: {
    strategy: 'prefix',
    defaultLocale: 'el',
    detectBrowserLanguage: false,
    // Read at build time, for the canonical and alternate language links.
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || undefined,
    locales: [
      { code: 'el', language: 'el', name: 'Ελληνικά', file: 'el.json' },
      { code: 'sq', language: 'sq', name: 'Shqip', file: 'sq.json' },
    ],
  },
  security: {
    // The limiter is in memory, so each server instance counts separately (accepted risk).
    rateLimiter: { tokensPerInterval: 300, interval: 60_000, headers: false },
    csrf: true,
    // Only this site reads the API, so no other origin is allowed.
    corsHandler: false,
    headers: {
      // OpenStreetMap refuses tile requests that carry no Referer.
      referrerPolicy: 'strict-origin-when-cross-origin',
      crossOriginEmbedderPolicy: 'unsafe-none',
      contentSecurityPolicy: {
        'img-src': ["'self'", 'data:', 'https://tile.openstreetmap.org'],
        'font-src': ["'self'"],
      },
    },
  },
  routeRules: {
    // Static files do not count against the rate limit.
    '/photos/**': { security: { rateLimiter: false } },
    '/partners/**': { security: { rateLimiter: false } },
    '/_nuxt/**': { security: { rateLimiter: false } },
  },
})

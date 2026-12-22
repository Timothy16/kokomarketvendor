// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxt/fonts', '@nuxt/image', '@nuxt/eslint'],

  components: [
    // Icons are named Icon*.vue already, so skip the "Icons" path prefix.
    { path: '~/components/icons', pathPrefix: false },
    '~/components',
  ],

  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#03291E' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Koko Market API, server only (NUXT_API_BASE). The app calls it through server/api/v1.
    apiBase: '',
    public: {
      // Set NUXT_PUBLIC_MAPTILER_API_KEY in .env. Restrict the key to your domains in the MapTiler dashboard.
      maptilerApiKey: '',
      // Vendor support contacts (Help & support). Placeholders from the design until the real ones are set:
      // NUXT_PUBLIC_SUPPORT_PHONE / NUXT_PUBLIC_SUPPORT_WHATSAPP / NUXT_PUBLIC_SUPPORT_EMAIL.
      supportPhone: '+254 700 000 000',
      supportWhatsapp: '+254 700 000 000',
      supportEmail: 'vendors@kokosend.com',
    },
  },

  // The dashboard replaced these status pages.
  routeRules: {
    '/account/review': { redirect: '/dashboard' },
    '/account/setup': { redirect: '/dashboard' },
    // Settings opens on its first tab.
    '/settings': { redirect: '/settings/profile' },
  },

  // The vendor API only accepts calls from allowed frontend origins; http://localhost:3100 is the dev one.
  devServer: { port: 3100 },

  compatibilityDate: '2025-07-15',

  postcss: {
    plugins: {
      // Not used, and Tailwind 3.4 has no package export Nuxt can resolve for it.
      'tailwindcss/nesting': false,
    },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    families: [{ name: 'Geist', provider: 'google', weights: [400, 500, 600, 700, 800] }],
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },
})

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
    public: {
      // Set NUXT_PUBLIC_MAPTILER_KEY in .env. Restrict the key to your domains in the MapTiler dashboard.
      maptilerKey: '',
    },
  },

  // The dashboard replaced these status pages.
  routeRules: {
    '/account/review': { redirect: '/dashboard' },
    '/account/setup': { redirect: '/dashboard' },
  },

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

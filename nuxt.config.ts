import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // a static app (npm run generate → .output/public, served by Caddy): everything is
  // loaded in the browser from Supabase, so no Node server is needed
  ssr: false,
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
    },
  },
  css: ["~/assets/css/main.css"],
  // the app shell of the design: icons, installable app, and the appearance
  // (public/theme.js runs before the CSS, so the page never flashes in the wrong colours)
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'uftakt — Concert canvas',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', content: '#171716' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'uftakt' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', href: '/icons/favicon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      ],
      script: [
        { src: '/theme.js', tagPosition: 'head', tagPriority: 'critical' },
      ],
    },
  },
  vite: {
    plugins: [
      tailwindcss(),
    ]
  },
  modules: [
    '@nuxt/image',
    '@nuxtjs/supabase'
  ],
  supabase: {
    redirect: false,
  },
})

  
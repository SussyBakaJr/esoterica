
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
  'esoterica-icon.svg',
  'esoterica-192.png',
  'esoterica-512.png',
],

      manifest: {
        id: '/',
        name: 'Esoterica',
        short_name: 'Esoterica',
        description: 'An archive of everything that is worth keeping track of.',

        theme_color: '#111113',
        background_color: '#111113',

        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',

        icons: [
  {
    src: '/esoterica-192.png',
    sizes: '192x192',
    type: 'image/png',
  },
  {
    src: '/esoterica-512.png',
    sizes: '512x512',
    type: 'image/png',
  },
  {
    src: '/esoterica-icon.svg',
    sizes: 'any',
    type: 'image/svg+xml',
  },
],
      },
    }),
  ],
})

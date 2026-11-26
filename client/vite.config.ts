import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Vijayaa — Menstrual Health Companion',
        short_name: 'Vijayaa',
        description: 'Period & symptom tracking, AI companion Sakhi, doctors, community and care — in English and Hindi.',
        theme_color: '#0F5E5A',
        background_color: '#FFF8F0',
        display: 'standalone',
        start_url: '/',
        lang: 'en-IN',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/, /^\/socket.io/],
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/charts-*.js', '**/map-*.js'],
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.startsWith('/assets/'), handler: 'CacheFirst', options: { cacheName: 'vj-assets', expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 3600 } } },
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/content/'), handler: 'StaleWhileRevalidate', options: { cacheName: 'vj-content', expiration: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 3600 } } },
          { urlPattern: ({ url }) => /^\/api\/(track|auth\/me|care\/facilities)/.test(url.pathname), handler: 'NetworkFirst', options: { cacheName: 'vj-data', networkTimeoutSeconds: 6, expiration: { maxEntries: 100, maxAgeSeconds: 3 * 24 * 3600 } } },
          { urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\//, handler: 'CacheFirst', options: { cacheName: 'vj-tiles', expiration: { maxEntries: 300, maxAgeSeconds: 30 * 24 * 3600 } } },
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'CacheFirst', options: { cacheName: 'vj-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 3600 } } },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
      '/socket.io': { target: 'http://localhost:4000', ws: true, changeOrigin: true },
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          map: ['leaflet', 'react-leaflet'],
        },
      },
    },
  },
});

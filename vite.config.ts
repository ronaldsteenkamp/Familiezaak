import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { VitePWA } from 'vite-plugin-pwa';

// Dezelfde koppen als op de site, zodat de browsertests een te strenge regel meteen merken.
const koppen = Object.fromEntries(readFileSync('public/_headers', 'utf8').split('\n\n')[0]!.split('\n').slice(1).filter(Boolean).map((r) => { const i = r.indexOf(':'); return [r.slice(0, i).trim(), r.slice(i + 1).trim()]; }));

// overzicht/ is alleen via de dev-server te zien en komt niet in de build.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'De Familiezaak',
        short_name: 'Familiezaak',
        description: 'Logicapuzzels met je eigen familie.',
        lang: 'nl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#3b3330',
        theme_color: '#3b3330',
        icons: [
          { src: 'icoon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icoon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icoon-rand-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // pakket.json staat hier bewust niet bij: dat haalt de app zelf op, zodat het nooit verouderd is.
      workbox: { navigateFallbackDenylist: [/^\/api\//], globPatterns: ['**/*.{js,css,html,png,webmanifest,woff2}'], cleanupOutdatedCaches: true, maximumFileSizeToCacheInBytes: 5_000_000 },
    }),
  ],
  preview: { headers: koppen },
  worker: { format: 'es' },
  test: { include: ['tests/**/*.test.ts'] },
});

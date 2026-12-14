import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// La app se publica en https://erickrore2-blip.github.io/yoga-beginer/
export default defineConfig({
  base: '/yoga-beginer/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webp,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      manifest: {
        name: 'Respira · yoga en casa',
        short_name: 'Respira',
        description: 'Programa de yoga en casa de 32 semanas, guiado por la respiración.',
        lang: 'es-MX',
        theme_color: '#0c0a16',
        background_color: '#0c0a16',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/yoga-beginer/',
        scope: '/yoga-beginer/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});

import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Every page is prerendered into its own HTML file after the build (scripts/prerender.mjs), which
 * also replaces index.html with the prerendered home page. shell.html keeps the empty app: the
 * service worker serves it to offline visitors of a page they haven't opened before, and the app
 * renders that page in the browser.
 */
function appShell(): Plugin {
  return {
    name: 'ailoom-app-shell',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type === 'asset')
        this.emitFile({
          type: 'asset',
          fileName: 'shell.html',
          source: index.source,
        });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: isSsrBuild
    ? [react()]
    : [
        react(),
        appShell(),
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
          manifest: {
            name: 'The AI Loom',
            short_name: 'AI Loom',
            description: 'Learn AI from basics to advanced: interactive lessons, playgrounds, interview questions and a 14-week roadmap.',
            start_url: '/',
            scope: '/',
            display: 'standalone',
            orientation: 'any',
            theme_color: '#7c3aed',
            background_color: '#f7f7fb',
            categories: ['education'],
            icons: [
              { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
              { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
              {
                src: 'pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any',
              },
              {
                src: 'maskable-icon-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
            shortcuts: [
              { name: 'Videos', url: '/videos' },
              { name: 'Practice', url: '/practice' },
              { name: 'Roadmap', url: '/roadmap' },
              { name: 'Questions', url: '/questions' },
            ],
          },
          workbox: {
            // pages are not precached: the prerendered HTML files are fetched (and kept) as they are
            // visited; shell.html is the offline fallback for the rest
            globPatterns: ['**/*.{js,css,svg,png,ico,webmanifest}', 'shell.html'],
            // the link-preview image is for social sites, not for offline use
            globIgnores: ['og-image.png'],
            navigateFallback: null,
            cleanupOutdatedCaches: true,
            // voice-overs are ~1 MB each: not precached, but kept once played (see explainers/Player.tsx)
            runtimeCaching: [
              {
                // pages: the network first (fresh content), then the copy kept from an earlier visit,
                // then the app shell, which renders the requested page in the browser
                urlPattern: ({ request }) => request.mode === 'navigate',
                handler: 'NetworkFirst',
                options: {
                  cacheName: 'ail-pages',
                  networkTimeoutSeconds: 4,
                  cacheableResponse: { statuses: [200] },
                  expiration: { maxEntries: 120 },
                  precacheFallback: { fallbackURL: '/shell.html' },
                },
              },
              {
                urlPattern: ({ url }) => url.pathname.startsWith('/explainers/') && url.pathname.endsWith('.mp3'),
                handler: 'CacheFirst',
                options: {
                  cacheName: 'ail-voice',
                  rangeRequests: true,
                  cacheableResponse: { statuses: [200] },
                  expiration: { maxEntries: 40 },
                },
              },
            ],
          },
        }),
      ],
  // the server build only needs the code
  build: { copyPublicDir: !isSsrBuild },
  server: { port: 5173 },
}));

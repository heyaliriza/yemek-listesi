import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { securityHeadersPlugin } from './config/headers.ts'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

export const THEME_COLOR = '#B4441F'
export const BACKGROUND_COLOR = '#FBF7F2'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    define: { __APP_VERSION__: JSON.stringify(version) },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          id: '/',
          name: 'Yemek Listesi',
          short_name: 'Yemek Listesi',
          lang: 'tr',
          dir: 'ltr',
          start_url: '/bugun',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: BACKGROUND_COLOR,
          theme_color: THEME_COLOR,
          icons: [
            { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/maskable-icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: '/icons/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        },
        devOptions: { enabled: false },
      }),
      securityHeadersPlugin(env.VITE_SUPABASE_URL),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    build: {
      target: 'es2022',
      rolldownOptions: {
        // Kütüphaneler ayrı parçalarda: uygulama güncellense de telefonda önbellekte kalırlar.
        output: { codeSplitting: { groups: [{ name: vendorChunk, debugName: 'vendor' }] } },
      },
    },
  }
})

function vendorChunk(id: string): string | null {
  if (!id.includes('node_modules')) return null
  if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
  if (id.includes('@supabase')) return 'supabase'
  if (id.includes('react-router')) return 'router'
  if (id.includes('@tanstack')) return 'query'
  return 'vendor'
}

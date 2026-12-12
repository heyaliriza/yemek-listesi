// Simgeleri yeniden üretmek için: pnpm dlx @vite-pwa/assets-generator
// Çıktılar public/ altına yazılır; PNG'ler public/icons/ klasörüne taşınır.
import { defineConfig } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    transparent: { sizes: [192, 512], favicons: [[48, 'favicon.ico']], padding: 0 },
    maskable: { sizes: [192, 512], padding: 0, resizeOptions: { background: '#B4441F' } },
    apple: { sizes: [180], padding: 0, resizeOptions: { background: '#B4441F' } },
  },
  images: ['public/logo.svg'],
})

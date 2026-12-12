import { defineConfig, devices } from '@playwright/test'

// Lokal Supabase'e karşı çalışır (pnpm db:start && pnpm setup:dev).
// Testler üretim derlemesini güvenlik başlıklarıyla (CSP dahil) sunan `vite preview` üzerinde koşar.
// Playwright tarayıcısı indirmek gerekmez: kurulu Google Chrome kullanılır.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1, // testler aynı lokal veritabanını paylaşıyor
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4174',
    channel: 'chrome',
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chrome', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4174 --strictPort',
    url: 'http://localhost:4174',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})

export const PHONES = {
  iphone: devices['iPhone 15'],
  android: devices['Pixel 7'],
}

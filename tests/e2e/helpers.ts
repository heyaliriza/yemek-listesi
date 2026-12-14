import { readFileSync } from 'node:fs'
import { expect, type Browser, type Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import { PHONES } from '../../playwright.config.ts'

process.loadEnvFile('.env.local')

interface DevUser {
  email: string
  password: string
  display_name: string
  role: string
}

const config = JSON.parse(readFileSync('scripts/users.dev.json', 'utf8')) as { users: DevUser[] }
export const planner = config.users.find((u) => u.role === 'planner')!
export const member = config.users.find((u) => u.role !== 'planner')!

export const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

export function istanbulToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())
}

/** Geliştirme hanesinin bugünkü planını temizler (testler tekrar çalıştırılabilsin). */
export async function clearToday() {
  const { error } = await admin.from('plan_entries').delete().eq('date', istanbulToday())
  if (error) throw error
  const flags = await admin.from('slot_flags').delete().eq('date', istanbulToday())
  if (flags.error) throw flags.error
}

/** Telefon görünümünde oturum açar; CSP ihlali ve konsol hatalarını toplar. */
export async function openAs(browser: Browser, user: DevUser, phone: keyof typeof PHONES) {
  const { defaultBrowserType: _ignored, ...device } = PHONES[phone]
  const context = await browser.newContext({ ...device, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' })
  const page = await context.newPage()
  const problems: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(msg.text())
  })
  page.on('pageerror', (err) => problems.push(err.message))

  await page.goto('/giris')
  await page.getByLabel('E-posta').fill(user.email)
  await page.getByLabel('Şifre').fill(user.password)
  await page.getByRole('button', { name: 'Giriş yap' }).click()
  await expect(page).toHaveURL(/\/bugun$/)
  return { context, page, problems }
}

export function slot(page: Page, label: string) {
  return page.getByRole('region', { name: label, exact: true })
}

/** Yeni başlatılmış lokal Supabase'te realtime ilk bağlantıda yavaş açılır; testten önce ısıtılır. */
export async function warmRealtime() {
  const channel = admin.channel(`warmup-${Date.now()}`)
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Realtime 30 sn içinde hazır olmadı')), 30_000)
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plan_entries' }, () => {})
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timer)
          resolve()
        }
      })
  })
  await admin.removeChannel(channel)
}

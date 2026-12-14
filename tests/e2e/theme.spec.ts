import { expect, test } from '@playwright/test'
import { openAs, planner } from './helpers.ts'

const OUT = 'test-results/screens'

test('görünüm: renk ve emojili arka plan seçilir, telefonda kalır', async ({ browser }) => {
  const ayse = await openAs(browser, planner, 'android')
  const page = ayse.page
  await page.goto('/daha')
  await page.getByRole('link', { name: /Görünüm/ }).click()
  await expect(page.locator('.pattern-bg')).toHaveCount(0)

  const shots: [string, string][] = [
    ['zeytin', 'manav'],
    ['deniz', 'meyve'],
    ['patlican', 'tatli'],
    ['nar', 'sofra'],
    ['hardal', 'baharat'],
  ]
  const names: Record<string, string> = {
    zeytin: 'Zeytin', deniz: 'Deniz', patlican: 'Patlıcan', nar: 'Nar', hardal: 'Hardal',
    manav: 'Manav', meyve: 'Meyve', tatli: 'Tatlı', sofra: 'Sofra', baharat: 'Baharat',
  }
  for (const [accent, pattern] of shots) {
    await page.getByRole('radio', { name: names[accent] }).click()
    await page.getByRole('radio', { name: names[pattern] }).click()
    await expect(page.locator('html')).toHaveAttribute('data-accent', accent)
    await page.goto('/bugun')
    await expect(page.locator('.pattern-bg span').first()).toBeVisible()
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/tema-${accent}-${pattern}.png` })
    await page.goto('/daha/gorunum')
  }

  // Yenileyince seçim kalır
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'hardal')
  await expect(page.getByRole('radio', { name: 'Baharat' })).toHaveAttribute('aria-checked', 'true')
  await page.screenshot({ path: `${OUT}/tema-sayfasi.png`, fullPage: true })

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/bugun')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/tema-koyu.png` })

  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/daha/profil')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/profil-emojiler.png`, fullPage: true })

  // Sade'ye dönünce desen kalkar
  await page.goto('/daha/gorunum')
  await page.getByRole('radio', { name: 'Kiremit' }).click()
  await page.getByRole('radio', { name: 'Sade' }).click()
  await expect(page.locator('.pattern-bg')).toHaveCount(0)
  expect(ayse.problems).toEqual([])
})

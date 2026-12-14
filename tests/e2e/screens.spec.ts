import { expect, test } from '@playwright/test'
import { admin, clearToday, istanbulToday, member, openAs, planner } from './helpers.ts'

// Görsel kontrol için ekran görüntüleri: test-results/screens/
// Çalıştırma: pnpm test:e2e screens
const OUT = 'test-results/screens'

test.beforeAll(async () => {
  await clearToday()
  const { data: slots } = await admin.from('meal_slots').select('id, household_id, key')
  const { data: dishes } = await admin.from('dishes').select('id, name, course')
  const slotId = (key: string) => slots!.find((s) => s.key === key)!.id
  const dish = (name: string) => dishes!.find((d) => d.name === name)!
  const household_id = slots![0].household_id
  const today = istanbulToday()
  const tomorrow = new Date(Date.parse(`${today}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
  await admin.from('plan_entries').delete().eq('date', tomorrow)
  const rows = [
    [today, 'aksam', 'Mercimek çorbası'],
    [today, 'aksam', 'Karnıyarık'],
    [today, 'aksam', 'Pirinç pilavı'],
    [today, 'aksam', 'Cacık'],
    [tomorrow, 'aksam', 'Kuru fasulye'],
    [tomorrow, 'aksam', 'Bulgur pilavı'],
  ] as const
  const { error } = await admin.from('plan_entries').insert(
    rows.map(([date, key, name]) => ({ household_id, date, slot_id: slotId(key), dish_id: dish(name).id, course: dish(name).course })),
  )
  if (error) throw error
})

test.afterAll(clearToday)

test('ekran görüntüleri', async ({ browser }) => {
  const ali = await openAs(browser, member, 'iphone')
  await ali.page.waitForTimeout(500)
  await ali.page.screenshot({ path: `${OUT}/iphone-bugun.png` })
  await ali.page.goto('/hafta')
  await ali.page.waitForTimeout(500)
  await ali.page.screenshot({ path: `${OUT}/iphone-hafta.png` })
  await ali.page.goto('/kutuphane')
  await ali.page.waitForTimeout(500)
  await ali.page.screenshot({ path: `${OUT}/iphone-kutuphane.png` })

  const ayse = await openAs(browser, planner, 'android')
  // Günde tek öğün: kahvaltı ve öğle görünmemeli
  await expect(ayse.page.getByRole('region', { name: 'Öğün', exact: true })).toBeVisible()
  await expect(ayse.page.getByRole('region', { name: 'Kahvaltı', exact: true })).toHaveCount(0)
  await expect(ayse.page.getByRole('region', { name: 'Öğle', exact: true })).toHaveCount(0)
  await ayse.page.getByRole('region', { name: 'Öğün', exact: true }).getByRole('button', { name: 'Ekle', exact: true }).click()
  await ayse.page.waitForTimeout(400)
  await ayse.page.screenshot({ path: `${OUT}/android-ekle.png` })
  await ayse.page.keyboard.press('Escape')
  await ayse.page.getByRole('button', { name: /Karnıyarık/ }).first().click()
  await ayse.page.waitForTimeout(400)
  await ayse.page.screenshot({ path: `${OUT}/android-yemek-islemleri.png` })
  await ayse.page.keyboard.press('Escape')
  await ayse.page.emulateMedia({ colorScheme: 'dark' })
  await ayse.page.goto('/bugun')
  await ayse.page.waitForTimeout(500)
  await ayse.page.screenshot({ path: `${OUT}/android-bugun-karanlik.png` })
})

import { expect, test } from '@playwright/test'
import { admin, clearToday, member, openAs, planner, warmRealtime } from './helpers.ts'

async function clearFreezer() {
  const { error } = await admin.from('freezer_items').delete().not('id', 'is', null)
  if (error) throw error
}

test.beforeAll(async () => {
  test.setTimeout(45_000)
  await warmRealtime()
})
test.beforeEach(async () => {
  await clearFreezer()
  await clearToday()
})
test.afterAll(clearFreezer)

test('dondurucuya konan yemek diğer telefonda görünür, porsiyon düşer, eklerken önerilir', async ({ browser }) => {
  // Eskimiş bir kayıt: uyarı almalı
  const { data: household } = await admin.from('households').select('id').single()
  await admin.from('freezer_items').insert({
    household_id: household!.id,
    name: 'Ev mantısı',
    portions: 1,
    frozen_on: '2026-08-01',
  })

  const ayse = await openAs(browser, planner, 'android')
  const ali = await openAs(browser, member, 'iphone')
  await ayse.page.goto('/daha')
  await ayse.page.getByRole('link', { name: /Dondurucuda ne var/ }).click()
  await expect(ayse.page.getByRole('listitem', { name: 'Ev mantısı' })).toContainText('Eskidi')

  // Kütüphanedeki yemekle bağlanarak eklenir
  await ayse.page.getByLabel('Ne kondu?').fill('kuru fas')
  await ayse.page.getByRole('button', { name: /Kuru fasulye/ }).click()
  await expect(ayse.page.getByText('ile bağlandı')).toBeVisible()
  await ayse.page.getByRole('button', { name: 'Artır' }).click()
  await ayse.page.getByRole('button', { name: 'Dondurucuya ekle' }).click()

  await ali.page.goto('/daha/dondurucu')
  const row = ali.page.getByRole('listitem', { name: 'Kuru fasulye' })
  await expect(row).toContainText('3 porsiyon')
  await expect(row).toContainText('bugün kondu')
  // En eskisi üstte
  await expect(ali.page.getByRole('listitem').first()).toHaveAccessibleName('Ev mantısı')

  await ali.page.getByRole('button', { name: 'Kuru fasulye: Bir porsiyon kullandım' }).click()
  await expect(ayse.page.getByRole('listitem', { name: 'Kuru fasulye' })).toContainText('2 porsiyon')

  // Son porsiyon: kayıt silinir, Geri al ile döner
  await ali.page.getByRole('button', { name: 'Ev mantısı: Bitti' }).click()
  await expect(ali.page.getByRole('listitem', { name: 'Ev mantısı' })).toHaveCount(0)
  await ali.page.getByRole('button', { name: 'Geri al' }).last().click()
  await expect(ali.page.getByRole('listitem', { name: 'Ev mantısı' })).toBeVisible()
  await ali.page.waitForTimeout(300)
  await ali.page.screenshot({ path: 'test-results/screens/iphone-dondurucu.png' })

  // Plan yaparken "Dondurucuda var" bölümü
  await ayse.page.goto('/bugun')
  await ayse.page.getByRole('region', { name: 'Akşam', exact: true }).getByRole('button', { name: 'Yemek ekle' }).click()
  const frozen = ayse.page.getByRole('region', { name: 'Dondurucuda var' })
  await expect(frozen).toContainText('Kuru fasulye')
  await expect(frozen).toContainText('2 porsiyon · bugün kondu')

  expect(ayse.problems).toEqual([])
  expect(ali.problems).toEqual([])
})

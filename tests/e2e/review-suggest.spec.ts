import { expect, test } from '@playwright/test'
import { admin, clearToday, istanbulToday, openAs, planner } from './helpers.ts'

test.beforeEach(clearToday)
test.afterAll(clearToday)

test('yemekten sonra not yazılır, yemek sayfasının geçmişinde görünür; eklerken öneri çıkar', async ({ browser }) => {
  const { data: slots } = await admin.from('meal_slots').select('id, household_id, key')
  const { data: dish } = await admin.from('dishes').select('id').eq('name', 'Karnıyarık').single()
  const aksam = slots!.find((s) => s.key === 'aksam')!
  await admin.from('plan_entries').insert({
    household_id: aksam.household_id,
    date: istanbulToday(),
    slot_id: aksam.id,
    dish_id: dish!.id,
    course: 'ana_yemek',
  })

  const ayse = await openAs(browser, planner, 'android')
  await ayse.page.getByRole('button', { name: /Karnıyarık/ }).first().click()
  await ayse.page.getByRole('button', { name: 'Nasıldı? Not yaz' }).click()
  await ayse.page.getByLabel('Bir dahaki sefere not').fill('Patlıcanı fırında közlemek daha hafif oldu')
  await ayse.page.getByRole('button', { name: 'Kaydet' }).click()
  await expect(ayse.page.getByText('Not kaydedildi')).toBeVisible()

  await ayse.page.goto(`/kutuphane/${dish!.id}`)
  await expect(ayse.page.getByText('Patlıcanı fırında közlemek daha hafif oldu')).toBeVisible()

  // Akşamda ana yemek var: öneriler yanına uygun yemekler
  await ayse.page.goto('/bugun')
  await ayse.page.getByRole('region', { name: 'Akşam', exact: true }).getByRole('button', { name: 'Ekle', exact: true }).click()
  const suggestions = ayse.page.getByRole('region', { name: 'Ne pişirsem?' })
  await expect(suggestions.getByRole('checkbox')).not.toHaveCount(0)
  await expect(suggestions).toContainText('Ana yemeğin yanına')
  await expect(suggestions).not.toContainText('Karnıyarık')
  await ayse.page.waitForTimeout(400)
  await ayse.page.screenshot({ path: 'test-results/screens/android-oneriler.png' })
  expect(ayse.problems).toEqual([])
})

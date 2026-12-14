import { expect, test } from '@playwright/test'
import { admin, istanbulToday, openAs, planner } from './helpers.ts'

// Plandan alışveriş listesi: malzemeler kişi sayısına göre toplanır, listede olanlar seçili gelmez.
async function reset() {
  const today = istanbulToday()
  await admin.from('plan_entries').delete().gte('date', today)
  await admin.from('slot_flags').delete().gte('date', today)
  await admin.from('shopping_items').delete().not('id', 'is', null)
}

test.beforeEach(reset)
test.afterAll(reset)

test('haftanın planındaki malzemeler birleşerek listeye eklenir', async ({ browser }) => {
  const today = istanbulToday()
  const { data: slots } = await admin.from('meal_slots').select('id, household_id, key')
  const { data: dishes } = await admin.from('dishes').select('id, name, course')
  const aksam = slots!.find((s) => s.key === 'aksam')!
  const dish = (name: string) => dishes!.find((d) => d.name === name)!
  const household_id = aksam.household_id

  // Karnıyarık 2 kişilik (varsayılan), İzmir köfte 4 kişilik; kütüphane tarifleri 4 kişilik.
  await admin.from('plan_entries').insert([
    { household_id, date: today, slot_id: aksam.id, dish_id: dish('Karnıyarık').id, course: 'ana_yemek' },
    { household_id, date: today, slot_id: aksam.id, dish_id: dish('İzmir köfte').id, course: 'ana_yemek', servings: 4 },
  ])
  await admin.from('shopping_items').insert({ household_id, name: 'Domates', shop_category: 'manav' })

  const ayse = await openAs(browser, planner, 'android')
  await ayse.page.goto('/alisveris')
  await ayse.page.getByRole('button', { name: 'Plandan ekle' }).click()

  const sheet = ayse.page.getByRole('dialog', { name: 'Plandaki malzemeler' })
  await expect(sheet).toContainText('2 yemek için hesaplandı')
  // 150 g + 500 g kıyma, ½ + 1 soğan
  await expect(sheet.getByRole('checkbox', { name: /Kıyma · 650 g/ })).toHaveAttribute('aria-checked', 'true')
  await expect(sheet.getByRole('checkbox', { name: /Soğan · 1½ adet/ })).toContainText('Karnıyarık, İzmir köfte')
  const tomato = sheet.getByRole('checkbox', { name: /^Domates · / })
  await expect(tomato).toHaveAttribute('aria-checked', 'false')
  await expect(tomato).toContainText('listede var')

  await sheet.getByRole('checkbox', { name: /Sıvı yağ/ }).click()
  const submit = sheet.getByRole('button', { name: /malzemeyi listeye ekle/ })
  const label = await submit.textContent()
  await ayse.page.screenshot({ path: 'test-results/screens/android-plandan-liste.png' })
  await submit.click()

  await expect(ayse.page.getByText(/malzeme listeye eklendi/)).toBeVisible()
  const count = Number(label!.match(/\d+/)![0])
  // Önceden eklenen Domates + seçilenler
  await expect(ayse.page.getByRole('navigation', { name: 'Ana menü' })).toContainText(String(count + 1))
  await expect(ayse.page.getByRole('region', { name: 'Kasap / tavuk / balık' })).toContainText('650 g')
  await expect(ayse.page.getByText('Sıvı yağ')).toHaveCount(0)
  expect(ayse.problems).toEqual([])
})

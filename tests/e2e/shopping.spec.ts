import { expect, test } from '@playwright/test'
import { admin, member, openAs, planner, warmRealtime } from './helpers.ts'

async function clearShopping() {
  const { error } = await admin.from('shopping_items').delete().not('id', 'is', null)
  if (error) throw error
}

test.beforeAll(async () => {
  test.setTimeout(45_000)
  await warmRealtime()
})
test.beforeEach(clearShopping)
test.afterAll(clearShopping)

test('biri listeye yazar, diğeri aldıklarını işaretler; iki telefona da anında düşer', async ({ browser }) => {
  const ayse = await openAs(browser, planner, 'android')
  const ali = await openAs(browser, member, 'iphone')
  await ayse.page.goto('/alisveris')
  await ali.page.goto('/alisveris')
  await expect(ali.page.getByText('Liste boş')).toBeVisible()

  const input = ayse.page.getByLabel('Ne alınacak?')
  await input.fill('2 kg domates')
  await input.press('Enter')
  await input.fill('süt')
  await input.press('Enter')
  await input.fill('ekmek')
  await input.press('Enter')
  await expect(input).toBeFocused()

  // Ali'nin telefonunda reyonlara ayrılmış olarak görünür
  const manav = ali.page.getByRole('region', { name: 'Manav' })
  await expect(manav).toContainText('Domates')
  await expect(manav).toContainText('2 kg')
  await expect(ali.page.getByRole('region', { name: 'Süt / şarküteri' })).toContainText('Süt')
  await expect(ali.page.getByRole('navigation', { name: 'Ana menü' })).toContainText('3')

  await ali.page.getByRole('checkbox', { name: 'Domates alındı olarak işaretle' }).click()
  await expect(ali.page.getByRole('region', { name: 'Alındı (1)' })).toContainText('Domates')

  // Ayşe kimin aldığını görür
  await expect(ayse.page.getByRole('region', { name: 'Alındı (1)' })).toContainText(`${member.display_name} aldı`)
  await ayse.page.waitForTimeout(300)
  await ayse.page.screenshot({ path: 'test-results/screens/android-alisveris.png' })
  await ali.page.screenshot({ path: 'test-results/screens/iphone-alisveris.png' })

  // Alınanları temizle → iki tarafta da kaybolur
  await ali.page.getByRole('button', { name: 'Temizle' }).click()
  await expect(ayse.page.getByRole('region', { name: /Alındı/ })).toHaveCount(0)
  await expect(ayse.page.getByText('2 ürün alınacak')).toBeVisible()

  expect(ali.problems).toEqual([])
  expect(ayse.problems).toEqual([])
})

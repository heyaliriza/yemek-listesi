import { expect, test } from '@playwright/test'
import { admin, member, openAs } from './helpers.ts'

test('tarif 2 kişilik açılır, kişi sayısı değişince miktarlar yeniden hesaplanır', async ({ browser }) => {
  const { data: dish } = await admin.from('dishes').select('id').eq('name', 'Karnıyarık').single()
  const ali = await openAs(browser, member, 'iphone')
  await ali.page.goto(`/kutuphane/${dish!.id}`)

  const ingredients = ali.page.getByRole('region', { name: 'Malzemeler' })
  const eggplant = ingredients.getByRole('listitem').filter({ hasText: 'Patlıcan' })
  const mince = ingredients.getByRole('listitem').filter({ hasText: 'Kıyma' })

  // Kütüphanede 4 kişilik: 6 patlıcan, 300 g kıyma → 2 kişide 3 adet, 150 g
  await expect(ingredients.locator('output')).toHaveText('2')
  await expect(eggplant).toContainText('3 adet')
  await expect(mince).toContainText('150 g')

  await ingredients.getByRole('button', { name: 'Artır' }).click()
  await expect(eggplant).toContainText('4½ adet')
  await expect(mince).toContainText('225 g')

  const method = ali.page.getByRole('region', { name: 'Hazırlanışı' })
  await expect(method.getByRole('listitem').first()).toContainText('Patlıcanları')
  await expect(method.getByRole('link', { name: 'İnternette başka tarifler' })).toHaveAttribute(
    'href',
    /google\.com\/search\?q=Karn%C4%B1yar%C4%B1k%20tarifi/,
  )

  await ali.page.getByRole('button', { name: 'Azalt' }).click()
  await ali.page.screenshot({ path: 'test-results/screens/iphone-tarif.png', fullPage: true })
  expect(ali.problems).toEqual([])
})

import { expect, test } from '@playwright/test'
import { admin, member, openAs } from './helpers.ts'

test('pişirme modu: adımlar işaretlenir, zamanlayıcı süre dolunca uyarır', async ({ browser }) => {
  const { data: dish } = await admin.from('dishes').select('id').eq('name', 'Karnıyarık').single()
  const ali = await openAs(browser, member, 'iphone')
  await ali.page.clock.install()
  await ali.page.goto(`/kutuphane/${dish!.id}?kisi=3`)
  await ali.page.getByRole('link', { name: 'Pişirmeye başla' }).click()
  await expect(ali.page).toHaveURL(/\/pisir\?kisi=3$/)

  const ingredients = ali.page.getByRole('region', { name: 'Malzemeler' })
  await expect(ingredients.getByRole('checkbox', { name: /Patlıcan/ })).toContainText('4½ adet')

  const steps = ali.page.getByRole('region', { name: 'Hazırlanışı' })
  const first = steps.getByRole('listitem').first()
  await expect(first).toHaveAttribute('aria-current', 'step')
  await first.getByRole('button', { name: '20 dk' }).click()

  const timers = ali.page.getByRole('region', { name: 'Zamanlayıcılar' })
  await expect(timers).toContainText('1. adım · 20 dakika')
  await ali.page.screenshot({ path: 'test-results/screens/iphone-pisirme.png' })

  await first.getByRole('checkbox').click()
  await expect(steps.getByRole('listitem').nth(1)).toHaveAttribute('aria-current', 'step')
  await expect(steps).toContainText('1/7')

  await ali.page.clock.fastForward('20:01')
  await expect(ali.page.getByRole('alert')).toContainText('Süre doldu: 1. adım · 20 dakika')
  await ali.page.getByRole('button', { name: 'Tamam' }).click()
  await expect(timers).toHaveCount(0)
  expect(ali.problems).toEqual([])
})

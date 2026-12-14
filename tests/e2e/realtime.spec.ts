import { expect, test } from '@playwright/test'
import { clearToday, member, openAs, planner, slot, warmRealtime } from './helpers.ts'

test.beforeAll(async () => {
  test.setTimeout(45_000)
  await warmRealtime()
})
test.beforeEach(clearToday)
test.afterAll(clearToday)

test('planlayıcının eklediği yemek diğer telefonda yenilemeden görünür', async ({ browser }) => {
  const ali = await openAs(browser, member, 'iphone')
  const ayse = await openAs(browser, planner, 'android')

  await expect(slot(ali.page, 'Akşam')).toContainText('Henüz plan yok')

  await slot(ayse.page, 'Akşam').getByRole('button', { name: 'Yemek ekle' }).click()
  const sheet = ayse.page.getByRole('dialog')
  await sheet.getByPlaceholder('Yemek ara…').fill('mercimek corba')
  await sheet.getByRole('checkbox', { name: /Mercimek çorbası/ }).click()
  await sheet.getByRole('button', { name: 'Ekle (1)' }).click()

  await expect(slot(ayse.page, 'Akşam')).toContainText('Mercimek çorbası')
  await expect(slot(ali.page, 'Akşam')).toContainText('Mercimek çorbası', { timeout: 8_000 })
  await expect(slot(ali.page, 'Akşam')).toContainText(`${planner.display_name} güncelledi`)

  expect(ali.problems, 'iPhone konsol hataları').toEqual([])
  expect(ayse.problems, 'Android konsol hataları').toEqual([])
})

test('giriş yapmamış kullanıcı giriş ekranına yönlendirilir, yanlış şifre genel hata verir', async ({ browser }) => {
  const anon = await browser.newContext()
  const page = await anon.newPage()
  await page.goto('/hafta')
  await expect(page).toHaveURL(/\/giris$/)

  await page.getByLabel('E-posta').fill(member.email)
  await page.getByLabel('Şifre').fill('yanlis-sifre-123')
  await page.getByRole('button', { name: 'Giriş yap' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await anon.close()
})

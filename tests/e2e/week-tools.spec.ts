import { expect, test } from '@playwright/test'
import { admin, istanbulToday, openAs, planner } from './helpers.ts'

const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
const mondayOf = (iso: string) => addDays(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7))

const today = istanbulToday()
const thisMonday = mondayOf(today)
const lastMonday = addDays(thisMonday, -7)

async function reset() {
  await admin.from('plan_entries').delete().gte('date', lastMonday)
  await admin.from('slot_flags').delete().gte('date', lastMonday)
}

async function fixtures() {
  const { data: slots } = await admin.from('meal_slots').select('id, household_id, key')
  const { data: dishes } = await admin.from('dishes').select('id, name, course')
  const slot = (key: string) => slots!.find((s) => s.key === key)!.id
  const dish = (name: string) => dishes!.find((d) => d.name === name)!
  return { household_id: slots![0].household_id, slot, dish }
}

test.beforeEach(reset)
test.afterAll(reset)

test('yarınki yemeğin hazırlığı Bugün ekranında saatiyle görünür ve işaretlenir', async ({ browser }) => {
  const { household_id, slot, dish } = await fixtures()
  // Karnıyarık: "Kıymayı dondurucudan çıkar", 8 saat önce; akşam 19:30
  await admin.from('plan_entries').insert({
    household_id,
    date: addDays(today, 1),
    slot_id: slot('aksam'),
    dish_id: dish('Karnıyarık').id,
    course: 'ana_yemek',
  })
  const ayse = await openAs(browser, planner, 'android')
  const card = ayse.page.getByRole('region', { name: 'Önceden yapılacaklar' })
  await expect(card).toContainText('Kıymayı dondurucudan çıkar')
  await expect(card).toContainText('Yarın 11:30')
  await expect(card).toContainText('Karnıyarık · Yarın akşam')
  await ayse.page.screenshot({ path: 'test-results/screens/android-hazirlik.png' })
  await card.getByRole('checkbox', { name: /Kıymayı dondurucudan çıkar/ }).click()
  await expect(card).toHaveCount(0)
  await ayse.page.reload()
  await expect(ayse.page.getByRole('region', { name: 'Kahvaltı', exact: true })).toBeVisible()
  await expect(card).toHaveCount(0)
  expect(ayse.problems).toEqual([])
})

test('geçen haftanın yemekleri bu haftanın boş öğünlerine kopyalanır', async ({ browser }) => {
  const { household_id, slot, dish } = await fixtures()
  const entry = (date: string, name: string, key = 'aksam') => ({
    household_id,
    date,
    slot_id: slot(key),
    dish_id: dish(name).id,
    course: dish(name).course,
  })
  await admin.from('plan_entries').insert([
    entry(lastMonday, 'Kuru fasulye'),
    entry(lastMonday, 'Pirinç pilavı'),
    entry(addDays(lastMonday, 1), 'Tavuk sote'),
    entry(addDays(lastMonday, 2), 'Menemen', 'kahvalti'),
  ])
  // Salı akşamı bu hafta dolu: oraya kopyalanmaz
  await admin.from('plan_entries').insert(entry(addDays(thisMonday, 1), 'Mantı'))

  const ayse = await openAs(browser, planner, 'android')
  await ayse.page.goto(`/hafta?gun=${thisMonday}`)
  await ayse.page.getByRole('button', { name: 'Başka haftadan kopyala' }).click()
  const sheet = ayse.page.getByRole('dialog', { name: 'Haftayı kopyala' })
  await expect(sheet.getByRole('radio', { name: /Geçen hafta/ })).toHaveAttribute('aria-checked', 'true')
  await expect(sheet.getByRole('radio', { name: /Geçen hafta/ })).toContainText('4 yemek')
  await expect(sheet).toContainText('1 yemek dolu ya da dışarıda')

  // Tersi: pazartesininki pazara; salı dolu olduğu hâlde artık hiçbiri çakışmaz
  const preview = sheet.getByRole('region', { name: 'Bu haftaya şöyle yazılacak' })
  await sheet.getByRole('radio', { name: 'Tersi' }).click()
  await expect(preview.getByRole('listitem').filter({ hasText: 'Paz' })).toContainText('Kuru fasulye, Pirinç pilavı')
  await expect(preview.getByRole('listitem').filter({ hasText: 'Cts' })).toContainText('Tavuk sote')
  await expect(sheet.getByRole('button', { name: '4 yemeği kopyala' })).toBeVisible()
  // Karışık: yeniden karıştırılabilir
  await sheet.getByRole('radio', { name: 'Karışık' }).click()
  await expect(sheet.getByRole('button', { name: 'Yeniden karıştır' })).toBeVisible()
  await expect(preview.getByRole('listitem').first()).toBeVisible()
  await ayse.page.waitForTimeout(400)
  await ayse.page.screenshot({ path: 'test-results/screens/android-hafta-kopyala-karisik.png' })

  await sheet.getByRole('radio', { name: 'Aynısı' }).click()
  await expect(preview.getByRole('listitem').filter({ hasText: 'Pzt' })).toContainText('Kuru fasulye')
  await ayse.page.waitForTimeout(400)
  await ayse.page.screenshot({ path: 'test-results/screens/android-hafta-kopyala.png' })
  await sheet.getByRole('button', { name: '3 yemeği kopyala' }).click()
  await expect(ayse.page.getByText('3 yemek kopyalandı')).toBeVisible()

  await expect
    .poll(async () => {
      const { data } = await admin.from('plan_entries').select('date').gte('date', thisMonday).lte('date', addDays(thisMonday, 6))
      return data!.length
    })
    .toBe(4)
  expect(ayse.problems).toEqual([])
})

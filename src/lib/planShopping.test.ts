import { describe, expect, it } from 'vitest'
import { buildShoppingLines, selectPlannedDishes, type IngredientLike } from './planShopping'

const ing = (name: string, quantity: number | null, unit: string | null, cat = 'manav'): IngredientLike => ({
  name,
  quantity,
  unit,
  shop_category: cat as IngredientLike['shop_category'],
})

describe('buildShoppingLines', () => {
  it('aynı malzemeyi kişi sayısına göre toplar', () => {
    const lines = buildShoppingLines([
      { dishName: 'Karnıyarık', factor: 0.5, ingredients: [ing('Soğan', 2, 'adet'), ing('Kıyma', 300, 'g', 'kasap_tavuk_balik')] },
      { dishName: 'İzmir köfte', factor: 0.5, ingredients: [ing('soğan', 2, 'adet'), ing('Kıyma', 0.5, 'kg', 'kasap_tavuk_balik')] },
    ])
    expect(lines).toEqual([
      { key: 'sogan', name: 'Soğan', note: '2 adet', shop_category: 'manav', dishes: ['Karnıyarık', 'İzmir köfte'] },
      {
        key: 'kiyma',
        name: 'Kıyma',
        note: '400 g',
        shop_category: 'kasap_tavuk_balik',
        dishes: ['Karnıyarık', 'İzmir köfte'],
      },
    ])
  })

  it('1 kg üstünü kilo, farklı ölçüleri yan yana yazar', () => {
    const lines = buildShoppingLines([
      { dishName: 'A', factor: 1, ingredients: [ing('Un', 750, 'g'), ing('Süt', 1, 'su bardağı')] },
      { dishName: 'B', factor: 1, ingredients: [ing('Un', 750, 'g'), ing('Süt', 500, 'ml')] },
    ])
    expect(lines.find((l) => l.name === 'Un')?.note).toBe('1½ kg')
    expect(lines.find((l) => l.name === 'Süt')?.note).toBe('1 su bardağı + 500 ml (0,5 litre)')
  })

  it('miktarsız malzemede yalnızca birimi gösterir', () => {
    const [line] = buildShoppingLines([{ dishName: 'A', factor: 1, ingredients: [ing('Tuz', null, 'tutam')] }])
    expect(line.note).toBe('tutam')
  })
})

describe('selectPlannedDishes', () => {
  const entry = (id: string, extra: Partial<Parameters<typeof selectPlannedDishes>[0]['entries'][number]> = {}) => ({
    id,
    date: '2026-12-15',
    slot_id: 'aksam',
    dish_id: id,
    servings: null,
    status: 'planned',
    leftover_of: null,
    ...extra,
  })

  it('dışarıda, atlanan, kalan, geçmiş ve kapalı öğündekileri saymaz', () => {
    const result = selectPlannedDishes({
      entries: [
        entry('a'),
        entry('b', { status: 'skipped' }),
        entry('c', { leftover_of: 'a' }),
        entry('d', { date: '2026-12-13' }),
        entry('e', { slot_id: 'ogle' }),
        entry('f', { date: '2026-12-16' }),
        entry('g', { dish_id: null }),
        entry('h', { servings: 5 }),
      ],
      flags: [{ date: '2026-12-16', slot_id: 'aksam', kind: 'eating_out', guests_count: null }],
      activeSlotIds: ['aksam'],
      fromDate: '2026-12-14',
      toDate: '2026-12-20',
    })
    expect(result.dishes.map((d) => [d.dishId, d.servings])).toEqual([
      ['a', 2],
      ['h', 5],
    ])
    expect(result.freeTextCount).toBe(1)
  })

  it('misafir varsa kişi sayısına ekler', () => {
    const result = selectPlannedDishes({
      entries: [entry('a')],
      flags: [{ date: '2026-12-15', slot_id: 'aksam', kind: 'guests', guests_count: 3 }],
      activeSlotIds: ['aksam'],
      fromDate: '2026-12-14',
      toDate: '2026-12-20',
    })
    expect(result.dishes[0].servings).toBe(5)
  })
})

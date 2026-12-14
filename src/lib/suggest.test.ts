import { describe, expect, it } from 'vitest'
import { suggestDishes, type SuggestDish } from './suggest'

const dish = (id: string, extra: Partial<SuggestDish> = {}): SuggestDish => ({
  id,
  name: id,
  course: 'ana_yemek',
  protein: null,
  tags: [],
  is_favorite: false,
  archived: false,
  ...extra,
})

const base = {
  weekEntries: [],
  slotEntries: [],
  isBreakfast: false,
  month: 12,
}

describe('suggestDishes', () => {
  it('uzun süredir yapılmayan favori öne çıkar, yakında yapılan geriye düşer', () => {
    const made: Record<string, number> = { eski: 40, yeni: 3, favori: 30 }
    const result = suggestDishes({
      ...base,
      dishes: [dish('eski'), dish('yeni'), dish('favori', { is_favorite: true })],
      daysSinceMade: (id) => made[id] ?? null,
    })
    expect(result.map((s) => s.dish.id)).toEqual(['favori', 'eski', 'yeni'])
    expect(result[0].reason).toEqual({ kind: 'favoriteForgotten', days: 30 })
  })

  it('haftada iki kez tavuk varsa başka protein önerir', () => {
    const result = suggestDishes({
      ...base,
      dishes: [dish('t1', { protein: 'tavuk' }), dish('t2', { protein: 'tavuk' }), dish('sote', { protein: 'tavuk' }), dish('balik', { protein: 'balik' })],
      weekEntries: [
        { dish_id: 't1', course: 'ana_yemek' },
        { dish_id: 't2', course: 'ana_yemek' },
      ],
      daysSinceMade: () => 20,
    })
    expect(result.map((s) => s.dish.id)).toEqual(['balik', 'sote'])
    expect(result[0].reason).toEqual({ kind: 'proteinMissing', protein: 'balik' })
  })

  it('öğünde ana yemek varsa yanına pilav ya da salata önerir; kahvaltıya kahvaltılık', () => {
    const dishes = [
      dish('pilav', { course: 'yan_yemek' }),
      dish('kofte'),
      dish('menemen', { course: 'kahvaltilik' }),
    ]
    const dinner = suggestDishes({
      ...base,
      dishes,
      slotEntries: [{ dish_id: 'x', course: 'ana_yemek' }],
      daysSinceMade: () => 20,
    })
    expect(dinner.map((s) => s.dish.id)).toEqual(['pilav'])
    expect(dinner[0].reason).toEqual({ kind: 'sideFor' })

    const breakfast = suggestDishes({ ...base, dishes, isBreakfast: true, daysSinceMade: () => 20 })
    expect(breakfast.map((s) => s.dish.id)).toEqual(['menemen'])
  })

  it('kışın yaz yemeğini geri iter, haftada planlı olanı önermez', () => {
    const result = suggestDishes({
      ...base,
      dishes: [dish('yazlik', { tags: ['yaz'] }), dish('kislik', { tags: ['kış'] }), dish('planli')],
      weekEntries: [{ dish_id: 'planli', course: 'ana_yemek' }],
      daysSinceMade: () => 20,
    })
    expect(result.map((s) => s.dish.id)).toEqual(['kislik', 'yazlik'])
  })

  it('aynı türden en fazla iki öneri verir', () => {
    const soups = ['a', 'b', 'c', 'd'].map((id) => dish(id, { course: 'corba' }))
    const result = suggestDishes({
      ...base,
      dishes: [...soups, dish('pilav', { course: 'yan_yemek' }), dish('salata', { course: 'salata_meze' })],
      slotEntries: [{ dish_id: 'x', course: 'ana_yemek' }],
      daysSinceMade: () => null,
    })
    expect(result.map((s) => s.dish.id)).toEqual(['a', 'b', 'pilav', 'salata'])
  })
})

import { describe, expect, it } from 'vitest'
import { groupShoppingItems, parseShoppingInput } from './shopping'

const item = (id: string, name: string, shop_category: string, created_at: string, checked_at: string | null = null) =>
  ({ id, name, shop_category, created_at, checked_at }) as Parameters<typeof groupShoppingItems>[0][number]

describe('groupShoppingItems', () => {
  it('alınacakları reyon sırasıyla gruplar, alınanları ayırır', () => {
    const groups = groupShoppingItems([
      item('1', 'Süt', 'sut_sarkuteri', '2026-12-14T10:00:00Z'),
      item('2', 'Domates', 'manav', '2026-12-14T10:01:00Z'),
      item('3', 'Ekmek', 'firin', '2026-12-14T10:02:00Z', '2026-12-14T12:00:00Z'),
      item('4', 'Biber', 'manav', '2026-12-14T09:00:00Z'),
      item('5', 'Yumurta', 'sut_sarkuteri', '2026-12-14T10:03:00Z', '2026-12-14T12:05:00Z'),
    ])
    expect(groups.pending.map((g) => g.category)).toEqual(['manav', 'sut_sarkuteri'])
    expect(groups.pending[0].items.map((i) => i.name)).toEqual(['Biber', 'Domates'])
    expect(groups.done.map((i) => i.name)).toEqual(['Yumurta', 'Ekmek'])
    expect(groups.pendingCount).toBe(3)
  })

  it('boş liste', () => {
    expect(groupShoppingItems([])).toEqual({ pending: [], done: [], pendingCount: 0 })
  })
})

describe('parseShoppingInput', () => {
  it('başta miktar varsa ayırır', () => {
    expect(parseShoppingInput('2 kg domates')).toEqual({ name: 'Domates', note: '2 kg' })
    expect(parseShoppingInput('1,5 lt süt')).toEqual({ name: 'Süt', note: '1,5 lt' })
    expect(parseShoppingInput('3 yumurta')).toEqual({ name: 'Yumurta', note: '3' })
  })

  it('miktar yoksa hepsi ad olur ve Türkçe büyük harfle başlar', () => {
    expect(parseShoppingInput('  ıspanak ')).toEqual({ name: 'Ispanak', note: null })
    expect(parseShoppingInput('istavrit')).toEqual({ name: 'İstavrit', note: null })
    expect(parseShoppingInput('ekmek  2 tane')).toEqual({ name: 'Ekmek 2 tane', note: null })
  })
})

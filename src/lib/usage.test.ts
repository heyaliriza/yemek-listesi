import { describe, expect, it } from 'vitest'
import { computeUsage, type UsageRow } from './usage'
import { sortMenu, summarizeWeek } from './menu'

const row = (dish_id: string, slot_id: string, extra: Partial<UsageRow> = {}): UsageRow => ({
  dish_id,
  slot_id,
  times_made: 1,
  last_made: '2026-12-01',
  times_planned: 1,
  last_planned_at: '2026-12-01T10:00:00Z',
  ...extra,
})

describe('computeUsage', () => {
  it('öğünler toplanır, son yapılma en yeni tarihtir', () => {
    const stats = computeUsage([
      row('fasulye', 'aksam', { times_made: 3, last_made: '2026-12-01' }),
      row('fasulye', 'ogle', { times_made: 1, last_made: '2026-12-05' }),
      row('pilav', 'aksam', { times_made: 0, last_made: null, times_planned: 1 }), // yalnızca gelecekte planlı
    ])
    expect(stats.byDish.get('fasulye')).toEqual({ lastMade: '2026-12-05', timesMade: 4 })
    expect(stats.byDish.get('pilav')).toEqual({ lastMade: null, timesMade: 0 })
  })

  it('son kullanılanlar plana eklenme zamanına göre, tekrarsız', () => {
    const stats = computeUsage([
      row('a', 'aksam', { last_planned_at: '2026-12-01T08:00:00Z' }),
      row('b', 'aksam', { last_planned_at: '2026-12-11T08:00:00Z' }),
      row('a', 'ogle', { last_planned_at: '2026-12-12T08:00:00Z' }),
    ])
    expect(stats.recent).toEqual(['a', 'b'])
  })

  it('öğüne göre sık seçilenler en az iki kullanım ister', () => {
    const stats = computeUsage([
      row('menemen', 'kahvalti', { times_planned: 3 }),
      row('pisi', 'kahvalti', { times_planned: 2, last_planned_at: '2026-12-09T08:00:00Z' }),
      row('sucuk', 'kahvalti', { times_planned: 2, last_planned_at: '2026-12-10T08:00:00Z' }),
      row('gozleme', 'kahvalti', { times_planned: 1 }),
    ])
    expect(stats.frequentBySlot.get('kahvalti')).toEqual(['menemen', 'sucuk', 'pisi'])
  })
})

describe('sortMenu', () => {
  it('çorba → ana yemek → yan yemek → salata → tatlı', () => {
    const items = [
      { name: 'Sütlaç', course: 'tatli', sort_order: 0, created_at: '1' },
      { name: 'Pilav', course: 'yan_yemek', sort_order: 0, created_at: '1' },
      { name: 'Çoban', course: 'salata_meze', sort_order: 0, created_at: '1' },
      { name: 'Mercimek', course: 'corba', sort_order: 0, created_at: '1' },
      { name: 'Fasulye', course: 'ana_yemek', sort_order: 0, created_at: '1' },
    ] as const
    expect(sortMenu(items).map((i) => i.name)).toEqual(['Mercimek', 'Fasulye', 'Pilav', 'Çoban', 'Sütlaç'])
  })
})

describe('summarizeWeek', () => {
  const days = ['2026-12-07', '2026-12-08']
  const proteins: Record<string, 'kiyma' | 'tavuk' | 'yok'> = { kofte: 'kiyma', sote: 'tavuk', pilav: 'yok', karni: 'kiyma' }

  it('dolu öğünleri ve ana yemek protein dağılımını sayar', () => {
    const summary = summarizeWeek(
      days,
      ['ogle', 'aksam'],
      [
        { date: '2026-12-07', slot_id: 'aksam', dish_id: 'kofte', course: 'ana_yemek' },
        { date: '2026-12-07', slot_id: 'aksam', dish_id: 'pilav', course: 'yan_yemek' },
        { date: '2026-12-08', slot_id: 'aksam', dish_id: 'karni', course: 'ana_yemek' },
        { date: '2026-12-08', slot_id: 'ogle', dish_id: 'sote', course: 'ana_yemek' },
        { date: '2026-12-09', slot_id: 'aksam', dish_id: 'sote', course: 'ana_yemek' }, // hafta dışı
      ],
      [
        { date: '2026-12-07', slot_id: 'ogle', kind: 'eating_out' },
        { date: '2026-12-08', slot_id: 'aksam', kind: 'guests' },
      ],
      (id) => proteins[id],
    )
    expect(summary.filled).toBe(4)
    expect(summary.total).toBe(4)
    expect(summary.proteins).toEqual([
      ['kiyma', 2],
      ['tavuk', 1],
    ])
  })
})

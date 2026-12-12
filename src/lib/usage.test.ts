import { describe, expect, it } from 'vitest'
import { computeUsage, type UsageRow } from './usage'
import { sortMenu, summarizeWeek } from './menu'

const row = (dish_id: string, date: string, extra: Partial<UsageRow> = {}): UsageRow => ({
  dish_id,
  date,
  slot_id: 'aksam',
  status: 'planned',
  created_at: `${date}T10:00:00Z`,
  ...extra,
})

describe('computeUsage', () => {
  const today = '2026-12-12'

  it('son yapılma ve kaç kez, gelecekteki ve atlanan girişler sayılmaz', () => {
    const stats = computeUsage(
      [
        row('fasulye', '2026-12-01'),
        row('fasulye', '2026-11-20'),
        row('fasulye', '2026-12-20'), // gelecekte
        row('fasulye', '2026-12-10', { status: 'skipped' }),
        row('mercimek', '2026-12-12'), // bugün
      ],
      today,
    )
    expect(stats.byDish.get('fasulye')).toEqual({
      lastMade: '2026-12-01',
      timesMade: 2,
      madeDates: ['2026-12-01', '2026-11-20'],
    })
    expect(stats.byDish.get('mercimek')?.lastMade).toBe('2026-12-12')
  })

  it('aynı gün iki kez girilen yemek bir kez sayılır', () => {
    const stats = computeUsage([row('pilav', '2026-12-01'), row('pilav', '2026-12-01', { slot_id: 'ogle' })], today)
    expect(stats.byDish.get('pilav')?.timesMade).toBe(1)
  })

  it('son kullanılanlar plana eklenme zamanına göre, tekrarsız', () => {
    const stats = computeUsage(
      [
        row('a', '2026-12-01', { created_at: '2026-12-01T08:00:00Z' }),
        row('b', '2026-12-15', { created_at: '2026-12-11T08:00:00Z' }),
        row('a', '2026-12-02', { created_at: '2026-12-12T08:00:00Z' }),
      ],
      today,
    )
    expect(stats.recent).toEqual(['a', 'b'])
  })

  it('öğüne göre sık seçilenler en az iki kullanım ister', () => {
    const stats = computeUsage(
      [
        row('menemen', '2026-12-01', { slot_id: 'kahvalti' }),
        row('menemen', '2026-12-05', { slot_id: 'kahvalti' }),
        row('menemen', '2026-12-08', { slot_id: 'kahvalti' }),
        row('pisi', '2026-12-02', { slot_id: 'kahvalti' }),
        row('pisi', '2026-12-09', { slot_id: 'kahvalti' }),
        row('gozleme', '2026-12-03', { slot_id: 'kahvalti' }),
      ],
      today,
    )
    expect(stats.frequentBySlot.get('kahvalti')).toEqual(['menemen', 'pisi'])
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

import { describe, expect, it } from 'vitest'
import { planWeekCopy } from './copyWeek'

const e = (date: string, slot: string, extra: Record<string, unknown> = {}) => ({
  date,
  slot_id: slot,
  dish_id: `${date}-${slot}`,
  free_text: null,
  course: 'ana_yemek',
  servings: null,
  cook_user_id: null,
  note: null,
  status: 'planned',
  leftover_of: null,
  sort_order: 0,
  ...extra,
})

describe('planWeekCopy', () => {
  it('yemekleri aynı güne kaydırır, dolu ve dışarıda öğünleri atlar', () => {
    const { copies, skipped } = planWeekCopy({
      source: [
        e('2026-12-07', 'aksam'),
        e('2026-12-08', 'aksam'),
        e('2026-12-09', 'aksam'),
        e('2026-12-10', 'aksam', { leftover_of: 'x' }),
        e('2026-12-11', 'aksam', { status: 'skipped' }),
        e('2026-12-12', 'ogle'),
      ],
      sourceStart: '2026-12-07',
      targetStart: '2026-12-14',
      targetEntries: [e('2026-12-15', 'aksam')],
      targetFlags: [{ date: '2026-12-16', slot_id: 'aksam', kind: 'eating_out' }],
      activeSlotIds: ['aksam', 'kahvalti'],
    })
    expect(copies.map((c) => [c.date, c.slot_id, c.dish_id])).toEqual([['2026-12-14', 'aksam', '2026-12-07-aksam']])
    expect(skipped).toBe(2)
  })
})

import { describe, expect, it } from 'vitest'
import { prepTasks, type PrepInput } from './prep'

const item = (extra: Partial<PrepInput>): PrepInput => ({
  entryId: 'e',
  date: '2026-12-14',
  slotTime: '19:30:00',
  slotLabel: 'Akşam',
  dishName: 'Karnıyarık',
  text: 'Kıymayı çöz',
  hours: 8,
  ...extra,
})

describe('prepTasks', () => {
  it('zamanı gelen hazırlık "şimdi", gelmeyen saatiyle gelir', () => {
    const tasks = prepTasks(
      [item({ entryId: 'a', hours: 8 }), item({ entryId: 'b', hours: 2 })],
      '2026-12-14T12:00',
      '2026-12-15',
    )
    expect(tasks.map((t) => [t.entryId, t.dueAt, t.due])).toEqual([
      ['a', '2026-12-14T11:30', true],
      ['b', '2026-12-14T17:30', false],
    ])
  })

  it('yemek saati geçenleri ve yarından sonraya kalanları göstermez', () => {
    const tasks = prepTasks(
      [
        item({ entryId: 'gecti', slotTime: '08:30' }),
        item({ entryId: 'obur', date: '2026-12-16', hours: 2 }),
        item({ entryId: 'obur-uzun', date: '2026-12-16', hours: 30 }),
      ],
      '2026-12-14T12:00',
      '2026-12-15',
    )
    expect(tasks.map((t) => [t.entryId, t.dueAt])).toEqual([['obur-uzun', '2026-12-15T13:30']])
  })

  it('saat yazılmamış hazırlık yemeğin günü "şimdi" sayılır', () => {
    const tasks = prepTasks(
      [item({ entryId: 'bugun', hours: null }), item({ entryId: 'yarin', date: '2026-12-15', hours: null })],
      '2026-12-14T09:00',
      '2026-12-15',
    )
    expect(tasks.map((t) => [t.entryId, t.due])).toEqual([
      ['bugun', true],
      ['yarin', false],
    ])
  })
})

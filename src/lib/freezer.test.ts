import { describe, expect, it } from 'vitest'
import { freezerAgeDays, freezerAgeLabel, isFreezerOld, sortFreezer, takePortion } from './freezer'

const item = (id: string, frozen_on: string, name = id) => ({ id, name, frozen_on, portions: 2 })

describe('dondurucu', () => {
  it('en eskiyi üste koyar', () => {
    const sorted = sortFreezer([item('b', '2026-12-01'), item('a', '2026-09-01'), item('c', '2026-12-01', 'Ayran')])
    expect(sorted.map((i) => i.id)).toEqual(['a', 'c', 'b'])
  })

  it('yaşı ve 3 ay uyarısını hesaplar', () => {
    expect(freezerAgeDays(item('a', '2026-12-10'), '2026-12-14')).toBe(4)
    expect(isFreezerOld(item('a', '2026-09-15'), '2026-12-14')).toBe(true)
    expect(isFreezerOld(item('a', '2026-10-01'), '2026-12-14')).toBe(false)
  })

  it('yaşı okunur birime çevirir', () => {
    expect(freezerAgeLabel(0)).toEqual({ unit: 'today', n: 0 })
    expect(freezerAgeLabel(5)).toEqual({ unit: 'day', n: 5 })
    expect(freezerAgeLabel(21)).toEqual({ unit: 'week', n: 3 })
    expect(freezerAgeLabel(95)).toEqual({ unit: 'month', n: 3 })
  })

  it('porsiyon azaltır, son porsiyonda biter', () => {
    expect(takePortion(3)).toBe(2)
    expect(takePortion(1)).toBeNull()
    expect(takePortion(null)).toBeNull()
  })
})

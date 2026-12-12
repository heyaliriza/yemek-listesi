import { describe, expect, it } from 'vitest'
import {
  addDaysISO,
  diffDays,
  formatClock,
  formatDayLong,
  formatWeekRange,
  relativeDay,
  todayISO,
  weekDaysISO,
  weekStartISO,
} from './date'

describe('todayISO (Europe/Istanbul)', () => {
  it('İstanbul gece yarısından bir saniye önce hâlâ önceki gün', () => {
    // 20:59:59 UTC = 23:59:59 İstanbul (UTC+3)
    expect(todayISO(new Date('2026-12-11T20:59:59Z'))).toBe('2026-12-11')
  })

  it('İstanbul gece yarısında yeni güne geçer', () => {
    expect(todayISO(new Date('2026-12-11T21:00:00Z'))).toBe('2026-12-12')
  })

  it('UTC gece yarısı İstanbul için sabah 3, gün değişmez', () => {
    expect(todayISO(new Date('2026-12-12T00:00:00Z'))).toBe('2026-12-12')
    expect(todayISO(new Date('2026-12-11T23:30:00Z'))).toBe('2026-12-12')
  })

  it('yılbaşı geçişi', () => {
    expect(todayISO(new Date('2026-12-31T20:59:00Z'))).toBe('2026-12-31')
    expect(todayISO(new Date('2026-12-31T21:00:00Z'))).toBe('2027-01-01')
  })

  it('saat İstanbul saatine göre biçimlenir', () => {
    expect(formatClock(new Date('2026-12-12T07:42:00Z'))).toBe('10:42')
  })
})

describe('hafta hesapları (Pazartesi başlar)', () => {
  it('Pazar günü haftanın son günüdür', () => {
    expect(weekStartISO('2026-12-13')).toBe('2026-12-07') // Pazar
  })

  it('Pazartesi kendi haftasının başıdır', () => {
    expect(weekStartISO('2026-12-07')).toBe('2026-12-07')
  })

  it('ay ve yıl sınırını aşan hafta', () => {
    expect(weekStartISO('2027-01-01')).toBe('2026-12-28') // Cuma
    expect(weekDaysISO('2026-12-28')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
  })

  it('gün ekleme ve fark', () => {
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysISO('2027-03-01', -1)).toBe('2027-02-28')
    expect(diffDays('2026-12-12', '2026-11-30')).toBe(12)
  })
})

describe('biçimlendirme', () => {
  it('uzun gün adı büyük harfle başlar', () => {
    expect(formatDayLong('2026-12-11')).toBe('Cuma, 11 Aralık')
  })

  it('hafta aralığı', () => {
    expect(formatWeekRange('2026-12-07')).toBe('7 – 13 Aralık')
    expect(formatWeekRange('2026-11-30')).toBe('30 Kasım – 6 Aralık')
    expect(formatWeekRange('2026-12-28')).toBe('28 Aralık 2026 – 3 Ocak 2027')
  })

  it('göreli gün', () => {
    expect(relativeDay('2026-12-12', '2026-12-12')).toBe('bugün')
    expect(relativeDay('2026-12-11', '2026-12-12')).toBe('dün')
    expect(relativeDay('2026-11-30', '2026-12-12')).toBe('12 gün önce')
    expect(relativeDay('2026-12-13', '2026-12-12')).toBe('yarın')
  })
})

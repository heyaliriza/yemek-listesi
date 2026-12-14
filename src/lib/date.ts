import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek, type Day } from 'date-fns'
import { tr as trLocale } from 'date-fns/locale/tr'
import { tr } from '@/i18n/tr'

/**
 * Tarih kuralları:
 * - Plan tarihleri takvim günü olarak 'yyyy-MM-dd' metniyle taşınır (DB'de `date`).
 * - "Bugün" her zaman Europe/Istanbul saatine göre hesaplanır; telefonun saat dilimi önemli değil.
 * - Hafta Pazartesi başlar.
 */
export const TIME_ZONE = 'Europe/Istanbul'
export const WEEK_STARTS_ON: Day = 1

/** 'yyyy-MM-dd' biçiminde takvim günü */
export type ISODate = string

const istanbulDate = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const istanbulTime = new Intl.DateTimeFormat('tr-TR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** İstanbul'da şu an hangi gün? */
export function todayISO(now: Date = new Date()): ISODate {
  const parts: Record<string, string> = {}
  for (const p of istanbulDate.formatToParts(now)) parts[p.type] = p.value
  return `${parts.year}-${parts.month}-${parts.day}`
}

/** İstanbul'da şu an, 'yyyy-MM-ddTHH:mm' */
export function nowLocal(now: Date = new Date()): string {
  return `${todayISO(now)}T${istanbulTime.format(now)}`
}

/** İstanbul saatiyle "10:42" */
export function formatClock(date: Date | number): string {
  return istanbulTime.format(date)
}

export function toISODate(date: Date): ISODate {
  return format(date, 'yyyy-MM-dd')
}

export function addDaysISO(date: ISODate, amount: number): ISODate {
  return toISODate(addDays(parseISO(date), amount))
}

export function weekStartISO(date: ISODate, weekStartsOn: Day = WEEK_STARTS_ON): ISODate {
  return toISODate(startOfWeek(parseISO(date), { weekStartsOn }))
}

export function weekDaysISO(weekStart: ISODate): ISODate[] {
  return Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i))
}

/** a - b, gün olarak */
export function diffDays(a: ISODate, b: ISODate): number {
  return differenceInCalendarDays(parseISO(a), parseISO(b))
}

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1)
}

/** "Cuma, 11 Aralık" */
export function formatDayLong(date: ISODate): string {
  return capitalize(format(parseISO(date), 'EEEE, d MMMM', { locale: trLocale }))
}

/** "Cuma" */
export function formatWeekday(date: ISODate): string {
  return capitalize(format(parseISO(date), 'EEEE', { locale: trLocale }))
}

/** "Cum" */
export function formatWeekdayShort(date: ISODate): string {
  return capitalize(format(parseISO(date), 'EEE', { locale: trLocale }))
}

/** "11 Aralık" */
export function formatDayMonth(date: ISODate): string {
  return format(parseISO(date), 'd MMMM', { locale: trLocale })
}

/** "11 Ara" */
export function formatDayMonthShort(date: ISODate): string {
  return format(parseISO(date), 'd MMM', { locale: trLocale })
}

/** "7 – 13 Aralık", "29 Aralık – 4 Ocak", yıl değişiyorsa yıllarla */
export function formatWeekRange(weekStart: ISODate): string {
  const start = parseISO(weekStart)
  const end = addDays(start, 6)
  if (start.getFullYear() !== end.getFullYear()) {
    return `${format(start, 'd MMMM yyyy', { locale: trLocale })} – ${format(end, 'd MMMM yyyy', { locale: trLocale })}`
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${format(start, 'd MMMM', { locale: trLocale })} – ${format(end, 'd MMMM', { locale: trLocale })}`
  }
  return `${format(start, 'd', { locale: trLocale })} – ${format(end, 'd MMMM', { locale: trLocale })}`
}

/** "bugün", "dün", "12 gün önce", "yarın", "3 gün sonra" */
export function relativeDay(date: ISODate, today: ISODate): string {
  const d = diffDays(date, today)
  if (d === 0) return tr.relative.today
  if (d === -1) return tr.relative.yesterday
  if (d === 1) return tr.relative.tomorrow
  return d < 0 ? tr.relative.daysAgo(-d) : tr.relative.inDays(d)
}

/** Bir zaman damgasının ne kadar önce olduğu: "az önce", "5 dk önce", "2 sa önce", "dün" */
export function relativeTime(timestamp: string | number | Date, now: Date = new Date()): string {
  const then = new Date(timestamp).getTime()
  const minutes = Math.floor((now.getTime() - then) / 60_000)
  if (minutes < 1) return tr.relative.justNow
  if (minutes < 60) return tr.relative.minutesAgo(minutes)
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return tr.relative.hoursAgo(hours)
  return relativeDay(todayISO(new Date(then)), todayISO(now))
}

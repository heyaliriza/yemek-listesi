import { tr } from '@/i18n/tr'
import { diffDays, type ISODate } from './date'

/** Bu kadar günden eski olanlar "erken tüket" uyarısı alır. */
export const FREEZER_WARN_DAYS = 90

export interface FreezerLike {
  id: string
  name: string
  frozen_on: string
  portions: number | null
}

/** En eski en üstte: önce onlar tüketilsin. */
export function sortFreezer<T extends FreezerLike>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.frozen_on.localeCompare(b.frozen_on) || a.name.localeCompare(b.name, 'tr'))
}

export function freezerAgeDays(item: FreezerLike, today: ISODate): number {
  return Math.max(0, diffDays(today, item.frozen_on))
}

export function isFreezerOld(item: FreezerLike, today: ISODate): boolean {
  return freezerAgeDays(item, today) >= FREEZER_WARN_DAYS
}

/** "bugün", "5 gün", "3 hafta", "2 ay" */
export function freezerAgeLabel(days: number): { unit: 'today' | 'day' | 'week' | 'month'; n: number } {
  if (days <= 0) return { unit: 'today', n: 0 }
  if (days < 14) return { unit: 'day', n: days }
  if (days < 60) return { unit: 'week', n: Math.floor(days / 7) }
  return { unit: 'month', n: Math.floor(days / 30) }
}

/** "3 hafta önce" */
export function freezerAgeText(days: number): string {
  const { unit, n } = freezerAgeLabel(days)
  return unit === 'today' ? tr.freezer.age.today : tr.freezer.age[unit](n)
}

/** Bir porsiyon kullanıldı: kalan porsiyon ya da null = bitti (silinsin). */
export function takePortion(portions: number | null): number | null {
  if (portions === null || portions <= 1) return null
  return portions - 1
}

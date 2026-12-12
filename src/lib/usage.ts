import type { ISODate } from '@/lib/date'
import type { EntryStatus } from '@/lib/enums'

/** Plan geçmişinden yemek kullanım istatistikleri (son yapılma, kaç kez, sık seçilenler). */
export interface UsageRow {
  dish_id: string
  date: ISODate
  slot_id: string
  status: EntryStatus
  created_at: string
}

export interface DishUsage {
  lastMade: ISODate | null
  timesMade: number
  /** yeniden eskiye, yapılmış günler */
  madeDates: ISODate[]
}

export interface UsageStats {
  byDish: Map<string, DishUsage>
  /** plana en son eklenen yemekler (yeniden eskiye) */
  recent: string[]
  /** öğün → o öğün için en sık seçilen yemekler */
  frequentBySlot: Map<string, string[]>
}

export const EMPTY_USAGE: DishUsage = { lastMade: null, timesMade: 0, madeDates: [] }

/** Bugün ya da geçmişteki, atlanmamış girişler "yapıldı" sayılır (Pişti işaretlenmemiş olsa da). */
export function wasMade(row: Pick<UsageRow, 'date' | 'status'>, today: ISODate): boolean {
  return row.date <= today && row.status !== 'skipped'
}

export function computeUsage(
  rows: readonly UsageRow[],
  today: ISODate,
  { recentLimit = 8, frequentLimit = 8, frequentMin = 2 } = {},
): UsageStats {
  const byDish = new Map<string, DishUsage>()
  const madeDateSets = new Map<string, Set<ISODate>>()
  const slotCounts = new Map<string, Map<string, { count: number; last: ISODate }>>()

  for (const row of rows) {
    if (wasMade(row, today)) {
      let dates = madeDateSets.get(row.dish_id)
      if (!dates) madeDateSets.set(row.dish_id, (dates = new Set()))
      dates.add(row.date)
    }
    if (row.status !== 'skipped') {
      let perSlot = slotCounts.get(row.slot_id)
      if (!perSlot) slotCounts.set(row.slot_id, (perSlot = new Map()))
      const current = perSlot.get(row.dish_id)
      if (current) {
        current.count += 1
        if (row.date > current.last) current.last = row.date
      } else {
        perSlot.set(row.dish_id, { count: 1, last: row.date })
      }
    }
  }

  for (const [dishId, dates] of madeDateSets) {
    const madeDates = [...dates].sort().reverse()
    byDish.set(dishId, { lastMade: madeDates[0] ?? null, timesMade: madeDates.length, madeDates })
  }

  const recent: string[] = []
  const seen = new Set<string>()
  for (const row of [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at))) {
    if (seen.has(row.dish_id)) continue
    seen.add(row.dish_id)
    recent.push(row.dish_id)
    if (recent.length >= recentLimit) break
  }

  const frequentBySlot = new Map<string, string[]>()
  for (const [slotId, counts] of slotCounts) {
    const top = [...counts.entries()]
      .filter(([, c]) => c.count >= frequentMin)
      .sort((a, b) => b[1].count - a[1].count || b[1].last.localeCompare(a[1].last))
      .slice(0, frequentLimit)
      .map(([dishId]) => dishId)
    frequentBySlot.set(slotId, top)
  }

  return { byDish, recent, frequentBySlot }
}

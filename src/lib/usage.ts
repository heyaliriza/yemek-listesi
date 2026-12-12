import type { ISODate } from '@/lib/date'

/**
 * Yemek kullanım istatistikleri. Kaynak: `dish_usage` görünümü (yemek + öğün başına özet).
 * "Yapıldı" = bugün ya da geçmişte, atlanmamış giriş (Pişti işaretlenmemiş olsa da).
 */
export interface UsageRow {
  dish_id: string
  slot_id: string
  times_made: number
  last_made: ISODate | null
  times_planned: number
  last_planned_at: string
}

export interface DishUsage {
  lastMade: ISODate | null
  timesMade: number
}

export interface UsageStats {
  byDish: Map<string, DishUsage>
  /** plana en son eklenen yemekler (yeniden eskiye) */
  recent: string[]
  /** öğün → o öğün için en sık seçilen yemekler */
  frequentBySlot: Map<string, string[]>
}

export const EMPTY_USAGE: DishUsage = { lastMade: null, timesMade: 0 }

export function computeUsage(
  rows: readonly UsageRow[],
  { recentLimit = 8, frequentLimit = 8, frequentMin = 2 } = {},
): UsageStats {
  const byDish = new Map<string, DishUsage>()
  const lastPlanned = new Map<string, string>()
  const perSlot = new Map<string, UsageRow[]>()

  for (const row of rows) {
    const current = byDish.get(row.dish_id) ?? { lastMade: null, timesMade: 0 }
    current.timesMade += row.times_made
    if (row.last_made && (!current.lastMade || row.last_made > current.lastMade)) current.lastMade = row.last_made
    byDish.set(row.dish_id, current)

    const planned = lastPlanned.get(row.dish_id)
    if (!planned || row.last_planned_at > planned) lastPlanned.set(row.dish_id, row.last_planned_at)

    const list = perSlot.get(row.slot_id) ?? []
    list.push(row)
    perSlot.set(row.slot_id, list)
  }

  const recent = [...lastPlanned.entries()]
    .sort((a, b) => b[1].localeCompare(a[1]))
    .slice(0, recentLimit)
    .map(([dishId]) => dishId)

  const frequentBySlot = new Map<string, string[]>()
  for (const [slotId, list] of perSlot) {
    frequentBySlot.set(
      slotId,
      list
        .filter((r) => r.times_planned >= frequentMin)
        .sort((a, b) => b.times_planned - a.times_planned || b.last_planned_at.localeCompare(a.last_planned_at))
        .slice(0, frequentLimit)
        .map((r) => r.dish_id),
    )
  }

  return { byDish, recent, frequentBySlot }
}

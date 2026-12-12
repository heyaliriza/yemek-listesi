import type { ISODate } from '@/lib/date'
import { courseRank, PROTEINS, type Course, type Protein, type SlotFlagKind } from '@/lib/enums'

interface MenuItem {
  course: Course
  sort_order: number
  created_at: string
}

/** Menü sırası: çorba → ana yemek → yan yemek → zeytinyağlı → salata/meze → tatlı */
export function sortMenu<T extends MenuItem>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) =>
      courseRank(a.course) - courseRank(b.course) ||
      a.sort_order - b.sort_order ||
      a.created_at.localeCompare(b.created_at),
  )
}

interface SummaryEntry {
  date: ISODate
  slot_id: string
  dish_id: string | null
  course: Course
}

interface SummaryFlag {
  date: ISODate
  slot_id: string
  kind: SlotFlagKind
}

export interface WeekSummary {
  filled: number
  total: number
  /** ana yemeklerin protein dağılımı, çoktan aza */
  proteins: [Protein, number][]
}

/**
 * Hafta özeti: dolu öğün sayısı ve ana yemeklerin protein dağılımı.
 * Dışarıda ya da sipariş işaretli öğünler de "dolu" sayılır.
 */
export function summarizeWeek(
  days: readonly ISODate[],
  activeSlotIds: readonly string[],
  entries: readonly SummaryEntry[],
  flags: readonly SummaryFlag[],
  proteinOf: (dishId: string) => Protein | null | undefined,
): WeekSummary {
  const daySet = new Set(days)
  const slotSet = new Set(activeSlotIds)
  const filledKeys = new Set<string>()

  for (const e of entries) {
    if (daySet.has(e.date) && slotSet.has(e.slot_id)) filledKeys.add(`${e.date}|${e.slot_id}`)
  }
  for (const f of flags) {
    if (f.kind === 'guests') continue
    if (daySet.has(f.date) && slotSet.has(f.slot_id)) filledKeys.add(`${f.date}|${f.slot_id}`)
  }

  const counts = new Map<Protein, number>()
  for (const e of entries) {
    if (!daySet.has(e.date) || e.course !== 'ana_yemek' || !e.dish_id) continue
    const protein = proteinOf(e.dish_id)
    if (!protein || protein === 'yok') continue
    counts.set(protein, (counts.get(protein) ?? 0) + 1)
  }

  const proteins = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || PROTEINS.indexOf(a[0]) - PROTEINS.indexOf(b[0]),
  )

  return { filled: filledKeys.size, total: days.length * activeSlotIds.length, proteins }
}

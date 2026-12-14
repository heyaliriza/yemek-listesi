import { addDaysISO, type ISODate } from '@/lib/date'

interface EntryLike {
  date: ISODate
  slot_id: string
  dish_id: string | null
  free_text: string | null
  course: string
  servings: number | null
  cook_user_id: string | null
  note: string | null
  status: string
  leftover_of: string | null
  sort_order: number
}

interface FlagLike {
  date: ISODate
  slot_id: string
  kind: string
}

/**
 * Bir haftanın yemeklerini başka haftaya taşınacak şekilde hazırlar.
 * Yalnızca boş öğünlere yazılır; dolu, dışarıda ya da sipariş işaretli öğünlere dokunulmaz.
 * "Dünden kalan"lar ve atlananlar kopyalanmaz.
 */
export function planWeekCopy<E extends EntryLike>(options: {
  source: readonly E[]
  sourceStart: ISODate
  targetStart: ISODate
  targetEntries: readonly EntryLike[]
  targetFlags: readonly FlagLike[]
  activeSlotIds: readonly string[]
}) {
  const { source, sourceStart, targetStart, targetEntries, targetFlags, activeSlotIds } = options
  const active = new Set(activeSlotIds)
  const at = (date: string, slot: string) => `${date}|${slot}`
  const taken = new Set([
    ...targetEntries.map((e) => at(e.date, e.slot_id)),
    ...targetFlags.filter((f) => f.kind === 'eating_out' || f.kind === 'takeaway').map((f) => at(f.date, f.slot_id)),
  ])
  const shift = (date: ISODate) => {
    const offset = Math.round((Date.parse(date) - Date.parse(sourceStart)) / 86_400_000)
    return addDaysISO(targetStart, offset)
  }

  const copies = source
    .filter((e) => !e.leftover_of && e.status !== 'skipped' && active.has(e.slot_id))
    .filter((e) => !taken.has(at(shift(e.date), e.slot_id)))
    .sort((a, b) => a.date.localeCompare(b.date) || a.sort_order - b.sort_order)
    .map((e) => ({
      date: shift(e.date),
      slot_id: e.slot_id,
      dish_id: e.dish_id,
      free_text: e.free_text,
      course: e.course,
      servings: e.servings,
      cook_user_id: e.cook_user_id,
      note: e.note,
    }))
  const skipped = source.filter((e) => !e.leftover_of && e.status !== 'skipped' && active.has(e.slot_id)).length - copies.length
  return { copies, skipped }
}

/** Haftada kaç yemek var (kalanlar ve atlananlar hariç), seçim listesinde göstermek için */
export function countCopyable(entries: readonly EntryLike[], activeSlotIds: readonly string[]): number {
  const active = new Set(activeSlotIds)
  return entries.filter((e) => !e.leftover_of && e.status !== 'skipped' && active.has(e.slot_id)).length
}

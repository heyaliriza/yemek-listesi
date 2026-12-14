/**
 * Önceden hazırlık hatırlatmaları ("Kıymayı dondurucudan çıkar · 8 saat önce").
 * Zamanlar İstanbul saatiyle 'yyyy-MM-ddTHH:mm' metni olarak karşılaştırılır.
 */

export type LocalDateTime = string

export interface PrepInput {
  entryId: string
  date: string
  /** öğünün saati ('19:30' ya da '19:30:00'); yoksa akşam varsayılır */
  slotTime: string | null
  slotLabel: string
  dishName: string
  text: string
  hours: number | null
}

export interface PrepTask extends PrepInput {
  mealAt: LocalDateTime
  /** ne zaman yapılmalı; saat verilmemişse null (öğünden önce bir ara) */
  dueAt: LocalDateTime | null
  /** zamanı geldi mi */
  due: boolean
}

const DEFAULT_MEAL_TIME = '19:00'

function shift(local: LocalDateTime, hours: number): LocalDateTime {
  const [d, t] = local.split('T')
  const [y, m, day] = d.split('-').map(Number)
  const [h, min] = t.split(':').map(Number)
  return new Date(Date.UTC(y, m - 1, day, h, min) - hours * 3_600_000).toISOString().slice(0, 16)
}

/** Bugün ve yarın yapılması gereken hazırlıklar; öğün saati geçenler düşer. */
export function prepTasks(items: readonly PrepInput[], now: LocalDateTime, tomorrow: string): PrepTask[] {
  const tasks: PrepTask[] = []
  for (const item of items) {
    const mealAt = `${item.date}T${(item.slotTime ?? DEFAULT_MEAL_TIME).slice(0, 5)}`
    if (mealAt <= now) continue
    const dueAt = item.hours ? shift(mealAt, item.hours) : null
    const dueDay = (dueAt ?? mealAt).slice(0, 10)
    if (dueDay > tomorrow) continue
    tasks.push({ ...item, mealAt, dueAt, due: dueAt ? dueAt <= now : item.date === now.slice(0, 10) })
  }
  return tasks.sort(
    (a, b) => Number(b.due) - Number(a.due) || (a.dueAt ?? a.mealAt).localeCompare(b.dueAt ?? b.mealAt),
  )
}

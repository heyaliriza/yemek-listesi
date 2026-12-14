import type { Course, Protein } from '@/lib/enums'
import { compareTr } from '@/lib/search'

/**
 * "Ne pişirsem?": kütüphaneden bu öğüne uygun birkaç öneri. Yapay zekâ yok, yalnızca geçmiş:
 * uzun süredir yapılmayanlar ve favoriler öne çıkar, haftada aynı protein tekrar etmez,
 * mevsime uyanlar ve öğündeki eksik kısım (ana yemek varsa yanına pilav/salata) tercih edilir.
 */

export interface SuggestDish {
  id: string
  name: string
  course: Course
  protein: Protein | null
  tags: string[]
  is_favorite: boolean
  archived: boolean
}

export interface WeekEntry {
  dish_id: string | null
  course: Course
}

export type SuggestReason =
  | { kind: 'favoriteForgotten'; days: number }
  | { kind: 'forgotten'; days: number }
  | { kind: 'proteinMissing'; protein: Protein }
  | { kind: 'season'; season: 'kış' | 'yaz' }
  | { kind: 'sideFor' }
  | { kind: 'favorite' }
  | { kind: 'neverMade' }
  | { kind: 'fits' }

export interface Suggestion<D extends SuggestDish = SuggestDish> {
  dish: D
  score: number
  reason: SuggestReason
}

const MAIN_PROTEINS: readonly Protein[] = ['kirmizi_et', 'kiyma', 'tavuk', 'balik', 'bakliyat']
const SIDES: readonly Course[] = ['yan_yemek', 'salata_meze', 'corba', 'zeytinyagli']

export function seasonOf(month: number): 'kış' | 'yaz' | null {
  if ([11, 12, 1, 2, 3].includes(month)) return 'kış'
  if ([6, 7, 8, 9].includes(month)) return 'yaz'
  return null
}

export function suggestDishes<D extends SuggestDish>(options: {
  dishes: readonly D[]
  /** yemek → kaç gün önce yapıldı (hiç yapılmadıysa yok) */
  daysSinceMade: (dishId: string) => number | null
  /** aynı haftadaki tüm planlanan yemekler */
  weekEntries: readonly WeekEntry[]
  /** eklenecek gün ve öğündeki yemekler */
  slotEntries: readonly WeekEntry[]
  isBreakfast: boolean
  month: number
  limit?: number
}): Suggestion<D>[] {
  const { dishes, daysSinceMade, weekEntries, slotEntries, isBreakfast, month, limit = 5 } = options
  const byId = new Map(dishes.map((d) => [d.id, d]))
  const plannedThisWeek = new Set(weekEntries.map((e) => e.dish_id).filter(Boolean))
  const slotCourses = new Set(slotEntries.map((e) => e.course))
  const hasMain = slotCourses.has('ana_yemek')

  const proteinCount = new Map<Protein, number>()
  for (const e of weekEntries) {
    const p = e.dish_id ? byId.get(e.dish_id)?.protein : null
    if (p) proteinCount.set(p, (proteinCount.get(p) ?? 0) + 1)
  }
  const season = seasonOf(month)
  const otherSeason = season === 'kış' ? 'yaz' : season === 'yaz' ? 'kış' : null

  const scored: Suggestion<D>[] = []
  for (const dish of dishes) {
    if (dish.archived || plannedThisWeek.has(dish.id)) continue
    if (isBreakfast !== (dish.course === 'kahvaltilik')) continue
    if (slotCourses.has(dish.course) && dish.course !== 'diger') continue

    let score = 0
    const reasons: [number, SuggestReason][] = []
    const days = daysSinceMade(dish.id)

    if (days == null) {
      score += 2
      reasons.push([0.5, { kind: 'neverMade' }])
    } else if (days < 7) {
      score -= 4
    } else {
      score += Math.min(days, 60) / 10
      if (days >= 14) reasons.push([days / 10, { kind: dish.is_favorite ? 'favoriteForgotten' : 'forgotten', days }])
    }
    if (dish.is_favorite) {
      score += 3
      reasons.push([1, { kind: 'favorite' }])
    }

    if (!isBreakfast) {
      if (hasMain && SIDES.includes(dish.course)) {
        score += 3
        reasons.push([2.5, { kind: 'sideFor' }])
      } else if (!hasMain && dish.course === 'ana_yemek') {
        score += 3
      } else if (hasMain || dish.course !== 'corba') {
        score -= 1
      }
    }

    if (dish.protein) {
      const count = proteinCount.get(dish.protein) ?? 0
      if (count >= 2) score -= 2 * count
      else if (count === 0 && MAIN_PROTEINS.includes(dish.protein) && dish.course === 'ana_yemek') {
        score += 1.5
        reasons.push([2.2, { kind: 'proteinMissing', protein: dish.protein }])
      }
    }

    if (season && dish.tags.includes(season)) {
      score += 1.5
      reasons.push([1.5, { kind: 'season', season }])
    }
    if (otherSeason && dish.tags.includes(otherSeason)) score -= 2

    const reason = reasons.sort((a, b) => b[0] - a[0])[0]?.[1] ?? { kind: 'fits' }
    scored.push({ dish, score, reason })
  }

  // Çeşitlilik: aynı türden en fazla iki (öğün boşsa üç ana yemek)
  const picked: Suggestion<D>[] = []
  const perCourse = new Map<Course, number>()
  for (const s of scored.sort((a, b) => b.score - a.score || compareTr(a.dish.name, b.dish.name))) {
    const cap = !isBreakfast && !hasMain && s.dish.course === 'ana_yemek' ? 3 : 2
    const count = perCourse.get(s.dish.course) ?? 0
    if (!isBreakfast && count >= cap) continue
    perCourse.set(s.dish.course, count + 1)
    picked.push(s)
    if (picked.length === limit) break
  }
  return picked
}

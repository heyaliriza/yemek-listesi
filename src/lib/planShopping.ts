import type { ShopCategory } from '@/lib/enums'
import { SHOP_CATEGORIES } from '@/lib/enums'
import { compareTr, normalizeSearch } from '@/lib/search'
import { DEFAULT_SERVINGS, formatQuantity } from '@/lib/servings'

/**
 * Plandan alışveriş listesi: haftadaki yemeklerin malzemeleri kişi sayısına göre hesaplanır,
 * aynı malzemeler tek satırda birleşir ("Soğan · 3 adet"), g ile kg toplanır.
 */

interface EntryLike {
  id: string
  date: string
  slot_id: string
  dish_id: string | null
  servings: number | null
  status: string
  leftover_of: string | null
}

interface FlagLike {
  date: string
  slot_id: string
  kind: string
  guests_count: number | null
}

export interface PlannedDish<E extends EntryLike = EntryLike> {
  entry: E
  dishId: string
  servings: number
}

export interface PlanSelection<E extends EntryLike = EntryLike> {
  dishes: PlannedDish<E>[]
  /** Kütüphanede olmayan, serbest yazılmış yemekler (malzemesi bilinmiyor) */
  freeTextCount: number
}

/** Hangi yemekler hesaba girer: dışarıda/sipariş öğünleri, atlananlar ve "dünden kalan"lar girmez. */
export function selectPlannedDishes<E extends EntryLike>(options: {
  entries: readonly E[]
  flags: readonly FlagLike[]
  activeSlotIds: readonly string[]
  fromDate: string
  toDate: string
}): PlanSelection<E> {
  const { entries, flags, activeSlotIds, fromDate, toDate } = options
  const active = new Set(activeSlotIds)
  const at = (e: { date: string; slot_id: string }) => `${e.date}|${e.slot_id}`
  const away = new Set(flags.filter((f) => f.kind === 'eating_out' || f.kind === 'takeaway').map(at))
  const guests = new Map(flags.filter((f) => f.kind === 'guests').map((f) => [at(f), f.guests_count ?? 0]))

  const dishes: PlannedDish<E>[] = []
  let freeTextCount = 0
  for (const entry of entries) {
    if (entry.date < fromDate || entry.date > toDate) continue
    if (!active.has(entry.slot_id) || away.has(at(entry))) continue
    if (entry.status === 'skipped' || entry.leftover_of) continue
    if (!entry.dish_id) {
      freeTextCount++
      continue
    }
    const servings = entry.servings ?? DEFAULT_SERVINGS + (guests.get(at(entry)) ?? 0)
    dishes.push({ entry, dishId: entry.dish_id, servings })
  }
  dishes.sort((a, b) => a.entry.date.localeCompare(b.entry.date))
  return { dishes, freeTextCount }
}

export interface IngredientLike {
  name: string
  quantity: number | null
  unit: string | null
  shop_category: ShopCategory
}

export interface DishPortion {
  dishName: string
  /** plandaki kişi / tarifin kişi sayısı */
  factor: number
  ingredients: readonly IngredientLike[]
}

export interface ShoppingLine {
  key: string
  name: string
  note: string | null
  shop_category: ShopCategory
  dishes: string[]
}

const UNIT_FAMILY: Record<string, { family: string; multiplier: number }> = {
  g: { family: 'g', multiplier: 1 },
  gr: { family: 'g', multiplier: 1 },
  gram: { family: 'g', multiplier: 1 },
  kg: { family: 'g', multiplier: 1000 },
  ml: { family: 'ml', multiplier: 1 },
  l: { family: 'ml', multiplier: 1000 },
  lt: { family: 'ml', multiplier: 1000 },
  litre: { family: 'ml', multiplier: 1000 },
}

interface Amount {
  unit: string
  total: number
  /** miktarı yazılmamış kullanım var mı ("1 tutam" gibi) */
  unmeasured: boolean
}

function formatAmount(family: string, amount: Amount): string | null {
  if (amount.total === 0) return amount.unit || null
  if (family === 'g') return amount.total >= 1000 ? formatQuantity(amount.total / 1000, 'kg') : formatQuantity(amount.total, 'g')
  if (family === 'ml')
    return amount.total >= 1000 ? formatQuantity(amount.total / 1000, 'litre') : formatQuantity(amount.total, 'ml')
  return formatQuantity(amount.total, amount.unit || null)
}

export function buildShoppingLines(portions: readonly DishPortion[]): ShoppingLine[] {
  const lines = new Map<
    string,
    { name: string; shop_category: ShopCategory; dishes: string[]; amounts: Map<string, Amount> }
  >()

  for (const portion of portions) {
    for (const ing of portion.ingredients) {
      const key = normalizeSearch(ing.name)
      if (!key) continue
      let line = lines.get(key)
      if (!line) {
        line = { name: ing.name.trim(), shop_category: ing.shop_category, dishes: [], amounts: new Map() }
        lines.set(key, line)
      }
      if (!line.dishes.includes(portion.dishName)) line.dishes.push(portion.dishName)

      const unit = ing.unit?.trim() ?? ''
      const known = UNIT_FAMILY[unit.toLocaleLowerCase('tr-TR')]
      const family = known?.family ?? unit.toLocaleLowerCase('tr-TR')
      const amount = line.amounts.get(family) ?? { unit, total: 0, unmeasured: false }
      if (ing.quantity == null) amount.unmeasured = true
      else amount.total += ing.quantity * portion.factor * (known?.multiplier ?? 1)
      line.amounts.set(family, amount)
    }
  }

  const order = (c: ShopCategory) => SHOP_CATEGORIES.indexOf(c)
  return [...lines.entries()]
    .map(([key, line]) => {
      const parts = [...line.amounts.entries()].map(([family, amount]) => formatAmount(family, amount)).filter(Boolean)
      return {
        key,
        name: line.name,
        note: parts.length ? parts.join(' + ') : null,
        shop_category: line.shop_category,
        dishes: line.dishes,
      }
    })
    .sort((a, b) => order(a.shop_category) - order(b.shop_category) || compareTr(a.name, b.name))
}

/** Map.groupBy eski iOS sürümlerinde yok. */
export function groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const item of items) {
    const k = key(item)
    const list = map.get(k)
    if (list) list.push(item)
    else map.set(k, [item])
  }
  return map
}

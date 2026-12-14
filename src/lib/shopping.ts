import type { ShopCategory } from '@/lib/enums'
import { SHOP_CATEGORIES } from '@/lib/enums'
import { compareTr, normalizeSearch } from '@/lib/search'

interface ListItem {
  id: string
  name: string
  shop_category: ShopCategory
  checked_at: string | null
  created_at: string
}

export interface ShoppingGroups<T extends ListItem> {
  /** Alınacaklar, market reyonu sırasıyla */
  pending: { category: ShopCategory; items: T[] }[]
  /** Alınanlar, en son alınan en üstte */
  done: T[]
  pendingCount: number
}

/** Hanenin seçtiği reyon sırası; seçilmemiş reyonlar varsayılan sırayla sona eklenir. */
export function effectiveShopOrder(order: readonly ShopCategory[] | null | undefined): ShopCategory[] {
  const chosen = (order ?? []).filter((c, i, all) => SHOP_CATEGORIES.includes(c) && all.indexOf(c) === i)
  return [...chosen, ...SHOP_CATEGORIES.filter((c) => !chosen.includes(c))]
}

/** Liste ekranı için gruplama: reyonlar marketteki dolaşma sırasında, reyon içinde eklenme sırası. */
export function groupShoppingItems<T extends ListItem>(
  items: readonly T[],
  order?: readonly ShopCategory[] | null,
): ShoppingGroups<T> {
  const byCategory = new Map<ShopCategory, T[]>()
  const done: T[] = []
  for (const item of items) {
    if (item.checked_at) {
      done.push(item)
      continue
    }
    const list = byCategory.get(item.shop_category) ?? []
    list.push(item)
    byCategory.set(item.shop_category, list)
  }
  const pending = effectiveShopOrder(order)
    .filter((c) => byCategory.has(c))
    .map((category) => ({
    category,
    items: byCategory
      .get(category)!
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || compareTr(a.name, b.name)),
  }))
  done.sort((a, b) => b.checked_at!.localeCompare(a.checked_at!))
  return { pending, done, pendingCount: items.length - done.length }
}

const QUANTITY = /^(\d+(?:[.,]\d+)?\s*(?:kg|g|gr|lt|l|ml|adet|paket|kutu|demet|kavanoz|şişe|tane)?)\s+(.+)$/i

/** "2 kg domates" gibi yazılanı ad ve miktara ayırır; miktar yoksa hepsi ad olur. */
export function parseShoppingInput(raw: string): { name: string; note: string | null } {
  const text = raw.trim().replace(/\s+/g, ' ')
  const match = text.match(QUANTITY)
  if (match) return { name: capitalize(match[2]), note: match[1] }
  return { name: capitalize(text), note: null }
}

/** Yazarken: baştaki miktar ("2 kg ") ve aranan ad ("dom") */
export function splitTyped(raw: string): { quantity: string; query: string } {
  const text = raw.trimStart().replace(/\s+/g, ' ')
  const match = text.match(QUANTITY)
  return match ? { quantity: `${match[1]} `, query: match[2] } : { quantity: '', query: text }
}

export interface NameCandidate<C = ShopCategory> {
  name: string
  shop_category: C
  /** kaç kez listeye yazıldı (bu telefonda) */
  count: number
}

/** Yazılana uyan adlar: önce sık yazılanlar, sonra baştan eşleşenler. */
export function matchNames<C>(query: string, candidates: readonly NameCandidate<C>[], limit = 6): NameCandidate<C>[] {
  const q = normalizeSearch(query)
  if (!q) return []
  const seen = new Set<string>()
  return candidates
    .map((c) => ({ c, key: normalizeSearch(c.name) }))
    .filter(({ key }) => key.includes(q) && key !== q)
    .sort(
      (a, b) =>
        b.c.count - a.c.count ||
        Number(b.key.startsWith(q)) - Number(a.key.startsWith(q)) ||
        compareTr(a.c.name, b.c.name),
    )
    .filter(({ key }) => (seen.has(key) ? false : (seen.add(key), true)))
    .slice(0, limit)
    .map(({ c }) => c)
}

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1)
}

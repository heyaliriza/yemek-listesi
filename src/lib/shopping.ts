import type { ShopCategory } from '@/lib/enums'
import { SHOP_CATEGORIES } from '@/lib/enums'
import { compareTr } from '@/lib/search'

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

/** Liste ekranı için gruplama: reyonlar marketteki dolaşma sırasında, reyon içinde eklenme sırası. */
export function groupShoppingItems<T extends ListItem>(items: readonly T[]): ShoppingGroups<T> {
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
  const pending = SHOP_CATEGORIES.filter((c) => byCategory.has(c)).map((category) => ({
    category,
    items: byCategory
      .get(category)!
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || compareTr(a.name, b.name)),
  }))
  done.sort((a, b) => b.checked_at!.localeCompare(a.checked_at!))
  return { pending, done, pendingCount: items.length - done.length }
}

/** "2 kg domates" gibi yazılanı ad ve miktara ayırır; miktar yoksa hepsi ad olur. */
export function parseShoppingInput(raw: string): { name: string; note: string | null } {
  const text = raw.trim().replace(/\s+/g, ' ')
  const match = text.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g|gr|lt|l|ml|adet|paket|kutu|demet|kavanoz|şişe|tane)?)\s+(.+)$/i)
  if (match) return { name: capitalize(match[2]), note: match[1] }
  return { name: capitalize(text), note: null }
}

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1)
}

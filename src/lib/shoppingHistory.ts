import type { ShopCategory } from '@/lib/enums'
import { normalizeSearch } from '@/lib/search'
import type { NameCandidate } from '@/lib/shopping'

/**
 * Bu telefonda listeye en sık yazılanlar (yazarken öneri için).
 * Yalnızca cihazda tutulur; sunucuya gitmez.
 */
const KEY = 'shopping-history'
const MAX = 300

type Stored = Record<string, { name: string; shop_category: ShopCategory; count: number; at: number }>

function read(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Stored
  } catch {
    return {}
  }
}

export function recordAdded(name: string, shop_category: ShopCategory) {
  const data = read()
  const key = normalizeSearch(name)
  const entry = data[key] ?? { name, shop_category, count: 0, at: 0 }
  data[key] = { name, shop_category, count: entry.count + 1, at: Date.now() }
  const trimmed = Object.entries(data)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, MAX)
  localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(trimmed)))
}

export function historyCandidates(): NameCandidate[] {
  return Object.values(read()).map(({ name, shop_category, count }) => ({ name, shop_category, count }))
}

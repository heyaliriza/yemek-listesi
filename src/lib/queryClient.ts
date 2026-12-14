import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { QueryClient, type Query } from '@tanstack/react-query'

const DAY = 24 * 60 * 60 * 1000
export const PERSIST_MAX_AGE = 14 * DAY

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: PERSIST_MAX_AGE,
      retry: 1,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0,
    },
  },
})

/** Çevrimdışı okuma için önbellek telefonda saklanır. */
export const persister = createSyncStoragePersister({
  storage: typeof window === 'undefined' ? undefined : window.localStorage,
  key: 'sofra.cache',
  throttleTime: 1000,
})

/** Saklanacak plan aralığı sayısı: son açılan 2 hafta + Bugün ekranının aralığı */
const PERSISTED_PLAN_RANGES = 3

export function shouldPersistQuery(query: Query): boolean {
  if (query.state.status !== 'success') return false
  const [root] = query.queryKey
  if (root === 'household' || root === 'dishes' || root === 'usage' || root === 'shopping' || root === 'freezer') return true
  if (root !== 'plan') return false
  const recentPlans = queryClient
    .getQueryCache()
    .findAll({ queryKey: ['plan'], predicate: (q) => q.state.status === 'success' })
    .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
    .slice(0, PERSISTED_PLAN_RANGES)
  return recentPlans.includes(query)
}

/** Çıkışta telefondaki tüm veri silinir. */
export function clearLocalData() {
  queryClient.clear()
  persister.removeClient()
}

/** En son başarılı veri çekme zamanı (çevrimdışı şeridi için) */
export function lastSuccessfulFetch(): number | null {
  let latest = 0
  for (const q of queryClient.getQueryCache().getAll()) {
    if (q.state.dataUpdatedAt > latest) latest = q.state.dataUpdatedAt
  }
  return latest || null
}

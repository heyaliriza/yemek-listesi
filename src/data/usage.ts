import { useQuery } from '@tanstack/react-query'
import { useToday } from '@/hooks/useToday'
import type { ISODate } from '@/lib/date'
import { supabase } from '@/lib/supabase'
import { computeUsage, EMPTY_USAGE, type DishUsage, type UsageRow, type UsageStats } from '@/lib/usage'
import { useHousehold } from './household'

const EMPTY_STATS: UsageStats = { byDish: new Map(), recent: [], frequentBySlot: new Map() }

/** Son yapılma, kaç kez, son kullanılanlar, öğüne göre sık seçilenler */
export function useUsage(): UsageStats {
  const { household } = useHousehold()
  const { data } = useQuery({
    queryKey: ['usage', household.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dish_usage')
        .select('dish_id, slot_id, times_made, last_made, times_planned, last_planned_at')
        .eq('household_id', household.id)
      if (error) throw error
      return data as UsageRow[]
    },
    select: (rows) => computeUsage(rows),
  })
  return data ?? EMPTY_STATS
}

export function useDishUsage(dishId: string): DishUsage {
  return useUsage().byDish.get(dishId) ?? EMPTY_USAGE
}

export interface HistoryDay {
  date: ISODate
  /** o gün yazılan "Nasıldı?" notları */
  reviews: string[]
}

/** Bir yemeğin son yapıldığı günler ve notları (yemek detayında) */
export function useDishHistory(dishId: string | undefined, limit = 5) {
  const today = useToday()
  return useQuery({
    queryKey: ['usage', 'history', dishId, today],
    enabled: !!dishId,
    queryFn: async (): Promise<HistoryDay[]> => {
      const { data, error } = await supabase
        .from('plan_entries')
        .select('date, review')
        .eq('dish_id', dishId!)
        .neq('status', 'skipped')
        .is('leftover_of', null)
        .lte('date', today)
        .order('date', { ascending: false })
        .limit(limit * 3)
      if (error) throw error
      const days = new Map<ISODate, string[]>()
      for (const row of data) {
        const reviews = days.get(row.date) ?? []
        if (row.review) reviews.push(row.review)
        days.set(row.date, reviews)
      }
      return [...days.entries()].slice(0, limit).map(([date, reviews]) => ({ date, reviews }))
    },
  })
}

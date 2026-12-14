import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '@/lib/supabase'
import type { PlanEntry } from './types'

// ---------------------------------------------------------------------------
// "Az önce güncellendi" vurgusu: diğer kişinin değiştirdiği girişler kısa süre işaretlenir.
// ---------------------------------------------------------------------------
const HIGHLIGHT_MS = 4000
let highlighted = new Set<string>()
const highlightListeners = new Set<() => void>()

function markRemoteChange(entryId: string) {
  highlighted = new Set(highlighted).add(entryId)
  highlightListeners.forEach((l) => l())
  window.setTimeout(() => {
    highlighted = new Set(highlighted)
    highlighted.delete(entryId)
    highlightListeners.forEach((l) => l())
  }, HIGHLIGHT_MS)
}

export function useHighlightedEntries(): ReadonlySet<string> {
  return useSyncExternalStore(
    (listener) => {
      highlightListeners.add(listener)
      return () => highlightListeners.delete(listener)
    },
    () => highlighted,
    () => highlighted,
  )
}

// ---------------------------------------------------------------------------
// Realtime senkronizasyonu
// ---------------------------------------------------------------------------
/**
 * Diğer telefondaki değişiklikler sayfa yenilemeden görünür.
 * iOS arka planda soketi kapatır: uygulamaya dönülünce veri tazelenir ve kanal yeniden kurulur.
 */
export function useRealtimeSync(householdId: string, myUserId: string) {
  const qc = useQueryClient()

  useEffect(() => {
    let channel: RealtimeChannel | null = null
    let refreshTimer: number | undefined
    let hiddenAt = 0

    const refresh = () => {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => {
        void qc.invalidateQueries({ queryKey: ['plan'] })
        void qc.invalidateQueries({ queryKey: ['usage'] })
      }, 200)
    }

    let shoppingTimer: number | undefined
    const refreshShopping = () => {
      window.clearTimeout(shoppingTimer)
      shoppingTimer = window.setTimeout(() => void qc.invalidateQueries({ queryKey: ['shopping'] }), 150)
    }

    let freezerTimer: number | undefined
    const refreshFreezer = () => {
      window.clearTimeout(freezerTimer)
      freezerTimer = window.setTimeout(() => void qc.invalidateQueries({ queryKey: ['freezer'] }), 150)
    }

    const onEntryChange = (payload: RealtimePostgresChangesPayload<PlanEntry>) => {
      if (payload.eventType !== 'DELETE' && payload.new.updated_by && payload.new.updated_by !== myUserId) {
        markRemoteChange(payload.new.id)
      }
      refresh()
    }

    const filter = `household_id=eq.${householdId}`

    const subscribe = () => {
      channel = supabase
        .channel(`household:${householdId}`)
        .on<PlanEntry>('postgres_changes', { event: 'INSERT', schema: 'public', table: 'plan_entries', filter }, onEntryChange)
        .on<PlanEntry>('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'plan_entries', filter }, onEntryChange)
        // Silme olayları süzgeçle filtrelenemiyor; RLS zaten yalnızca kendi hanemizi okutuyor.
        .on<PlanEntry>('postgres_changes', { event: 'DELETE', schema: 'public', table: 'plan_entries' }, onEntryChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'slot_flags', filter }, refresh)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'shopping_items', filter }, refreshShopping)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'shopping_items', filter }, refreshShopping)
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'shopping_items' }, refreshShopping)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'freezer_items', filter }, refreshFreezer)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'freezer_items', filter }, refreshFreezer)
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'freezer_items' }, refreshFreezer)
        .subscribe((status) => {
          // Bağlantı (yeniden) kurulunca arada kaçan değişiklikleri al.
          if (status === 'SUBSCRIBED') {
            refresh()
            refreshShopping()
            refreshFreezer()
          }
        })
    }

    const resubscribe = () => {
      if (channel) void supabase.removeChannel(channel)
      subscribe()
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        return
      }
      void qc.invalidateQueries()
      if (channel?.state !== 'joined' || Date.now() - hiddenAt > 30_000) resubscribe()
    }

    const onOnline = () => {
      resubscribe()
      void qc.invalidateQueries()
    }

    subscribe()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)

    return () => {
      window.clearTimeout(refreshTimer)
      window.clearTimeout(shoppingTimer)
      window.clearTimeout(freezerTimer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
      if (channel) void supabase.removeChannel(channel)
    }
  }, [qc, householdId, myUserId])
}

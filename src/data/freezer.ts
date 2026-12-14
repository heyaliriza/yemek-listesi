import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useToast } from '@/components/Toast'
import { tr } from '@/i18n/tr'
import { todayISO } from '@/lib/date'
import { takePortion } from '@/lib/freezer'
import { supabase } from '@/lib/supabase'
import { useHousehold } from './household'
import type { FreezerItem } from './types'

export const freezerKey = (householdId: string) => ['freezer', householdId] as const

export function useFreezerItems() {
  const { household } = useHousehold()
  return useQuery({
    queryKey: freezerKey(household.id),
    queryFn: async () => {
      const { data, error } = await supabase.from('freezer_items').select('*').eq('household_id', household.id)
      if (error) throw error
      return data
    },
  })
}

export interface NewFreezerItem {
  name: string
  portions: number | null
  note: string | null
  dish_id: string | null
}

function payload(item: FreezerItem) {
  return {
    id: item.id,
    household_id: item.household_id,
    name: item.name,
    portions: item.portions,
    note: item.note,
    frozen_on: item.frozen_on,
    dish_id: item.dish_id,
  }
}

type Change = { upsert?: FreezerItem[]; remove?: string[] }

export function useFreezerActions() {
  const { household, me } = useHousehold()
  const qc = useQueryClient()
  const toast = useToast()
  const key = freezerKey(household.id)

  const mutation = useMutation({
    mutationFn: async (change: Change) => {
      if (change.upsert?.length) {
        const { error } = await supabase.from('freezer_items').upsert(change.upsert.map(payload))
        if (error) throw error
      }
      if (change.remove?.length) {
        const { error } = await supabase.from('freezer_items').delete().in('id', change.remove)
        if (error) throw error
      }
    },
    onMutate: async (change) => {
      await qc.cancelQueries({ queryKey: key })
      const snapshot = qc.getQueryData<FreezerItem[]>(key)
      const up = new Map((change.upsert ?? []).map((i) => [i.id, i]))
      const rm = new Set(change.remove ?? [])
      qc.setQueryData<FreezerItem[]>(key, (old = []) =>
        old.filter((i) => !up.has(i.id) && !rm.has(i.id)).concat([...up.values()]),
      )
      return { snapshot }
    },
    onError: (_error, _change, context) => {
      qc.setQueryData(key, context?.snapshot)
      toast.error(tr.errors.saveFailed)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  })

  return useMemo(() => {
    const remove = (item: FreezerItem, message: string) => {
      mutation.mutate({ remove: [item.id] })
      toast.show(message, {
        action: { label: tr.common.undo, onClick: () => mutation.mutate({ upsert: [item] }) },
      })
    }

    return {
      add(input: NewFreezerItem) {
        const name = input.name.trim()
        if (!name) return
        const at = new Date().toISOString()
        mutation.mutate({
          upsert: [
            {
              id: crypto.randomUUID(),
              household_id: household.id,
              name,
              portions: input.portions,
              note: input.note?.trim() || null,
              dish_id: input.dish_id,
              frozen_on: todayISO(),
              created_by: me.user_id,
              updated_by: me.user_id,
              created_at: at,
              updated_at: at,
            },
          ],
        })
        toast.show(tr.freezer.added(name))
      },

      /** Bir porsiyon çıkarıldı; son porsiyonsa kayıt silinir (Geri al ile döner). */
      useOne(item: FreezerItem) {
        const left = takePortion(item.portions)
        if (left === null) {
          remove(item, tr.freezer.finished(item.name))
          return
        }
        mutation.mutate({ upsert: [{ ...item, portions: left, updated_by: me.user_id }] })
        toast.show(tr.freezer.usedOne(item.name, left), {
          action: { label: tr.common.undo, onClick: () => mutation.mutate({ upsert: [item] }) },
        })
      },

      remove(item: FreezerItem) {
        remove(item, tr.freezer.removed(item.name))
      },
    }
  }, [household.id, me.user_id, mutation.mutate, toast])
}

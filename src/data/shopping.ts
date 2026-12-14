import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useToast } from '@/components/Toast'
import { tr } from '@/i18n/tr'
import { guessShopCategory } from '@/lib/shopCategory'
import { parseShoppingInput } from '@/lib/shopping'
import { supabase } from '@/lib/supabase'
import { useHousehold } from './household'
import type { DishIngredient, ShoppingItem } from './types'
import type { ShopCategory } from '@/lib/enums'

export const shoppingKey = (householdId: string) => ['shopping', householdId] as const

/** Liste küçük; tamamı telefonda tutulur, markette çekim zayıfken de açılır. */
export function useShoppingItems() {
  const { household } = useHousehold()
  return useQuery({
    queryKey: shoppingKey(household.id),
    queryFn: async () => {
      const { data, error } = await supabase.from('shopping_items').select('*').eq('household_id', household.id)
      if (error) throw error
      return data
    },
  })
}

/** Plandaki yemeklerin malzemeleri tek sorguda (plandan liste oluştururken). */
export function useIngredientsFor(dishIds: readonly string[]) {
  const ids = [...new Set(dishIds)].sort()
  return useQuery({
    queryKey: ['dishes', 'ingredients', ids],
    enabled: ids.length > 0,
    queryFn: async (): Promise<DishIngredient[]> => {
      const { data, error } = await supabase.from('dish_ingredients').select('*').in('dish_id', ids).order('sort_order')
      if (error) throw error
      return data
    },
  })
}

export interface NewShoppingItem {
  name: string
  note: string | null
  shop_category: ShopCategory
}

function payload(item: ShoppingItem) {
  return {
    id: item.id,
    household_id: item.household_id,
    name: item.name,
    note: item.note,
    shop_category: item.shop_category,
    checked_at: item.checked_at,
  }
}

type Change = { upsert?: ShoppingItem[]; remove?: string[] }

export function useShoppingActions() {
  const { household, me } = useHousehold()
  const qc = useQueryClient()
  const toast = useToast()
  const key = shoppingKey(household.id)

  const mutation = useMutation({
    mutationFn: async (change: Change) => {
      if (change.upsert?.length) {
        const { error } = await supabase.from('shopping_items').upsert(change.upsert.map(payload))
        if (error) throw error
      }
      if (change.remove?.length) {
        const { error } = await supabase.from('shopping_items').delete().in('id', change.remove)
        if (error) throw error
      }
    },
    onMutate: async (change) => {
      await qc.cancelQueries({ queryKey: key })
      const snapshot = qc.getQueryData<ShoppingItem[]>(key)
      const up = new Map((change.upsert ?? []).map((i) => [i.id, i]))
      const rm = new Set(change.remove ?? [])
      qc.setQueryData<ShoppingItem[]>(key, (old = []) =>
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
    const current = () => qc.getQueryData<ShoppingItem[]>(key) ?? []

    const build = (input: NewShoppingItem, at: string): ShoppingItem => ({
      id: crypto.randomUUID(),
      household_id: household.id,
      name: input.name,
      note: input.note,
      shop_category: input.shop_category,
      checked_at: null,
      checked_by: null,
      created_by: me.user_id,
      updated_by: me.user_id,
      created_at: at,
      updated_at: at,
    })

    return {
      /** Plandan gelen malzemeleri tek seferde ekler (Geri al ile hepsi gider). */
      addMany(inputs: readonly NewShoppingItem[]) {
        if (!inputs.length) return
        const at = new Date().toISOString()
        const items = inputs.map((input) => build(input, at))
        mutation.mutate({ upsert: items })
        toast.show(tr.shopping.addedMany(items.length), {
          action: { label: tr.common.undo, onClick: () => mutation.mutate({ remove: items.map((i) => i.id) }) },
        })
      },

      /** Yazılanı ekler; "2 kg domates" miktarıyla ayrılır, reyon tahmin edilir. */
      add(raw: string) {
        const { name, note } = parseShoppingInput(raw)
        if (!name) return
        const now = new Date().toISOString()
        const item: ShoppingItem = {
          id: crypto.randomUUID(),
          household_id: household.id,
          name,
          note,
          shop_category: guessShopCategory(name),
          checked_at: null,
          checked_by: null,
          created_by: me.user_id,
          updated_by: me.user_id,
          created_at: now,
          updated_at: now,
        }
        mutation.mutate({ upsert: [item] })
      },

      toggle(item: ShoppingItem) {
        const checked = !item.checked_at
        mutation.mutate({
          upsert: [
            {
              ...item,
              checked_at: checked ? new Date().toISOString() : null,
              checked_by: checked ? me.user_id : null,
              updated_by: me.user_id,
            },
          ],
        })
      },

      remove(item: ShoppingItem) {
        mutation.mutate({ remove: [item.id] })
        toast.show(tr.shopping.removed(item.name), {
          action: { label: tr.common.undo, onClick: () => mutation.mutate({ upsert: [item] }) },
        })
      },

      /** Alınanları listeden kaldırır (Geri al ile geri gelir). */
      clearDone() {
        const done = current().filter((i) => i.checked_at)
        if (!done.length) return
        mutation.mutate({ remove: done.map((i) => i.id) })
        toast.show(tr.shopping.cleared(done.length), {
          action: { label: tr.common.undo, onClick: () => mutation.mutate({ upsert: done }) },
        })
      },
    }
  }, [household.id, me.user_id, mutation.mutate, qc, toast])
}

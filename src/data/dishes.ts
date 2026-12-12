import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useToast } from '@/components/Toast'
import { tr } from '@/i18n/tr'
import type { Course, Protein, ShopCategory } from '@/lib/enums'
import { compareTr } from '@/lib/search'
import { supabase } from '@/lib/supabase'
import { useHousehold } from './household'
import type { Dish, DishIngredient, DishWithIngredients } from './types'

export const dishesKey = (householdId: string) => ['dishes', householdId] as const
export const dishKey = (dishId: string) => ['dishes', 'detail', dishId] as const

/** Tüm kütüphane (arşivliler dahil) telefonda tutulur: arama anında ve çevrimdışı da çalışır. */
export function useDishes() {
  const { household } = useHousehold()
  return useQuery({
    queryKey: dishesKey(household.id),
    queryFn: async () => {
      const { data, error } = await supabase.from('dishes').select('*').eq('household_id', household.id)
      if (error) throw error
      return data.sort((a, b) => compareTr(a.name, b.name))
    },
  })
}

export function useDishMap(): Map<string, Dish> {
  const { data } = useDishes()
  return useMemo(() => new Map((data ?? []).map((d) => [d.id, d])), [data])
}

export function useDish(dishId: string | undefined) {
  return useQuery({
    queryKey: dishKey(dishId ?? ''),
    enabled: !!dishId,
    queryFn: async (): Promise<DishWithIngredients | null> => {
      const { data, error } = await supabase
        .from('dishes')
        .select('*, dish_ingredients(*)')
        .eq('id', dishId!)
        .order('sort_order', { referencedTable: 'dish_ingredients' })
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

export interface IngredientInput {
  name: string
  quantity: number | null
  unit: string | null
  shop_category: ShopCategory
  is_estimate: boolean
}

export interface DishInput {
  name: string
  course: Course
  protein: Protein | null
  tags: string[]
  prep_minutes: number | null
  cook_minutes: number | null
  default_servings: number
  prep_ahead_text: string | null
  prep_ahead_hours: number | null
  recipe_notes: string | null
  recipe_url: string | null
}

export class DuplicateDishError extends Error {
  constructor() {
    super(tr.dishForm.duplicateName)
  }
}

const isUniqueViolation = (error: { code?: string } | null) => error?.code === '23505'

export function useDishActions() {
  const qc = useQueryClient()
  const toast = useToast()
  const { household } = useHousehold()
  const listKey = dishesKey(household.id)

  const invalidate = (dishId?: string) => {
    void qc.invalidateQueries({ queryKey: listKey })
    if (dishId) void qc.invalidateQueries({ queryKey: dishKey(dishId) })
  }

  const patchList = (dishId: string, patch: Partial<Dish>) =>
    qc.setQueryData<Dish[]>(listKey, (old) => old?.map((d) => (d.id === dishId ? { ...d, ...patch } : d)))

  const toggle = useMutation({
    mutationFn: async ({ dish, patch }: { dish: Dish; patch: Pick<Partial<Dish>, 'is_favorite' | 'archived'> }) => {
      const { error } = await supabase.from('dishes').update(patch).eq('id', dish.id)
      if (error) throw error
    },
    onMutate: async ({ dish, patch }) => {
      await qc.cancelQueries({ queryKey: listKey })
      const previous = qc.getQueryData<Dish[]>(listKey)
      patchList(dish.id, patch)
      qc.setQueryData<DishWithIngredients | null>(dishKey(dish.id), (old) => (old ? { ...old, ...patch } : old))
      return { previous }
    },
    onError: (_e, { dish }, result) => {
      qc.setQueryData(listKey, result?.previous)
      invalidate(dish.id)
      toast.error(tr.errors.saveFailed)
    },
    onSettled: (_d, _e, { dish }) => invalidate(dish.id),
  })

  async function replaceIngredients(dishId: string, ingredients: IngredientInput[]) {
    const { error: deleteError } = await supabase.from('dish_ingredients').delete().eq('dish_id', dishId)
    if (deleteError) throw deleteError
    if (!ingredients.length) return
    const { error } = await supabase.from('dish_ingredients').insert(
      ingredients.map((ing, index) => ({
        household_id: household.id,
        dish_id: dishId,
        name: ing.name.trim(),
        quantity: ing.quantity,
        unit: ing.unit?.trim() || null,
        shop_category: ing.shop_category,
        is_estimate: ing.is_estimate,
        sort_order: index,
      })),
    )
    if (error) throw error
  }

  return {
    toggleFavorite(dish: Dish) {
      toggle.mutate({ dish, patch: { is_favorite: !dish.is_favorite } })
    },

    setArchived(dish: Dish, archived: boolean) {
      toggle.mutate({ dish, patch: { archived } })
      toast.show(archived ? tr.library.archived : tr.library.unarchived, {
        action: { label: tr.common.undo, onClick: () => toggle.mutate({ dish, patch: { archived: !archived } }) },
      })
    },

    /** Yeni yemek; aynı ad varsa DuplicateDishError */
    async createDish(input: DishInput, ingredients: IngredientInput[] = []): Promise<Dish> {
      const { data, error } = await supabase
        .from('dishes')
        .insert({ ...input, name: input.name.trim(), household_id: household.id })
        .select()
        .single()
      if (isUniqueViolation(error)) throw new DuplicateDishError()
      if (error) throw error
      if (ingredients.length) await replaceIngredients(data.id, ingredients)
      qc.setQueryData<Dish[]>(listKey, (old) => (old ? [...old, data].sort((a, b) => compareTr(a.name, b.name)) : old))
      invalidate(data.id)
      return data
    },

    async updateDish(dishId: string, input: DishInput, ingredients: IngredientInput[]): Promise<void> {
      const { error } = await supabase
        .from('dishes')
        .update({ ...input, name: input.name.trim() })
        .eq('id', dishId)
      if (isUniqueViolation(error)) throw new DuplicateDishError()
      if (error) throw error
      await replaceIngredients(dishId, ingredients)
      invalidate(dishId)
    },
  }
}

export type { DishIngredient }

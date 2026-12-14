import type { Database } from '@/types/database'

type Tables = Database['public']['Tables']

export type Household = Tables['households']['Row']
export type Member = Tables['household_members']['Row']
export type MealSlot = Tables['meal_slots']['Row']
export type Dish = Tables['dishes']['Row']
export type DishInsert = Tables['dishes']['Insert']
export type DishIngredient = Tables['dish_ingredients']['Row']
export type PlanEntry = Tables['plan_entries']['Row']
export type SlotFlag = Tables['slot_flags']['Row']

export interface DishWithIngredients extends Dish {
  dish_ingredients: DishIngredient[]
}
export type ShoppingItem = Tables['shopping_items']['Row']
export type FreezerItem = Tables['freezer_items']['Row']

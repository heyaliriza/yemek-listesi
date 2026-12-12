import { useQuery } from '@tanstack/react-query'
import { createContext, use, useEffect, useMemo, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ErrorState, Splash } from '@/components/States'
import { signOut } from '@/features/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import type { Household, MealSlot, Member } from './types'

export interface HouseholdData {
  household: Household
  me: Member
  members: Member[]
  slots: MealSlot[]
}

export interface HouseholdValue extends HouseholdData {
  activeSlots: MealSlot[]
  isPlanner: boolean
  memberById: Map<string, Member>
  slotById: Map<string, MealSlot>
}

export const householdKey = (userId: string) => ['household', userId] as const

/** Üyelik yoksa null döner: istemci tarafındaki erişim kontrolü (asıl koruma RLS'te). */
async function fetchHousehold(userId: string): Promise<HouseholdData | null> {
  const { data: memberships, error } = await supabase
    .from('household_members')
    .select('*')
    .eq('user_id', userId)
    .limit(1)
  if (error) throw error
  const me = memberships[0]
  if (!me) return null

  const [household, members, slots] = await Promise.all([
    supabase.from('households').select('*').eq('id', me.household_id).single(),
    supabase.from('household_members').select('*').eq('household_id', me.household_id),
    supabase.from('meal_slots').select('*').eq('household_id', me.household_id).order('sort_order'),
  ])
  if (household.error) throw household.error
  if (members.error) throw members.error
  if (slots.error) throw slots.error

  return { household: household.data, me, members: members.data, slots: slots.data }
}

const HouseholdContext = createContext<HouseholdValue | null>(null)

export function HouseholdProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const navigate = useNavigate()
  const query = useQuery({ queryKey: householdKey(userId), queryFn: () => fetchHousehold(userId) })

  useEffect(() => {
    if (query.data === null) {
      void signOut().then(() => navigate('/giris', { replace: true, state: { error: 'noAccess' } }))
    }
  }, [query.data, navigate])

  const value = useMemo<HouseholdValue | null>(() => {
    if (!query.data) return null
    const { me, members, slots } = query.data
    return {
      ...query.data,
      activeSlots: slots.filter((s) => s.is_active),
      isPlanner: me.role === 'planner',
      memberById: new Map(members.map((m) => [m.user_id, m])),
      slotById: new Map(slots.map((s) => [s.id, s])),
    }
  }, [query.data])

  if (value) return <HouseholdContext value={value}>{children}</HouseholdContext>
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  return <Splash />
}

export function useHousehold(): HouseholdValue {
  const value = use(HouseholdContext)
  if (!value) throw new Error('useHousehold, HouseholdProvider içinde kullanılmalı')
  return value
}

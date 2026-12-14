import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useToast } from '@/components/Toast'
import { tr } from '@/i18n/tr'
import { addDaysISO, type ISODate } from '@/lib/date'
import type { Course, SlotFlagKind } from '@/lib/enums'
import { supabase } from '@/lib/supabase'
import { useHousehold } from './household'
import type { PlanEntry, SlotFlag } from './types'

export interface PlanRange {
  from: ISODate
  to: ISODate
  entries: PlanEntry[]
  flags: SlotFlag[]
}

export const planKey = (householdId: string, from: ISODate, to: ISODate) => ['plan', householdId, from, to] as const

export async function fetchPlan(householdId: string, from: ISODate, to: ISODate): Promise<PlanRange> {
  const [entries, flags] = await Promise.all([
    supabase.from('plan_entries').select('*').eq('household_id', householdId).gte('date', from).lte('date', to),
    supabase.from('slot_flags').select('*').eq('household_id', householdId).gte('date', from).lte('date', to),
  ])
  if (entries.error) throw entries.error
  if (flags.error) throw flags.error
  return { from, to, entries: entries.data, flags: flags.data }
}

export function usePlanRange(from: ISODate, to: ISODate) {
  const { household } = useHousehold()
  return useQuery({
    queryKey: planKey(household.id, from, to),
    queryFn: () => fetchPlan(household.id, from, to),
  })
}

// ---------------------------------------------------------------------------
// Önbellek yardımcıları (iyimser güncelleme için)
// ---------------------------------------------------------------------------
interface PlanPatch {
  upsertEntries?: PlanEntry[]
  removeEntryIds?: string[]
  upsertFlags?: SlotFlag[]
  removeFlagIds?: string[]
}

/** Önbellekteki tüm plan aralıklarına aynı değişikliği uygular (aralık dışına düşenler çıkar). */
function patchPlanCaches(qc: QueryClient, patch: PlanPatch) {
  const upE = new Map((patch.upsertEntries ?? []).map((e) => [e.id, e]))
  const rmE = new Set(patch.removeEntryIds ?? [])
  const upF = new Map((patch.upsertFlags ?? []).map((f) => [f.id, f]))
  const rmF = new Set(patch.removeFlagIds ?? [])

  qc.setQueriesData<PlanRange>({ queryKey: ['plan'] }, (old) => {
    if (!old) return old
    const inRange = (d: ISODate) => d >= old.from && d <= old.to
    return {
      ...old,
      entries: old.entries
        .filter((e) => !rmE.has(e.id) && !upE.has(e.id))
        .concat([...upE.values()].filter((e) => inRange(e.date))),
      flags: old.flags
        .filter((f) => !rmF.has(f.id) && !upF.has(f.id))
        .concat([...upF.values()].filter((f) => inRange(f.date))),
    }
  })
}

function cachedRanges(qc: QueryClient): PlanRange[] {
  return qc
    .getQueriesData<PlanRange>({ queryKey: ['plan'] })
    .map(([, data]) => data)
    .filter((d): d is PlanRange => !!d)
}

function cachedEntriesAt(qc: QueryClient, date: ISODate, slotId: string): PlanEntry[] {
  const byId = new Map<string, PlanEntry>()
  for (const range of cachedRanges(qc)) {
    for (const e of range.entries) if (e.date === date && e.slot_id === slotId) byId.set(e.id, e)
  }
  return [...byId.values()]
}

function cachedFlagsAt(qc: QueryClient, date: ISODate, slotId: string): SlotFlag[] {
  const byId = new Map<string, SlotFlag>()
  for (const range of cachedRanges(qc)) {
    for (const f of range.flags) if (f.date === date && f.slot_id === slotId) byId.set(f.id, f)
  }
  return [...byId.values()]
}

/** Veritabanına gönderilen alanlar (zaman damgaları ve kim yaptı bilgisi trigger ile dolar) */
function entryPayload(e: PlanEntry) {
  return {
    id: e.id,
    household_id: e.household_id,
    date: e.date,
    slot_id: e.slot_id,
    dish_id: e.dish_id,
    free_text: e.free_text,
    course: e.course,
    sort_order: e.sort_order,
    servings: e.servings,
    cook_user_id: e.cook_user_id,
    status: e.status,
    leftover_of: e.leftover_of,
    note: e.note,
    review: e.review,
  }
}

function flagPayload(f: SlotFlag) {
  return {
    id: f.id,
    household_id: f.household_id,
    date: f.date,
    slot_id: f.slot_id,
    kind: f.kind,
    guests_count: f.guests_count,
    note: f.note,
  }
}

function useOptimisticPlanMutation<V>(options: {
  mutationFn: (variables: V) => Promise<void>
  patch: (variables: V) => PlanPatch
}) {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: options.mutationFn,
    onMutate: async (variables: V) => {
      await qc.cancelQueries({ queryKey: ['plan'] })
      const snapshot = qc.getQueriesData<PlanRange>({ queryKey: ['plan'] })
      patchPlanCaches(qc, options.patch(variables))
      return { snapshot }
    },
    onError: (_error, _variables, result) => {
      result?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data))
      toast.error(tr.errors.saveFailed)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['plan'] })
      void qc.invalidateQueries({ queryKey: ['usage'] })
    },
  })
}

// ---------------------------------------------------------------------------
// Plan eylemleri
// ---------------------------------------------------------------------------
export interface NewEntryInput {
  date: ISODate
  slot_id: string
  dish_id?: string | null
  free_text?: string | null
  course: Course
  servings?: number | null
  cook_user_id?: string | null
  note?: string | null
  leftover_of?: string | null
}

export type EntryPatch = Partial<
  Pick<PlanEntry, 'date' | 'slot_id' | 'servings' | 'cook_user_id' | 'note' | 'review' | 'status' | 'sort_order' | 'course'>
>

export interface FlagInput {
  kind: SlotFlagKind
  guests_count?: number | null
}

export function usePlanActions() {
  const qc = useQueryClient()
  const toast = useToast()
  const { household, me, slots } = useHousehold()

  const insert = useOptimisticPlanMutation<PlanEntry[]>({
    mutationFn: async (rows) => {
      const { error } = await supabase.from('plan_entries').insert(rows.map(entryPayload))
      if (error) throw error
    },
    patch: (rows) => ({ upsertEntries: rows }),
  })

  const update = useOptimisticPlanMutation<PlanEntry>({
    mutationFn: async (row) => {
      const { id, household_id: _h, ...fields } = entryPayload(row)
      const { error } = await supabase.from('plan_entries').update(fields).eq('id', id)
      if (error) throw error
    },
    patch: (row) => ({ upsertEntries: [row] }),
  })

  const remove = useOptimisticPlanMutation<PlanEntry[]>({
    mutationFn: async (rows) => {
      const { error } = await supabase
        .from('plan_entries')
        .delete()
        .in(
          'id',
          rows.map((r) => r.id),
        )
      if (error) throw error
    },
    patch: (rows) => ({ removeEntryIds: rows.map((r) => r.id) }),
  })

  const flags = useOptimisticPlanMutation<{ upsert: SlotFlag[]; remove: SlotFlag[] }>({
    mutationFn: async ({ upsert, remove: removed }) => {
      if (removed.length) {
        const { error } = await supabase
          .from('slot_flags')
          .delete()
          .in(
            'id',
            removed.map((f) => f.id),
          )
        if (error) throw error
      }
      if (upsert.length) {
        const { error } = await supabase
          .from('slot_flags')
          .upsert(upsert.map(flagPayload), { onConflict: 'household_id,date,slot_id,kind' })
        if (error) throw error
      }
    },
    patch: ({ upsert, remove: removed }) => ({ upsertFlags: upsert, removeFlagIds: removed.map((f) => f.id) }),
  })

  return useMemo(() => {
    const now = () => new Date().toISOString()

    const nextSortOrder = (date: ISODate, slotId: string) =>
      cachedEntriesAt(qc, date, slotId).reduce((max, e) => Math.max(max, e.sort_order), -1) + 1

    const buildRows = (inputs: NewEntryInput[]): PlanEntry[] => {
      const offsets = new Map<string, number>()
      return inputs.map((input) => {
        const key = `${input.date}|${input.slot_id}`
        const offset = offsets.get(key) ?? nextSortOrder(input.date, input.slot_id)
        offsets.set(key, offset + 1)
        const timestamp = now()
        return {
          id: crypto.randomUUID(),
          household_id: household.id,
          date: input.date,
          slot_id: input.slot_id,
          dish_id: input.dish_id ?? null,
          free_text: input.dish_id ? null : (input.free_text?.trim() ?? null),
          course: input.course,
          sort_order: offset,
          servings: input.servings ?? null,
          cook_user_id: input.cook_user_id ?? null,
          status: 'planned',
          leftover_of: input.leftover_of ?? null,
          note: input.note?.trim() || null,
          review: null,
          created_by: me.user_id,
          updated_by: me.user_id,
          created_at: timestamp,
          updated_at: timestamp,
        }
      })
    }

    const withPatch = (entry: PlanEntry, patch: EntryPatch): PlanEntry => ({
      ...entry,
      ...patch,
      updated_by: me.user_id,
      updated_at: now(),
    })

    // Öğle kapalıysa kalan yemek aynı öğüne (ör. ertesi akşam) yazılır; kapalı öğüne yazılırsa görünmez olur.
    const lunchSlot = () => slots.find((s) => s.key === 'ogle' && s.is_active)

    return {
      addEntries(inputs: NewEntryInput[]) {
        const rows = buildRows(inputs)
        insert.mutate(rows)
        return rows
      },

      /** Toplu ekleme (haftayı kopyala); "Geri al" eklenenlerin hepsini siler. */
      addEntriesWithUndo(inputs: NewEntryInput[], message: string) {
        if (!inputs.length) return
        const rows = buildRows(inputs)
        const done = insert.mutateAsync(rows).catch(() => undefined)
        toast.show(message, {
          action: { label: tr.common.undo, onClick: () => void done.then(() => remove.mutate(rows)) },
        })
      },

      updateEntry(entry: PlanEntry, patch: EntryPatch) {
        update.mutate(withPatch(entry, patch))
      },

      /** Siler ve 5 saniyelik "Geri al" gösterir. */
      deleteEntries(rows: PlanEntry[], message: string = tr.entry.deleted) {
        if (!rows.length) return
        const done = remove.mutateAsync(rows).catch(() => undefined)
        toast.show(message, {
          action: {
            label: tr.common.undo,
            onClick: () => void done.then(() => insert.mutate(rows)),
          },
        })
      },

      moveEntry(entry: PlanEntry, date: ISODate, slotId: string) {
        if (entry.date === date && entry.slot_id === slotId) return
        const moved = withPatch(entry, { date, slot_id: slotId, sort_order: nextSortOrder(date, slotId) })
        const done = update.mutateAsync(moved).catch(() => undefined)
        toast.show(tr.entry.moved, {
          action: {
            label: tr.common.undo,
            onClick: () => void done.then(() => update.mutate(withPatch(moved, entry))),
          },
        })
      },

      copyEntry(entry: PlanEntry, date: ISODate, slotId: string) {
        buildAndInsertCopy(entry, date, slotId)
        toast.show(tr.entry.copied)
      },

      /** "Dünden kalan": ertesi günün öğle öğününe bağlantılı giriş */
      addLeftover(entry: PlanEntry) {
        const slot = lunchSlot() ?? slots.find((s) => s.id === entry.slot_id && s.is_active)
        if (!slot) return
        insert.mutate(
          buildRows([
            {
              date: addDaysISO(entry.date, 1),
              slot_id: slot.id,
              dish_id: entry.dish_id,
              free_text: entry.free_text,
              course: entry.course,
              leftover_of: entry.id,
            },
          ]),
        )
        toast.show(tr.entry.leftoverAdded(slot.label))
      },

      /** Öğün rozetlerini verilen listeye eşitler (Dışarıda ve Sipariş birbirini dışlar). */
      setSlotFlags(date: ISODate, slotId: string, next: FlagInput[]) {
        const current = cachedFlagsAt(qc, date, slotId)
        const timestamp = now()
        const upsert = next.map<SlotFlag>((input) => {
          const existing = current.find((f) => f.kind === input.kind)
          return {
            id: existing?.id ?? crypto.randomUUID(),
            household_id: household.id,
            date,
            slot_id: slotId,
            kind: input.kind,
            guests_count: input.kind === 'guests' ? (input.guests_count ?? null) : null,
            note: existing?.note ?? null,
            created_by: existing?.created_by ?? me.user_id,
            updated_by: me.user_id,
            created_at: existing?.created_at ?? timestamp,
            updated_at: timestamp,
          }
        })
        const removed = current.filter((f) => !next.some((n) => n.kind === f.kind))
        flags.mutate({ upsert, remove: removed })
      },
    }

    function buildAndInsertCopy(entry: PlanEntry, date: ISODate, slotId: string) {
      insert.mutate(
        buildRows([
          {
            date,
            slot_id: slotId,
            dish_id: entry.dish_id,
            free_text: entry.free_text,
            course: entry.course,
            servings: entry.servings,
            cook_user_id: entry.cook_user_id,
            note: entry.note,
          },
        ]),
      )
    }
  }, [qc, toast, household.id, me.user_id, slots, insert, update, remove, flags])
}

export type PlanActions = ReturnType<typeof usePlanActions>

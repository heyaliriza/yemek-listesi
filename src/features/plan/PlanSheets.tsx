import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePlanActions, type PlanActions } from '@/data/plan'
import type { PlanEntry } from '@/data/types'
import type { ISODate } from '@/lib/date'
import { isIOS } from '@/lib/platform'
import { AddDishSheet } from './AddDishSheet'
import { EntryActionsSheet } from './EntryActionsSheet'
import { SlotFlagsSheet } from './SlotFlagsSheet'

type SheetState =
  | { kind: 'add'; date: ISODate; slotId: string; seq: number }
  | { kind: 'entry'; entry: PlanEntry; seq: number }
  | { kind: 'flags'; date: ISODate; slotId: string; seq: number }

interface PlanSheetsApi {
  openAdd: (date: ISODate, slotId: string) => void
  openEntry: (entry: PlanEntry) => void
  openFlags: (date: ISODate, slotId: string) => void
  actions: PlanActions
}

const PlanSheetsContext = createContext<PlanSheetsApi | null>(null)

/**
 * Plan panellerini (yemek ekle, yemek menüsü, öğün durumu) tek yerde tutar.
 * Böylece Bugün ve Hafta ekranları aynı panelleri kullanır ve eylemler panel kapansa da tamamlanır.
 */
export function PlanSheetsProvider({ children }: { children: ReactNode }) {
  const actions = usePlanActions()
  const [state, setState] = useState<SheetState | null>(null)
  const [open, setOpen] = useState(false)
  const seq = useRef(0)
  const keyboardPrimer = useRef<HTMLInputElement>(null)

  const show = useCallback((next: SheetState) => {
    setState(next)
    setOpen(true)
  }, [])

  const api = useMemo<PlanSheetsApi>(
    () => ({
      openAdd: (date, slotId) => {
        // iOS klavyeyi yalnızca dokunuşla aynı anda odaklanan alan için açar:
        // gizli bir alana hemen odaklan, panel açılınca odak arama kutusuna geçer.
        if (isIOS()) keyboardPrimer.current?.focus({ preventScroll: true })
        show({ kind: 'add', date, slotId, seq: ++seq.current })
      },
      openEntry: (entry) => show({ kind: 'entry', entry, seq: ++seq.current }),
      openFlags: (date, slotId) => show({ kind: 'flags', date, slotId, seq: ++seq.current }),
      actions,
    }),
    [actions, show],
  )

  const close = useCallback(() => setOpen(false), [])

  return (
    <PlanSheetsContext value={api}>
      {children}
      <input
        ref={keyboardPrimer}
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none fixed top-0 left-0 h-px w-px opacity-0"
      />
      {state?.kind === 'add' && (
        <AddDishSheet key={state.seq} open={open} onClose={close} date={state.date} slotId={state.slotId} />
      )}
      {state?.kind === 'entry' && (
        <EntryActionsSheet key={state.seq} open={open} onClose={close} entry={state.entry} />
      )}
      {state?.kind === 'flags' && (
        <SlotFlagsSheet key={state.seq} open={open} onClose={close} date={state.date} slotId={state.slotId} />
      )}
    </PlanSheetsContext>
  )
}

export function usePlanSheets(): PlanSheetsApi {
  const api = use(PlanSheetsContext)
  if (!api) throw new Error('usePlanSheets, PlanSheetsProvider içinde kullanılmalı')
  return api
}

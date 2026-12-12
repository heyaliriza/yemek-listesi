import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { chip, ui } from '@/components/ui'
import { useHousehold } from '@/data/household'
import type { FlagInput, PlanRange } from '@/data/plan'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { formatDayLong, type ISODate } from '@/lib/date'
import { FLAG_EMOJI, type SlotFlagKind } from '@/lib/enums'
import { ServingsStepper } from './fields'
import { usePlanSheets } from './PlanSheets'

type Where = 'home' | Extract<SlotFlagKind, 'eating_out' | 'takeaway'>

/** Öğün durumu: Evde / Dışarıda / Sipariş + Misafir (kişi sayısı) */
export function SlotFlagsSheet({
  open,
  onClose,
  date,
  slotId,
}: {
  open: boolean
  onClose: () => void
  date: ISODate
  slotId: string
}) {
  const qc = useQueryClient()
  const { actions } = usePlanSheets()
  const { slotById } = useHousehold()
  const online = useOnline()

  const current = (() => {
    for (const [, range] of qc.getQueriesData<PlanRange>({ queryKey: ['plan'] })) {
      const flags = range?.flags.filter((f) => f.date === date && f.slot_id === slotId)
      if (flags?.length) return flags
    }
    return []
  })()

  const [where, setWhere] = useState<Where>(
    current.find((f) => f.kind === 'eating_out') ? 'eating_out' : current.find((f) => f.kind === 'takeaway') ? 'takeaway' : 'home',
  )
  const guestFlag = current.find((f) => f.kind === 'guests')
  const [guests, setGuests] = useState(!!guestFlag)
  const [guestCount, setGuestCount] = useState<number | null>(guestFlag?.guests_count ?? null)

  const save = () => {
    const next: FlagInput[] = []
    if (where !== 'home') next.push({ kind: where })
    if (guests) next.push({ kind: 'guests', guests_count: guestCount ?? 2 })
    actions.setSlotFlags(date, slotId, next)
    onClose()
  }

  const options: [Where, string][] = [
    ['home', `🏠 ${tr.slot.noFlag}`],
    ['eating_out', `${FLAG_EMOJI.eating_out} ${tr.enums.flag.eating_out}`],
    ['takeaway', `${FLAG_EMOJI.takeaway} ${tr.enums.flag.takeaway}`],
  ]

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`${slotById.get(slotId)?.label ?? ''} · ${tr.slot.flagsTitle}`}
      footer={
        <button type="button" className={cn(ui.btnPrimary, 'w-full')} disabled={!online} onClick={save}>
          {tr.common.save}
        </button>
      }
    >
      <p className="mb-3 text-sm text-muted">{formatDayLong(date)}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={where === value}
            className={chip(where === value)}
            onClick={() => setWhere(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="mt-5 flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          className="size-5 accent-[var(--accent)]"
          checked={guests}
          onChange={(e) => setGuests(e.target.checked)}
        />
        <span>
          {FLAG_EMOJI.guests} {tr.enums.flag.guests}
        </span>
      </label>
      {guests && (
        <div className="mt-2">
          <p className={ui.label}>{tr.slot.guestsCount}</p>
          <ServingsStepper value={guestCount} onChange={setGuestCount} placeholder={2} />
        </div>
      )}
    </Sheet>
  )
}

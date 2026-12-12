import { chip } from '@/components/ui'
import { useHousehold } from '@/data/household'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { formatWeekdayShort, type ISODate } from '@/lib/date'

export interface DaySlot {
  date: ISODate
  slotId: string
}

/** İki haftalık gün ızgarası + öğün seçimi (Taşı, Kopyala, Planla) */
export function DaySlotPicker({
  days,
  value,
  onChange,
}: {
  days: ISODate[]
  value: DaySlot
  onChange: (value: DaySlot) => void
}) {
  const { activeSlots } = useHousehold()
  const today = useToday()

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-muted">{tr.planSheet.day}</legend>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((date) => {
            const selected = date === value.date
            return (
              <button
                key={date}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ ...value, date })}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center rounded-xl border text-xs transition',
                  selected ? 'border-accent bg-accent text-on-accent' : 'border-line active:bg-surface-2',
                  !selected && date === today && 'border-accent text-accent',
                  date < today && !selected && 'opacity-60',
                )}
              >
                <span>{formatWeekdayShort(date)}</span>
                <span className="text-base font-semibold">{Number(date.slice(8))}</span>
              </button>
            )
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-muted">{tr.planSheet.slot}</legend>
        <div className="flex flex-wrap gap-2">
          {activeSlots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              aria-pressed={slot.id === value.slotId}
              className={chip(slot.id === value.slotId)}
              onClick={() => onChange({ ...value, slotId: slot.id })}
            >
              {slot.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

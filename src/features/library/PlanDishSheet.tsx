import { useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { useToast } from '@/components/Toast'
import { ui } from '@/components/ui'
import { useHousehold } from '@/data/household'
import type { Dish } from '@/data/types'
import { DaySlotPicker, type DaySlot } from '@/features/plan/DaySlotPicker'
import { usePlanSheets } from '@/features/plan/PlanSheets'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { addDaysISO, weekStartISO } from '@/lib/date'

/** Kütüphaneden "Planla": gün ve öğün seç, ekle */
export function PlanDishSheet({ dish, open, onClose }: { dish: Dish; open: boolean; onClose: () => void }) {
  const { activeSlots } = useHousehold()
  const { actions } = usePlanSheets()
  const today = useToday()
  const online = useOnline()
  const toast = useToast()

  const defaultSlot =
    (dish.course === 'kahvaltilik' ? activeSlots.find((s) => s.key === 'kahvalti') : activeSlots.find((s) => s.key === 'aksam')) ??
    activeSlots[0]
  const [target, setTarget] = useState<DaySlot>({ date: today, slotId: defaultSlot?.id ?? '' })
  const weekStart = weekStartISO(today)
  const days = Array.from({ length: 14 }, (_, i) => addDaysISO(weekStart, i))

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`${tr.planSheet.title}: ${dish.name}`}
      footer={
        <button
          type="button"
          className={cn(ui.btnPrimary, 'w-full')}
          disabled={!online || !target.slotId}
          onClick={() => {
            actions.addEntries([{ date: target.date, slot_id: target.slotId, dish_id: dish.id, course: dish.course }])
            toast.show(tr.planSheet.added)
            onClose()
          }}
        >
          {tr.common.add}
        </button>
      }
    >
      <DaySlotPicker days={days} value={target} onChange={setTarget} />
    </Sheet>
  )
}

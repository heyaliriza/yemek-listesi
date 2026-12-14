import { useQueries } from '@tanstack/react-query'
import { Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Skeleton } from '@/components/States'
import { chip, ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import { fetchPlan, planKey, type PlanRange } from '@/data/plan'
import { usePlanSheets } from '@/features/plan/PlanSheets'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { countCopyable, dayOrder, planWeekCopy, type CopyOrder } from '@/lib/copyWeek'
import { addDaysISO, formatWeekdayShort, formatWeekRange, type ISODate } from '@/lib/date'
import type { Course } from '@/lib/enums'

const WEEKS_BACK = 4
const ORDERS: CopyOrder[] = ['same', 'reverse', 'shuffle']

/** Geçmiş 4 haftadan birini seçip bu haftanın boş öğünlerine kopyalar. */
export function CopyWeekSheet({
  open,
  onClose,
  weekStart,
  target,
}: {
  open: boolean
  onClose: () => void
  weekStart: ISODate
  target: PlanRange
}) {
  const { household, activeSlots } = useHousehold()
  const { actions } = usePlanSheets()
  const dishMap = useDishMap()
  const online = useOnline()
  const activeIds = activeSlots.map((s) => s.id)

  const starts = Array.from({ length: WEEKS_BACK }, (_, i) => addDaysISO(weekStart, -7 * (i + 1)))
  const weeks = useQueries({
    queries: starts.map((from) => {
      const to = addDaysISO(from, 6)
      return { queryKey: planKey(household.id, from, to), queryFn: () => fetchPlan(household.id, from, to) }
    }),
  })
  const firstWithFood = weeks.findIndex((w) => w.data && countCopyable(w.data.entries, activeIds) > 0)
  const [picked, setPicked] = useState<number | null>(null)
  const choice = picked ?? (firstWithFood >= 0 ? firstWithFood : null)
  const source = choice != null ? weeks[choice]?.data : undefined
  const [order, setOrder] = useState<CopyOrder>('same')
  const [days, setDays] = useState(() => dayOrder('same'))
  const pickOrder = (next: CopyOrder) => {
    setOrder(next)
    setDays(dayOrder(next))
  }

  const plan = useMemo(
    () =>
      source
        ? planWeekCopy({
            source: source.entries,
            sourceStart: source.from,
            targetStart: weekStart,
            targetEntries: target.entries,
            targetFlags: target.flags,
            activeSlotIds: activeSlots.map((s) => s.id),
            days,
          })
        : null,
    [source, weekStart, target, activeSlots, days],
  )

  // Hedef haftada gün gün ne yazılacak
  const preview = useMemo(() => {
    const byDay = new Map<string, string[]>()
    for (const c of plan?.copies ?? []) {
      const name = c.dish_id ? dishMap.get(c.dish_id)?.name : c.free_text
      if (!name) continue
      const list = byDay.get(c.date) ?? []
      if (!list.includes(name)) list.push(name)
      byDay.set(c.date, list)
    }
    return [...byDay].sort(([a], [b]) => a.localeCompare(b))
  }, [plan, dishMap])

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={tr.week.copyTitle}
      footer={
        <button
          type="button"
          className={cn(ui.btnPrimary, 'w-full')}
          disabled={!online || !plan?.copies.length}
          onClick={() => {
            if (!plan) return
            actions.addEntriesWithUndo(
              plan.copies.map((c) => ({ ...c, course: c.course as Course })),
              tr.week.copied(plan.copies.length),
            )
            onClose()
          }}
        >
          {tr.week.copyConfirm(plan?.copies.length ?? 0)}
        </button>
      }
    >
      <p className="mb-1 text-sm font-medium">{tr.week.copyTarget(formatWeekRange(weekStart))}</p>
      <p className="mb-3 text-sm text-muted">{tr.week.copyHint}</p>
      <ul className="space-y-2" role="radiogroup" aria-label={tr.week.copyTitle}>
        {starts.map((start, i) => {
          const data = weeks[i]?.data
          const count = data ? countCopyable(data.entries, activeIds) : null
          const selected = choice === i
          return (
            <li key={start}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={count === 0}
                onClick={() => setPicked(i)}
                className={cn(
                  'flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition disabled:opacity-50',
                  selected ? 'border-accent bg-accent-soft' : 'border-line active:bg-surface-2',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{tr.week.copyWeeksAgo(i + 1)}</span>
                  <span className="block text-sm text-muted">{formatWeekRange(start)}</span>
                </span>
                {count == null ? (
                  <Skeleton className="h-5 w-14" />
                ) : (
                  <span className="text-sm text-muted">{tr.week.copyCount(count)}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-4">
        <p className={ui.label}>{tr.week.copyOrder}</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tr.week.copyOrder}>
          {ORDERS.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={order === o}
              className={chip(order === o)}
              onClick={() => pickOrder(o)}
            >
              {tr.week.copyOrders[o]}
            </button>
          ))}
          {order === 'shuffle' && (
            <button type="button" className={cn(ui.btnGhost, 'min-h-11 text-sm')} onClick={() => pickOrder('shuffle')}>
              <Shuffle className="size-4" aria-hidden />
              {tr.week.reshuffle}
            </button>
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted">{tr.week.copyOrderHints[order]}</p>
      </div>

      {preview.length > 0 && (
        <section className="mt-3 rounded-2xl bg-surface-2 p-3" aria-label={tr.week.copyPreview}>
          <p className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">{tr.week.copyPreview}</p>
          <ul className="space-y-1 text-sm">
            {preview.map(([date, names]) => (
              <li key={date} className="flex gap-2">
                <span className="w-9 shrink-0 font-semibold">{formatWeekdayShort(date)}</span>
                <span className="min-w-0 text-muted">{names.join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {plan && plan.skipped > 0 && <p className="mt-2 text-sm text-muted">{tr.week.copySkipped(plan.skipped)}</p>}
    </Sheet>
  )
}

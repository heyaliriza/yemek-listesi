import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, CopyPlus, Eraser, ListPlus } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { useSearchParams } from 'react-router'
import { ErrorState, SlotCardsSkeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import { fetchPlan, planKey, usePlanRange } from '@/data/plan'
import { usePlanSheets } from '@/features/plan/PlanSheets'
import { SlotCard } from '@/features/plan/SlotCard'
import { PlanShoppingSheet } from '@/features/shopping/PlanShoppingSheet'
import { CopyWeekSheet } from './CopyWeekSheet'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import {
  addDaysISO,
  formatDayMonthShort,
  formatWeekday,
  formatWeekRange,
  weekDaysISO,
  weekStartISO,
  type ISODate,
} from '@/lib/date'
import { PROTEIN_EMOJI, proteinLabel } from '@/lib/enums'
import { summarizeWeek } from '@/lib/menu'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function WeekPage() {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const requested = params.get('gun')
  const focusDate = requested && ISO_DATE.test(requested) ? requested : today
  const weekStart = weekStartISO(focusDate)
  const weekEnd = addDaysISO(weekStart, 6)
  const days = useMemo(() => weekDaysISO(weekStart), [weekStart])
  const isCurrentWeek = weekStart === weekStartISO(today)

  const qc = useQueryClient()
  const { household, activeSlots } = useHousehold()
  const { actions } = usePlanSheets()
  const online = useOnline()
  const dishMap = useDishMap()
  const { data, isPending, isError, refetch } = usePlanRange(weekStart, weekEnd)
  const [shoppingOpen, setShoppingOpen] = useState(false)
  const [copyOpen, setCopyOpen] = useState(false)

  const goToWeek = (offset: number) => setParams({ gun: addDaysISO(weekStart, offset * 7) }, { replace: true })
  const goToThisWeek = () => setParams({}, { replace: true })

  // Kaydırırken bekletmemek için komşu haftaları önceden yükle
  useEffect(() => {
    for (const offset of [-7, 7]) {
      const from = addDaysISO(weekStart, offset)
      const to = addDaysISO(from, 6)
      void qc.prefetchQuery({ queryKey: planKey(household.id, from, to), queryFn: () => fetchPlan(household.id, from, to) })
    }
  }, [qc, household.id, weekStart])

  // Açılınca bugüne (ya da istenen güne) kaydır
  const dayRefs = useRef(new Map<ISODate, HTMLElement>())
  const scrolledFor = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (!data || scrolledFor.current === weekStart) return
    scrolledFor.current = weekStart
    const target = days.includes(focusDate) ? focusDate : null
    const el = target ? dayRefs.current.get(target) : null
    if (el && (requested || isCurrentWeek)) el.scrollIntoView({ block: 'start' })
    else window.scrollTo({ top: 0 })
  }, [data, weekStart, days, focusDate, requested, isCurrentWeek])

  // Yatay kaydırma ile hafta değiştir
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0]
    touchStart.current = t ? { x: t.clientX, y: t.clientY } : null
  }
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current
    const t = e.changedTouches[0]
    touchStart.current = null
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2) goToWeek(dx < 0 ? 1 : -1)
  }

  const summary = data
    ? summarizeWeek(
        days,
        activeSlots.map((s) => s.id),
        data.entries,
        data.flags,
        (id) => dishMap.get(id)?.protein,
      )
    : null

  const clearWeek = () => {
    if (!data?.entries.length) return
    if (!window.confirm(tr.week.clearConfirm)) return
    actions.deleteEntries(data.entries, tr.week.cleared(data.entries.length))
  }

  return (
    <div className="mx-auto max-w-6xl" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/95 px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 backdrop-blur">
        <div className="flex items-center gap-1">
          <button type="button" className={ui.iconBtn} aria-label={tr.week.prev} onClick={() => goToWeek(-1)}>
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-lg font-bold" aria-live="polite">
            {formatWeekRange(weekStart)}
          </h1>
          <button type="button" className={ui.iconBtn} aria-label={tr.week.next} onClick={() => goToWeek(1)}>
            <ChevronRight className="size-6" aria-hidden />
          </button>
        </div>
        <div className="flex min-h-11 items-center gap-2 px-2">
          {summary && (
            <p className="min-w-0 flex-1 truncate text-sm text-muted">
              {tr.week.filled(summary.filled, summary.total)}
              {summary.proteins.length > 0 && (
                <span className="ml-2" aria-label={summary.proteins.map(([p, n]) => `${proteinLabel(p)} ${n}`).join(', ')}>
                  {summary.proteins.map(([p, n]) => `${PROTEIN_EMOJI[p]}${n}`).join(' ')}
                </span>
              )}
            </p>
          )}
          {!summary && <span className="flex-1" />}
          {!isCurrentWeek && (
            <button type="button" className={cn(ui.btnSecondary, 'min-h-9 px-3 text-sm')} onClick={goToThisWeek}>
              {tr.week.thisWeek}
            </button>
          )}
          <button
            type="button"
            className={cn(ui.iconBtn, 'size-9 text-muted')}
            aria-label={tr.week.copyFrom}
            title={tr.week.copyFrom}
            disabled={!online || !data}
            onClick={() => setCopyOpen(true)}
          >
            <CopyPlus className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            className={cn(ui.iconBtn, 'size-9 text-muted')}
            aria-label={tr.week.toShopping}
            title={tr.week.toShopping}
            disabled={!online || !data?.entries.length || weekEnd < today}
            onClick={() => setShoppingOpen(true)}
          >
            <ListPlus className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            className={cn(ui.iconBtn, 'size-9 text-muted')}
            aria-label={tr.week.clear}
            title={tr.week.clear}
            disabled={!online || !data?.entries.length}
            onClick={clearWeek}
          >
            <Eraser className="size-5" aria-hidden />
          </button>
        </div>
      </header>

      {copyOpen && data && (
        <CopyWeekSheet open={copyOpen} onClose={() => setCopyOpen(false)} weekStart={weekStart} target={data} />
      )}
      {shoppingOpen && (
        <PlanShoppingSheet open={shoppingOpen} onClose={() => setShoppingOpen(false)} weekStart={weekStart} />
      )}

      <div className="px-3 pt-3 pb-6">
        {isPending && <SlotCardsSkeleton count={4} />}
        {isError && !data && <ErrorState onRetry={() => void refetch()} />}
        {data && (
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-7 md:gap-2">
            {days.map((date) => {
              const isToday = date === today
              return (
                <li
                  key={date}
                  ref={(el) => {
                    if (el) dayRefs.current.set(date, el)
                    else dayRefs.current.delete(date)
                  }}
                  className={cn(
                    'scroll-mt-28 rounded-2xl border bg-surface px-3 py-2',
                    isToday ? 'border-accent ring-1 ring-accent' : 'border-line',
                  )}
                  aria-current={isToday ? 'date' : undefined}
                >
                  <h2 className="flex items-baseline gap-2 border-b border-line pb-1.5">
                    <span className="font-semibold">{formatWeekday(date)}</span>
                    <span className="text-sm text-muted">{formatDayMonthShort(date)}</span>
                    {isToday && (
                      <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
                        {tr.week.todayBadge}
                      </span>
                    )}
                  </h2>
                  <div className="divide-y divide-line">
                    {activeSlots.map((slot) => (
                      <SlotCard
                        key={slot.id}
                        variant="compact"
                        date={date}
                        slot={slot}
                        entries={data.entries.filter((e) => e.date === date && e.slot_id === slot.id)}
                        flags={data.flags.filter((f) => f.date === date && f.slot_id === slot.id)}
                      />
                    ))}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </div>
  )
}

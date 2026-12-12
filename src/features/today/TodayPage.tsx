import { AlarmClock } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, SlotCardsSkeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import { usePlanRange } from '@/data/plan'
import type { Dish, PlanEntry } from '@/data/types'
import { SlotCard } from '@/features/plan/SlotCard'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { addDaysISO, formatDayLong } from '@/lib/date'
import { COURSE_EMOJI } from '@/lib/enums'
import { sortMenu } from '@/lib/menu'

export function TodayPage() {
  const today = useToday()
  const tomorrow = addDaysISO(today, 1)
  const { activeSlots } = useHousehold()
  const { data, isPending, isError, refetch } = usePlanRange(today, tomorrow)
  const dishMap = useDishMap()

  const entriesAt = (date: string, slotId: string) =>
    data?.entries.filter((e) => e.date === date && e.slot_id === slotId) ?? []
  const flagsAt = (date: string, slotId: string) => data?.flags.filter((f) => f.date === date && f.slot_id === slotId) ?? []

  const tomorrowEntries = data?.entries.filter((e) => e.date === tomorrow) ?? []
  const prepItems = tomorrowEntries
    .map((entry) => ({ entry, dish: entry.dish_id ? dishMap.get(entry.dish_id) : undefined }))
    .filter((x): x is { entry: PlanEntry; dish: Dish } => !!x.dish?.prep_ahead_text)

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader eyebrow={tr.today.eyebrow} title={formatDayLong(today)} />

      <div className="space-y-3 px-4">
        {isPending && <SlotCardsSkeleton count={activeSlots.length} />}
        {isError && !data && <ErrorState onRetry={() => void refetch()} />}

        {data &&
          activeSlots.map((slot) => (
            <SlotCard
              key={slot.id}
              date={today}
              slot={slot}
              entries={entriesAt(today, slot.id)}
              flags={flagsAt(today, slot.id)}
            />
          ))}

        {prepItems.length > 0 && (
          <section className={cn(ui.card, 'border-accent/40 bg-accent-soft p-4')} aria-labelledby="prep-title">
            <h2 id="prep-title" className="mb-2 flex items-center gap-2 font-semibold">
              <AlarmClock className="size-5 text-accent" aria-hidden />
              {tr.today.prepTitle}
            </h2>
            <ul className="space-y-1.5">
              {prepItems.map(({ entry, dish }) => (
                <li key={entry.id} className="flex items-baseline gap-2">
                  <span aria-hidden>{COURSE_EMOJI[dish.course]}</span>
                  <span className="flex-1">
                    <span className="font-medium">{dish.prep_ahead_text}</span>
                    <span className="text-sm text-muted">
                      {' '}
                      · {dish.name}
                      {dish.prep_ahead_hours ? ` · ${tr.today.prepWhen(dish.prep_ahead_hours)}` : ''}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {data && (
          <section className="pt-2 pb-4" aria-labelledby="tomorrow-title">
            <h2 id="tomorrow-title" className={cn(ui.sectionTitle, 'mb-2')}>
              {tr.today.tomorrowTitle} · {formatDayLong(tomorrow)}
            </h2>
            {tomorrowEntries.length === 0 ? (
              <p className="px-1 text-sm text-muted">
                {tr.today.tomorrowEmpty}{' '}
                <Link to={`/hafta?gun=${tomorrow}`} className="font-medium text-accent">
                  {tr.nav.week} →
                </Link>
              </p>
            ) : (
              <ul className={cn(ui.card, 'divide-y divide-line')}>
                {activeSlots.map((slot) => {
                  const menu = sortMenu(entriesAt(tomorrow, slot.id))
                  if (!menu.length) return null
                  return (
                    <li key={slot.id} className="flex gap-3 px-4 py-3">
                      <span className="w-20 shrink-0 text-sm font-medium text-muted">{slot.label}</span>
                      <span className="min-w-0 flex-1 text-sm">
                        {menu
                          .map((e) => (e.dish_id ? dishMap.get(e.dish_id)?.name : e.free_text) ?? '—')
                          .join(', ')}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

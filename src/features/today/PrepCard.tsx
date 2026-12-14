import { AlarmClock, Check } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import type { PlanEntry } from '@/data/types'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { nowLocal, type ISODate } from '@/lib/date'
import { prepTasks, type PrepTask } from '@/lib/prep'

const STORAGE_KEY = 'prep-done'

function readDone(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

const taskKey = (t: PrepTask) => `${t.entryId}|${t.dueAt ?? t.mealAt}`

/** Dakikada bir yenilenen "şu an" (İstanbul saati). */
function useNowLocal() {
  const [now, setNow] = useState(nowLocal)
  useEffect(() => {
    const update = () => setNow(nowLocal())
    const timer = window.setInterval(update, 60_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return now
}

/**
 * Bugünün ve yarının yemekleri için önceden yapılacaklar, zamanı gelen en üstte.
 * İşaretlenenler bu telefonda hatırlanır.
 */
export function PrepCard({ entries, today, tomorrow }: { entries: PlanEntry[]; today: ISODate; tomorrow: ISODate }) {
  const dishMap = useDishMap()
  const { slotById } = useHousehold()
  const now = useNowLocal()
  const [done, setDone] = useState(readDone)

  const tasks = useMemo(
    () =>
      prepTasks(
        entries.flatMap((entry) => {
          const dish = entry.dish_id ? dishMap.get(entry.dish_id) : undefined
          const slot = slotById.get(entry.slot_id)
          if (!dish?.prep_ahead_text || !slot?.is_active || entry.status === 'skipped') return []
          return [
            {
              entryId: entry.id,
              date: entry.date,
              slotTime: slot.default_time,
              slotLabel: slot.label,
              dishName: dish.name,
              text: dish.prep_ahead_text,
              hours: dish.prep_ahead_hours,
            },
          ]
        }),
        now,
        tomorrow,
      ),
    [entries, dishMap, slotById, now, tomorrow],
  )

  if (!tasks.length || tasks.every((t) => done.has(taskKey(t)))) return null

  const dayWord = (date: string) => (date === today ? tr.today.todayWord : tr.today.tomorrowWord)

  const toggle = (task: PrepTask) => {
    const next = new Set(done)
    const key = taskKey(task)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setDone(next)
    // Eski kayıtlar birikmesin
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next].slice(-100)))
  }

  const ordered = [...tasks].sort((a, b) => Number(done.has(taskKey(a))) - Number(done.has(taskKey(b))))

  return (
    <section className="rounded-2xl border border-accent/40 bg-accent-soft p-3" aria-labelledby="prep-title">
      <h2 id="prep-title" className="mb-1 flex items-center gap-2 px-1 font-semibold">
        <AlarmClock className="size-5 text-accent" aria-hidden />
        {tr.today.prepTitle}
      </h2>
      <ul>
        {ordered.map((task) => {
          const isDone = done.has(taskKey(task))
          const when = task.due
            ? tr.today.prepNow
            : task.dueAt
              ? tr.today.prepAt(dayWord(task.dueAt.slice(0, 10)), task.dueAt.slice(11, 16))
              : tr.today.prepBefore(dayWord(task.date), task.slotLabel)
          return (
            <li key={taskKey(task)}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                aria-label={tr.today.prepMarkDone(task.text)}
                onClick={() => toggle(task)}
                className="flex min-h-14 w-full items-center gap-3 rounded-xl px-1 py-1.5 text-left transition active:bg-surface/60"
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition',
                    isDone ? 'border-success bg-success text-white' : 'border-accent/50 bg-surface',
                  )}
                  aria-hidden
                >
                  {isDone && <Check className="size-4" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block font-medium', isDone && 'text-muted line-through')}>{task.text}</span>
                  <span className="block text-sm text-muted">
                    {!isDone && (
                      <span className={cn('font-semibold', task.due ? 'text-accent' : 'text-fg')}>{when} · </span>
                    )}
                    {tr.today.prepFor(task.dishName, dayWord(task.date), task.slotLabel)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

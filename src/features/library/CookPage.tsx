import { Check, ChefHat, Lightbulb, Sun, Timer, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { ErrorState, Skeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useDish } from '@/data/dishes'
import { ServingsStepper } from '@/features/plan/fields'
import { useWakeLock } from '@/hooks/useWakeLock'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { findTimers, formatCountdown, parseRecipe, type StepTimer } from '@/lib/recipe'
import { DEFAULT_SERVINGS, formatQuantity, MAX_SERVINGS, scaleQuantity } from '@/lib/servings'

interface RunningTimer {
  id: string
  label: string
  step: number
  endsAt: number
}

/** Seçimler sayfadan çıkıp dönünce kaybolmasın (yalnızca bu oturum). */
function useSessionSet(key: string) {
  const [value, setValue] = useState<Set<number>>(() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(key) ?? '[]') as number[])
    } catch {
      return new Set()
    }
  })
  const toggle = (i: number) =>
    setValue((current) => {
      const next = new Set(current)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      sessionStorage.setItem(key, JSON.stringify([...next]))
      return next
    })
  return [value, toggle] as const
}

/** Kısa "bip": iOS'ta ses ancak dokunuşla açılan AudioContext ile çalar, o yüzden ilk dokunuşta hazırlanır. */
function useBeeper() {
  const ctx = useRef<AudioContext | null>(null)
  return useMemo(() => ({
    prepare() {
      if (!ctx.current) ctx.current = new AudioContext()
      void ctx.current.resume()
    },
    beep() {
      navigator.vibrate?.([300, 150, 300, 150, 300])
      const audio = ctx.current
      if (!audio) return
      for (let i = 0; i < 3; i++) {
        const osc = audio.createOscillator()
        const gain = audio.createGain()
        osc.frequency.value = 880
        gain.gain.value = 0.2
        osc.connect(gain).connect(audio.destination)
        const at = audio.currentTime + i * 0.45
        osc.start(at)
        osc.stop(at + 0.25)
      }
    },
  }), [])
}

export function CookPage() {
  const { dishId } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { data: dish, isPending, isError, refetch } = useDish(dishId)
  const wakeLock = useWakeLock()
  const beeper = useBeeper()

  const [servings, setServings] = useState(() => {
    const n = Number(params.get('kisi'))
    return Number.isInteger(n) && n > 0 && n <= MAX_SERVINGS ? n : DEFAULT_SERVINGS
  })
  const [doneSteps, toggleStep] = useSessionSet(`cook:${dishId}:steps`)
  const [doneIngredients, toggleIngredient] = useSessionSet(`cook:${dishId}:ingredients`)
  const [timers, setTimers] = useState<RunningTimer[]>([])
  const [finished, setFinished] = useState<RunningTimer[]>([])
  const [now, setNow] = useState(() => Date.now())

  const recipe = useMemo(() => parseRecipe(dish?.recipe_notes), [dish?.recipe_notes])
  const current = recipe.steps.findIndex((_, i) => !doneSteps.has(i))

  // Saniyede bir geri sayım; süresi dolanlar uyarıya taşınır.
  useEffect(() => {
    if (!timers.length) return
    const tick = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      const ended = timers.filter((x) => x.endsAt <= t)
      if (ended.length) {
        setTimers((list) => list.filter((x) => x.endsAt > t))
        setFinished((list) => [...list, ...ended])
        beeper.beep()
      }
    }, 1000)
    return () => window.clearInterval(tick)
  }, [timers, beeper])

  const startTimer = (step: number, timer: StepTimer) => {
    beeper.prepare()
    const t = Date.now()
    setNow(t)
    setTimers((list) => [
      ...list,
      { id: crypto.randomUUID(), label: `${tr.cook.step(step + 1)} · ${timer.label}`, step, endsAt: t + timer.minutes * 60_000 },
    ])
  }

  if (!dish) {
    if (isPending) {
      return (
        <div className="space-y-4 p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-40" />
        </div>
      )
    }
    return isError ? <ErrorState onRetry={() => void refetch()} /> : <ErrorState message={tr.library.notFound} />
  }

  const ingredients = dish.dish_ingredients

  return (
    <div className="mx-auto max-w-xl pb-40">
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-bg/95 px-3 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 backdrop-blur">
        <button type="button" className={ui.iconBtn} aria-label={tr.cook.exit} onClick={() => navigate(-1)}>
          <X className="size-6" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-xs font-medium text-accent">
            <ChefHat className="size-3.5" aria-hidden />
            {tr.cook.eyebrow}
            {wakeLock && (
              <span className="ml-1 inline-flex items-center gap-0.5 text-muted">
                · <Sun className="size-3" aria-hidden /> {tr.cook.screenOn}
              </span>
            )}
          </p>
          <h1 className="truncate text-xl font-bold">{dish.name}</h1>
        </div>
      </header>

      <div className="space-y-6 px-4 pt-4">
        <section aria-label={tr.library.ingredients}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{tr.library.ingredients}</h2>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted">{tr.library.servingsFor}</span>
              <ServingsStepper value={servings} onChange={(v) => setServings(v ?? DEFAULT_SERVINGS)} placeholder={DEFAULT_SERVINGS} />
            </div>
          </div>
          <ul className={cn(ui.card, 'divide-y divide-line')}>
            {ingredients.map((ing, i) => {
              const done = doneIngredients.has(i)
              return (
                <li key={ing.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => toggleIngredient(i)}
                    className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left text-lg transition active:bg-surface-2"
                  >
                    <CheckDot done={done} />
                    <span className={cn('flex-1', done && 'text-muted line-through')}>{ing.name}</span>
                    <span className={cn('shrink-0 font-semibold tabular-nums', done && 'text-muted')}>
                      {formatQuantity(
                        ing.quantity == null ? null : scaleQuantity(ing.quantity, dish.default_servings, servings),
                        ing.unit,
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-label={tr.library.method}>
          <h2 className="mb-2 text-lg font-semibold">
            {tr.library.method}
            {recipe.steps.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted">
                {tr.cook.progress(doneSteps.size, recipe.steps.length)}
              </span>
            )}
          </h2>
          {recipe.steps.length === 0 && <p className="text-muted">{tr.library.noRecipe}</p>}
          <ol className="space-y-3">
            {recipe.steps.map((step, i) => {
              const done = doneSteps.has(i)
              const isCurrent = i === current
              const stepTimers = findTimers(step)
              return (
                <li
                  key={i}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'rounded-2xl border bg-surface transition',
                    isCurrent ? 'border-accent ring-1 ring-accent' : 'border-line',
                    done && 'opacity-60',
                  )}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`${tr.cook.step(i + 1)}: ${step}`}
                    onClick={() => toggleStep(i)}
                    className="flex w-full items-start gap-3 p-4 text-left"
                  >
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full text-base font-bold',
                        done ? 'bg-success text-white' : isCurrent ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted',
                      )}
                      aria-hidden
                    >
                      {done ? <Check className="size-5" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className={cn('flex-1 text-lg leading-relaxed', done && 'line-through')}>{step}</span>
                  </button>
                  {stepTimers.length > 0 && !done && (
                    <div className="flex flex-wrap gap-2 px-4 pb-4 pl-15">
                      {stepTimers.map((timer) => (
                        <button
                          key={timer.label}
                          type="button"
                          className={cn(ui.btnSecondary, 'min-h-10 px-3 text-sm')}
                          onClick={() => startTimer(i, timer)}
                        >
                          <Timer className="size-4" aria-hidden />
                          {tr.cook.startTimer(timer.minutes)}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {recipe.tips.length > 0 && (
          <section className="rounded-2xl bg-accent-soft p-4">
            <h2 className="mb-1 flex items-center gap-2 font-semibold">
              <Lightbulb className="size-5 text-accent" aria-hidden />
              {tr.cook.tips}
            </h2>
            {recipe.tips.map((tip) => (
              <p key={tip} className="text-lg leading-relaxed">
                {tip}
              </p>
            ))}
          </section>
        )}
      </div>

      {(timers.length > 0 || finished.length > 0) && (
        <div
          className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-xl space-y-2 px-3"
          role="region"
          aria-label={tr.cook.timers}
        >
          {finished.map((t) => (
            <div key={t.id} role="alert" className="flex items-center gap-3 rounded-2xl bg-accent p-3 text-on-accent shadow-lg">
              <Timer className="size-6 shrink-0" aria-hidden />
              <span className="flex-1 font-semibold">{tr.cook.timeUp(t.label)}</span>
              <button
                type="button"
                className="rounded-xl bg-white/20 px-3 py-2 font-semibold"
                onClick={() => setFinished((list) => list.filter((x) => x.id !== t.id))}
              >
                {tr.cook.ok}
              </button>
            </div>
          ))}
          {timers.map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-lg">
              <Timer className="size-5 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-sm text-muted">{t.label}</span>
              <span className="text-xl font-bold tabular-nums">{formatCountdown((t.endsAt - now) / 1000)}</span>
              <button
                type="button"
                className={cn(ui.iconBtn, 'size-9 text-muted')}
                aria-label={tr.cook.cancelTimer(t.label)}
                onClick={() => setTimers((list) => list.filter((x) => x.id !== t.id))}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CheckDot({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition',
        done ? 'border-success bg-success text-white' : 'border-line',
      )}
      aria-hidden
    >
      {done && <Check className="size-4" strokeWidth={3} />}
    </span>
  )
}

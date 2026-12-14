import { Check, Search, SlidersHorizontal, X, Zap } from 'lucide-react'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Sheet } from '@/components/Sheet'
import { useToast } from '@/components/Toast'
import { chip, ui } from '@/components/ui'
import { DuplicateDishError, useDishActions, useDishes } from '@/data/dishes'
import { useFreezerItems } from '@/data/freezer'
import { useHousehold } from '@/data/household'
import { usePlanRange, type NewEntryInput } from '@/data/plan'
import type { Dish, FreezerItem } from '@/data/types'
import { useUsage } from '@/data/usage'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { addDaysISO, diffDays, formatWeekday, relativeDay, weekStartISO, type ISODate } from '@/lib/date'
import {
  COURSE_EMOJI,
  COURSES,
  courseLabel,
  PROTEIN_EMOJI,
  PROTEINS,
  proteinLabel,
  type Course,
  type Protein,
} from '@/lib/enums'
import { freezerAgeDays, freezerAgeText, sortFreezer } from '@/lib/freezer'
import { normalizeSearch, searchByName } from '@/lib/search'
import { suggestDishes, type Suggestion, type SuggestReason } from '@/lib/suggest'
import type { UsageStats } from '@/lib/usage'
import { CookPicker, ServingsStepper } from './fields'
import { usePlanSheets } from './PlanSheets'
import { DEFAULT_SERVINGS } from '@/lib/servings'

type Selection =
  | { key: string; kind: 'dish'; dish: Dish }
  | { key: string; kind: 'text'; text: string; save: boolean; course: Course | null; protein: Protein | null }

interface Props {
  open: boolean
  onClose: () => void
  date: ISODate
  slotId: string
}

/**
 * En sık kullanılan ekran: aç → yemeğe dokun → Ekle (3 dokunuş).
 * Çoklu seçim: çorba, ana yemek, pilav ve salata tek seferde eklenebilir.
 */
export function AddDishSheet({ open, onClose, date, slotId }: Props) {
  const { slotById } = useHousehold()
  const { actions } = usePlanSheets()
  const { createDish } = useDishActions()
  const { data: dishes = [] } = useDishes()
  const usage = useUsage()
  const { data: freezer } = useFreezerItems()
  const today = useToday()
  const online = useOnline()
  const toast = useToast()
  const searchRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Selection[]>([])
  const [showDetails, setShowDetails] = useState(false)
  const [servings, setServings] = useState<number | null>(null)
  const [cook, setCook] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const active = useMemo(() => dishes.filter((d) => !d.archived), [dishes])
  const dishById = useMemo(() => new Map(dishes.map((d) => [d.id, d])), [dishes])
  const slot = slotById.get(slotId)
  const trimmed = query.trim()

  // Öneriler için aynı haftanın planı (çoğu zaman önbellekte hazırdır)
  const weekStart = weekStartISO(date)
  const { data: week } = usePlanRange(weekStart, addDaysISO(weekStart, 6))
  const suggestions = useMemo(() => {
    if (!week) return []
    return suggestDishes({
      dishes: active,
      daysSinceMade: (id) => {
        const last = usage.byDish.get(id)?.lastMade
        return last ? diffDays(today, last) : null
      },
      weekEntries: week.entries,
      slotEntries: week.entries.filter((e) => e.date === date && e.slot_id === slotId),
      isBreakfast: slot?.key === 'kahvalti',
      month: Number(today.slice(5, 7)),
    })
  }, [week, active, usage, today, date, slotId, slot?.key])

  const results = useMemo(() => (trimmed ? searchByName(active, trimmed).slice(0, 40) : []), [active, trimmed])
  const exactMatch = useMemo(
    () => (trimmed ? active.find((d) => normalizeSearch(d.name) === normalizeSearch(trimmed)) : undefined),
    [active, trimmed],
  )

  const isSelected = (key: string) => selected.some((s) => s.key === key)

  const toggleDish = (dish: Dish) => {
    setSelected((current) =>
      current.some((s) => s.key === dish.id)
        ? current.filter((s) => s.key !== dish.id)
        : [...current, { key: dish.id, kind: 'dish', dish }],
    )
  }

  const addQuickText = () => {
    const key = `text:${normalizeSearch(trimmed)}`
    if (!isSelected(key)) {
      setSelected((current) => [...current, { key, kind: 'text', text: trimmed, save: false, course: null, protein: null }])
    }
    setQuery('')
    searchRef.current?.focus()
  }

  const updateText = (key: string, patch: Partial<Extract<Selection, { kind: 'text' }>>) => {
    setSelected((current) => current.map((s) => (s.key === key && s.kind === 'text' ? { ...s, ...patch } : s)))
  }

  const remove = (key: string) => setSelected((current) => current.filter((s) => s.key !== key))

  async function resolveTextDish(sel: Extract<Selection, { kind: 'text' }>): Promise<Dish> {
    const existing = dishes.find((d) => normalizeSearch(d.name) === normalizeSearch(sel.text))
    if (existing) return existing
    try {
      return await createDish({
        name: sel.text,
        course: sel.course ?? 'diger',
        protein: sel.protein,
        tags: [],
        prep_minutes: null,
        cook_minutes: null,
        default_servings: DEFAULT_SERVINGS,
        prep_ahead_text: null,
        prep_ahead_hours: null,
        recipe_notes: null,
        recipe_url: null,
      })
    } catch (error) {
      if (error instanceof DuplicateDishError) {
        const again = dishes.find((d) => d.name.trim() === sel.text.trim())
        if (again) return again
      }
      throw error
    }
  }

  async function submit() {
    if (!selected.length || busy) return
    setBusy(true)
    try {
      const common = { date, slot_id: slotId, servings, cook_user_id: cook, note }
      const inputs: NewEntryInput[] = []
      for (const sel of selected) {
        if (sel.kind === 'dish') {
          inputs.push({ ...common, dish_id: sel.dish.id, course: sel.dish.course })
        } else if (sel.save) {
          const dish = await resolveTextDish(sel)
          inputs.push({ ...common, dish_id: dish.id, course: dish.course })
        } else {
          inputs.push({ ...common, free_text: sel.text, course: sel.course ?? 'diger' })
        }
      }
      actions.addEntries(inputs)
      toast.show(tr.addSheet.added(inputs.length))
      onClose()
    } catch {
      toast.error(tr.errors.saveFailed)
    } finally {
      setBusy(false)
    }
  }

  const title = (
    <span className="flex flex-col">
      <span>{tr.addSheet.title}</span>
      <span className="text-sm font-normal text-muted">
        {date === today ? tr.common.today : formatWeekday(date)} · {slot?.label}
      </span>
    </span>
  )

  const footer = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={cn(ui.iconBtn, 'border border-line', showDetails && 'border-accent text-accent')}
        aria-label={tr.addSheet.details}
        aria-pressed={showDetails}
        onClick={() => setShowDetails((v) => !v)}
      >
        <SlidersHorizontal className="size-5" aria-hidden />
      </button>
      <button
        type="button"
        className={cn(ui.btnPrimary, 'flex-1')}
        disabled={!selected.length || busy || !online}
        onClick={() => void submit()}
      >
        {busy ? tr.common.saving : tr.addSheet.submit(selected.length)}
      </button>
    </div>
  )

  return (
    <Sheet open={open} onClose={onClose} title={title} footer={footer} initialFocusRef={searchRef}>
      <div className="sticky top-0 z-10 -mx-4 bg-surface px-4 pt-1 pb-2">
        <label className="relative block">
          <span className="sr-only">{tr.addSheet.searchLabel}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            ref={searchRef}
            type="search"
            inputMode="search"
            enterKeyHint="done"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (results[0] && !isSelected(results[0].id)) toggleDish(results[0])
                else if (trimmed && !exactMatch) addQuickText()
                setQuery('')
              }
            }}
            placeholder={tr.addSheet.searchPlaceholder}
            className={cn(ui.input, 'pr-11 pl-10')}
          />
          {query && (
            <button
              type="button"
              className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center text-muted"
              aria-label={tr.common.close}
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
            >
              <X className="size-5" aria-hidden />
            </button>
          )}
        </label>

        {selected.length > 0 && (
          <ul className="no-scrollbar mt-2 flex gap-2 overflow-x-auto" aria-label={tr.addSheet.submit(selected.length)}>
            {selected.map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  className={chip(true, 'pr-2')}
                  onClick={() => remove(s.key)}
                  aria-label={tr.addSheet.removeSelected(s.kind === 'dish' ? s.dish.name : s.text)}
                >
                  {s.kind === 'dish' ? COURSE_EMOJI[s.dish.course] : '✏️'} {s.kind === 'dish' ? s.dish.name : s.text}
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!online && <p className="mb-2 text-sm text-danger">{tr.offline.editingDisabled}</p>}

      {showDetails && (
        <div className="mb-3 space-y-4 rounded-2xl bg-surface-2 p-3">
          <div>
            <p className={ui.label}>{tr.addSheet.servings}</p>
            <ServingsStepper value={servings} onChange={setServings} placeholder={DEFAULT_SERVINGS} />
          </div>
          <div>
            <p className={ui.label}>{tr.addSheet.cook}</p>
            <CookPicker value={cook} onChange={setCook} />
          </div>
          <label className="block">
            <span className={ui.label}>{tr.addSheet.note}</span>
            <input
              className={ui.input}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={tr.addSheet.notePlaceholder}
              maxLength={200}
            />
          </label>
        </div>
      )}

      {selected
        .filter((s): s is Extract<Selection, { kind: 'text' }> => s.kind === 'text')
        .map((s) => (
          <QuickTextOptions key={s.key} selection={s} onChange={(patch) => updateText(s.key, patch)} />
        ))}

      {trimmed ? (
        <>
          {!exactMatch && (
            <button type="button" className={cn(ui.menuItem, 'mb-1 text-accent')} onClick={addQuickText}>
              <Zap className="size-5" aria-hidden />
              <span className="font-medium">{tr.addSheet.quickAdd(trimmed)}</span>
            </button>
          )}
          {results.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted">{tr.addSheet.noMatch}</p>
          ) : (
            <DishList dishes={results} isSelected={isSelected} onToggle={toggleDish} usage={usage} today={today} />
          )}
        </>
      ) : (
        <BrowseSections
          freezer={freezer ?? []}
          suggestions={suggestions}
          active={active}
          dishById={dishById}
          usage={usage}
          slotId={slotId}
          today={today}
          isSelected={isSelected}
          onToggle={toggleDish}
        />
      )}
    </Sheet>
  )
}

function QuickTextOptions({
  selection,
  onChange,
}: {
  selection: Extract<Selection, { kind: 'text' }>
  onChange: (patch: Partial<Extract<Selection, { kind: 'text' }>>) => void
}) {
  return (
    <div className="mb-3 space-y-3 rounded-2xl border border-line p-3">
      <p className="font-medium">✏️ {selection.text}</p>
      <ChipRow label={tr.addSheet.courseOptional}>
        {COURSES.map((c) => (
          <button
            key={c}
            type="button"
            className={chip(selection.course === c)}
            aria-pressed={selection.course === c}
            onClick={() => onChange({ course: selection.course === c ? null : c })}
          >
            {COURSE_EMOJI[c]} {courseLabel(c)}
          </button>
        ))}
      </ChipRow>
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          className="size-5 accent-[var(--accent)]"
          checked={selection.save}
          onChange={(e) => onChange({ save: e.target.checked })}
        />
        <span>{tr.addSheet.saveToLibrary}</span>
      </label>
      {selection.save && (
        <ChipRow label={tr.addSheet.proteinOptional}>
          {PROTEINS.map((p) => (
            <button
              key={p}
              type="button"
              className={chip(selection.protein === p)}
              aria-pressed={selection.protein === p}
              onClick={() => onChange({ protein: selection.protein === p ? null : p })}
            >
              {PROTEIN_EMOJI[p]} {proteinLabel(p)}
            </button>
          ))}
        </ChipRow>
      )}
    </div>
  )
}

function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className={ui.label}>{label}</p>
      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">{children}</div>
    </div>
  )
}

function reasonText(reason: SuggestReason): string {
  const r = tr.addSheet.reason
  switch (reason.kind) {
    case 'favoriteForgotten':
      return r.favoriteForgotten(r.since(reason.days))
    case 'forgotten':
      return r.forgotten(r.since(reason.days))
    case 'proteinMissing':
      return r.proteinMissing(proteinLabel(reason.protein))
    case 'season':
      return r.season(reason.season)
    case 'sideFor':
      return r.sideFor
    case 'favorite':
      return r.favorite
    case 'neverMade':
      return r.neverMade
    default:
      return r.fits
  }
}

function BrowseSections({
  freezer,
  suggestions,
  active,
  dishById,
  usage,
  slotId,
  today,
  isSelected,
  onToggle,
}: {
  freezer: FreezerItem[]
  suggestions: Suggestion<Dish>[]
  active: Dish[]
  dishById: Map<string, Dish>
  usage: UsageStats
  slotId: string
  today: ISODate
  isSelected: (key: string) => boolean
  onToggle: (dish: Dish) => void
}) {
  const pick = (ids: readonly string[]) =>
    ids.map((id) => dishById.get(id)).filter((d): d is Dish => !!d && !d.archived)

  const favorites = active.filter((d) => d.is_favorite)
  const recent = pick(usage.recent)
  const frequent = pick(usage.frequentBySlot.get(slotId) ?? [])

  if (!active.length) return <p className="px-3 py-4 text-sm text-muted">{tr.addSheet.emptyLibraryHint}</p>

  const sections: [string, Dish[]][] = [
    [tr.addSheet.favorites, favorites],
    [tr.addSheet.recent, recent],
    [tr.addSheet.frequent, frequent],
  ]

  const reasons = new Map(suggestions.map((s) => [s.dish.id, reasonText(s.reason)]))

  // Dondurucudaki, kütüphaneye bağlı yemekler (en eskisi önce; aynı yemek bir kez)
  const frozen = new Map<string, FreezerItem>()
  for (const item of sortFreezer(freezer)) {
    if (item.dish_id && !frozen.has(item.dish_id)) frozen.set(item.dish_id, item)
  }
  const frozenDishes = pick([...frozen.keys()])

  return (
    <div className="space-y-4">
      {frozenDishes.length > 0 && (
        <section aria-label={tr.freezer.inPlanSection}>
          <h3 className={cn(ui.sectionTitle, 'mb-1 text-accent')}>🧊 {tr.freezer.inPlanSection}</h3>
          <DishList
            dishes={frozenDishes}
            isSelected={isSelected}
            onToggle={onToggle}
            usage={usage}
            today={today}
            subtitle={(dish) => {
              const item = frozen.get(dish.id)
              return item ? tr.freezer.inPlanSubtitle(item.portions, freezerAgeText(freezerAgeDays(item, today))) : ''
            }}
          />
        </section>
      )}
      {suggestions.length > 0 && (
        <section aria-label={tr.addSheet.suggestions}>
          <h3 className={cn(ui.sectionTitle, 'mb-1 text-accent')}>✨ {tr.addSheet.suggestions}</h3>
          <DishList
            dishes={suggestions.map((s) => s.dish)}
            isSelected={isSelected}
            onToggle={onToggle}
            usage={usage}
            today={today}
            subtitle={(dish) => reasons.get(dish.id) ?? ''}
          />
        </section>
      )}
      {sections
        .filter(([, list]) => list.length > 0)
        .map(([title, list]) => (
          <section key={title}>
            <h3 className={cn(ui.sectionTitle, 'mb-1')}>{title}</h3>
            <DishList dishes={list} isSelected={isSelected} onToggle={onToggle} usage={usage} today={today} />
          </section>
        ))}
      <section>
        <h3 className={cn(ui.sectionTitle, 'mb-1')}>{tr.library.title}</h3>
        <DishList dishes={active} isSelected={isSelected} onToggle={onToggle} usage={usage} today={today} />
      </section>
    </div>
  )
}

function DishList({
  dishes,
  isSelected,
  onToggle,
  usage,
  today,
  subtitle,
}: {
  dishes: Dish[]
  isSelected: (key: string) => boolean
  onToggle: (dish: Dish) => void
  usage: UsageStats
  today: ISODate
  /** varsayılan: son yapılma zamanı */
  subtitle?: (dish: Dish) => string
}) {
  return (
    <ul>
      {dishes.map((dish) => {
        const selected = isSelected(dish.id)
        const lastMade = usage.byDish.get(dish.id)?.lastMade
        return (
          <li key={dish.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => onToggle(dish)}
              className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition active:bg-surface-2"
            >
              <span className="text-2xl" aria-hidden>
                {COURSE_EMOJI[dish.course]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{dish.name}</span>
                <span className="block truncate text-xs text-muted">
                  {courseLabel(dish.course)} ·{' '}
                  {subtitle
                    ? subtitle(dish)
                    : lastMade
                      ? tr.addSheet.lastMade(relativeDay(lastMade, today))
                      : tr.addSheet.neverMade}
                </span>
              </span>
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition',
                  selected ? 'border-accent bg-accent text-on-accent' : 'border-line',
                )}
                aria-hidden
              >
                {selected && <Check className="size-4" strokeWidth={3} />}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

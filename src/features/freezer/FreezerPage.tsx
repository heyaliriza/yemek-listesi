import { Link2, MinusCircle, Plus, Snowflake, Trash2, TriangleAlert } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { chip, ui } from '@/components/ui'
import { useDishes } from '@/data/dishes'
import { useFreezerActions, useFreezerItems } from '@/data/freezer'
import type { Dish, FreezerItem } from '@/data/types'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { COURSE_EMOJI } from '@/lib/enums'
import { freezerAgeDays, freezerAgeText, isFreezerOld, sortFreezer } from '@/lib/freezer'
import { normalizeSearch, searchByName } from '@/lib/search'
import { ServingsStepper } from '@/features/plan/fields'

export function FreezerPage() {
  const { data, isPending, isError, refetch } = useFreezerItems()
  const actions = useFreezerActions()
  const today = useToday()
  const online = useOnline()
  const items = useMemo(() => sortFreezer(data ?? []), [data])

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={tr.freezer.title} back="/daha" eyebrow={data ? tr.freezer.count(items.length) : undefined} />

      <div className="space-y-5 px-4 pb-6">
        <AddFreezerForm onAdd={actions.add} disabled={!online} />
        {!online && <p className="px-1 text-xs text-danger">{tr.offline.editingDisabled}</p>}

        {isPending && (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        )}
        {isError && !data && <ErrorState onRetry={() => void refetch()} />}

        {data && items.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 pt-6 text-center">
            <Snowflake className="size-12 text-muted" aria-hidden strokeWidth={1.5} />
            <p className="text-lg font-semibold">{tr.freezer.emptyTitle}</p>
            <p className="text-sm text-muted">{tr.freezer.emptyHint}</p>
          </div>
        )}

        {items.length > 0 && (
          <ul className="rounded-2xl border border-line bg-surface divide-y divide-line" aria-label={tr.freezer.title}>
            {items.map((item) => (
              <FreezerRow
                key={item.id}
                item={item}
                today={today}
                disabled={!online}
                onUse={() => actions.useOne(item)}
                onRemove={() => actions.remove(item)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function FreezerRow({
  item,
  today,
  disabled,
  onUse,
  onRemove,
}: {
  item: FreezerItem
  today: string
  disabled: boolean
  onUse: () => void
  onRemove: () => void
}) {
  const old = isFreezerOld(item, today)
  const age = freezerAgeText(freezerAgeDays(item, today))
  const last = item.portions === null || item.portions <= 1
  return (
    <li className="flex items-center gap-2 py-2 pr-1 pl-3" aria-label={item.name}>
      <span className="text-2xl" aria-hidden>
        🧊
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{item.name}</p>
        <p className="truncate text-xs text-muted">
          {item.portions ? `${tr.freezer.portionCount(item.portions)} · ` : ''}
          {age}
          {item.note ? ` · ${item.note}` : ''}
        </p>
        {old && (
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-danger">
            <TriangleAlert className="size-3.5" aria-hidden />
            {tr.freezer.old}
          </p>
        )}
      </div>
      <button
        type="button"
        className={cn(ui.btnSecondary, 'min-h-10 shrink-0 px-3 text-sm')}
        disabled={disabled}
        onClick={onUse}
        aria-label={last ? `${item.name}: ${tr.freezer.useLast}` : `${item.name}: ${tr.freezer.useOne}`}
      >
        <MinusCircle className="size-4" aria-hidden />
        {last ? tr.freezer.useLast : '1'}
      </button>
      <button
        type="button"
        className={cn(ui.iconBtn, 'text-muted')}
        disabled={disabled}
        onClick={onRemove}
        aria-label={tr.freezer.remove(item.name)}
      >
        <Trash2 className="size-5" aria-hidden />
      </button>
    </li>
  )
}

function AddFreezerForm({
  onAdd,
  disabled,
}: {
  onAdd: (input: { name: string; portions: number | null; note: string | null; dish_id: string | null }) => void
  disabled: boolean
}) {
  const { data: dishes = [] } = useDishes()
  const [name, setName] = useState('')
  const [dish, setDish] = useState<Dish | null>(null)
  const [portions, setPortions] = useState<number | null>(2)
  const [note, setNote] = useState('')

  const trimmed = name.trim()
  const matches = useMemo(() => {
    if (!trimmed || dish) return []
    return searchByName(
      dishes.filter((d) => !d.archived),
      trimmed,
    ).slice(0, 4)
  }, [dishes, trimmed, dish])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed || disabled) return
    // Yazılan ad kütüphanedeki bir yemekle aynıysa kendiliğinden bağlanır.
    const linked = dish ?? dishes.find((d) => !d.archived && normalizeSearch(d.name) === normalizeSearch(trimmed)) ?? null
    onAdd({ name: trimmed, portions, note: note || null, dish_id: linked?.id ?? null })
    setName('')
    setDish(null)
    setNote('')
    setPortions(2)
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-surface p-3" aria-label={tr.freezer.addTitle}>
      <label className="block">
        <span className={ui.label}>{tr.freezer.nameLabel}</span>
        <input
          className={ui.input}
          value={name}
          maxLength={120}
          autoComplete="off"
          enterKeyHint="done"
          placeholder={tr.freezer.namePlaceholder}
          onChange={(e) => {
            setName(e.target.value)
            if (dish && e.target.value.trim() !== dish.name) setDish(null)
          }}
        />
      </label>
      {matches.length > 0 && (
        <div className="no-scrollbar -mt-1 flex gap-2 overflow-x-auto">
          {matches.map((d) => (
            <button
              key={d.id}
              type="button"
              className={chip(false, 'min-h-10')}
              onClick={() => {
                setDish(d)
                setName(d.name)
              }}
            >
              {COURSE_EMOJI[d.course]} {d.name}
            </button>
          ))}
        </div>
      )}
      {dish && (
        <p className="-mt-1 flex items-center gap-1.5 px-1 text-xs text-muted">
          <Link2 className="size-3.5" aria-hidden />
          {tr.freezer.linked(dish.name)}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className={ui.label}>{tr.freezer.portions}</p>
          <ServingsStepper value={portions} onChange={setPortions} placeholder={2} />
        </div>
        <label className="min-w-40 flex-1">
          <span className={ui.label}>
            {tr.freezer.note} ({tr.common.optional})
          </span>
          <input
            className={ui.input}
            value={note}
            maxLength={200}
            placeholder={tr.freezer.notePlaceholder}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>

      <button type="submit" className={cn(ui.btnPrimary, 'w-full')} disabled={!trimmed || disabled}>
        <Plus className="size-5" aria-hidden />
        {tr.freezer.add}
      </button>
    </form>
  )
}

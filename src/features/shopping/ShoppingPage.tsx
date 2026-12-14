import { ArrowUpDown, CalendarRange, Check, Plus, ShoppingCart, X } from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useHousehold } from '@/data/household'
import { useIngredientNames, useShoppingActions, useShoppingItems } from '@/data/shopping'
import type { ShoppingItem } from '@/data/types'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { relativeTime } from '@/lib/date'
import { SHOP_CATEGORY_EMOJI, shopCategoryLabel, type ShopCategory } from '@/lib/enums'
import { groupShoppingItems, matchNames, splitTyped } from '@/lib/shopping'
import { historyCandidates } from '@/lib/shoppingHistory'
import { ShopOrderSheet } from './ShopOrderSheet'
import { PlanShoppingSheet } from './PlanShoppingSheet'

export function ShoppingPage() {
  const { data, isPending, isError, refetch } = useShoppingItems()
  const actions = useShoppingActions()
  const online = useOnline()
  const { household } = useHousehold()
  const groups = useMemo(() => groupShoppingItems(data ?? [], household.shop_order), [data, household.shop_order])
  const [fromPlan, setFromPlan] = useState(false)
  const [ordering, setOrdering] = useState(false)

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title={tr.shopping.title}
        eyebrow={data ? tr.shopping.pending(groups.pendingCount) : undefined}
        actions={
          <>
          <button
            type="button"
            className={ui.iconBtn}
            aria-label={tr.shopping.order}
            title={tr.shopping.order}
            disabled={!online}
            onClick={() => setOrdering(true)}
          >
            <ArrowUpDown className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            className={cn(ui.btnSecondary, 'min-h-10 px-3 text-sm')}
            disabled={!online}
            onClick={() => setFromPlan(true)}
          >
            <CalendarRange className="size-4" aria-hidden />
            {tr.shopping.fromPlan}
          </button>
          </>
        }
      />
      {ordering && <ShopOrderSheet open={ordering} onClose={() => setOrdering(false)} />}
      {fromPlan && <PlanShoppingSheet open={fromPlan} onClose={() => setFromPlan(false)} />}

      <div className="sticky top-0 z-10 bg-bg/95 px-4 pt-1 pb-3 backdrop-blur">
        <AddItemForm onAdd={actions.add} />
        {!online && <p className="mt-2 px-1 text-xs text-muted">{tr.shopping.offlineNote}</p>}
      </div>

      <div className="space-y-5 px-4 pb-6">
        {isPending && (
          <div className="space-y-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        )}
        {isError && !data && <ErrorState onRetry={() => void refetch()} />}

        {data && data.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 pt-10 text-center">
            <ShoppingCart className="size-12 text-muted" aria-hidden strokeWidth={1.5} />
            <p className="text-lg font-semibold">{tr.shopping.emptyTitle}</p>
            <p className="text-sm text-muted">{tr.shopping.emptyHint}</p>
          </div>
        )}

        {groups.pending.map(({ category, items }) => (
          <section key={category} aria-label={shopCategoryLabel(category)}>
            <h2 className={cn(ui.sectionTitle, 'mb-1.5')}>
              <span aria-hidden>{SHOP_CATEGORY_EMOJI[category]}</span> {shopCategoryLabel(category)}
            </h2>
            <ul className={cn(ui.card, 'divide-y divide-line')}>
              {items.map((item) => (
                <ItemRow key={item.id} item={item} onToggle={actions.toggle} onRemove={actions.remove} />
              ))}
            </ul>
          </section>
        ))}

        {groups.done.length > 0 && (
          <section aria-label={tr.shopping.done(groups.done.length)}>
            <div className="mb-1 flex items-center justify-between">
              <h2 className={ui.sectionTitle}>{tr.shopping.done(groups.done.length)}</h2>
              <button type="button" className={cn(ui.btnGhost, 'min-h-9 text-sm')} onClick={actions.clearDone}>
                {tr.shopping.clearDone}
              </button>
            </div>
            <ul className={cn(ui.card, 'divide-y divide-line')}>
              {groups.done.map((item) => (
                <ItemRow key={item.id} item={item} onToggle={actions.toggle} onRemove={actions.remove} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

function AddItemForm({ onAdd }: { onAdd: (raw: string, category?: ShopCategory) => void }) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { data: ingredientNames } = useIngredientNames()
  const { quantity, query } = splitTyped(text)
  const suggestions = useMemo(
    () =>
      matchNames(query, [
        ...historyCandidates(),
        ...(ingredientNames ?? []).map((i) => ({ name: i.name, shop_category: i.shop_category, count: 0 })),
      ]),
    [query, ingredientNames],
  )

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onAdd(text)
    setText('')
    // Klavye açık kalsın: art arda yazılabilsin.
    inputRef.current?.focus()
  }

  return (
    <>
    <form onSubmit={submit} className="flex gap-2">
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={ui.input}
        placeholder={tr.shopping.inputPlaceholder}
        aria-label={tr.shopping.inputLabel}
        enterKeyHint="enter"
        autoComplete="off"
        autoCapitalize="sentences"
        maxLength={120}
      />
      <button
        type="submit"
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent transition active:scale-[0.96] disabled:opacity-50"
        aria-label={tr.shopping.add}
        disabled={!text.trim()}
      >
        <Plus className="size-6 shrink-0" aria-hidden strokeWidth={2.5} />
      </button>
    </form>
    {suggestions.length > 0 && (
      <ul className="no-scrollbar mt-2 flex gap-2 overflow-x-auto" aria-label={tr.shopping.suggestionsLabel}>
        {suggestions.map((s) => (
          <li key={s.name}>
            <button
              type="button"
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-sm font-medium active:bg-surface-2"
              // Klavye kapanmasın
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                onAdd(`${quantity}${s.name}`, s.shop_category)
                setText('')
                inputRef.current?.focus()
              }}
            >
              {quantity}
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    )}
    </>
  )
}

function ItemRow({
  item,
  onToggle,
  onRemove,
}: {
  item: ShoppingItem
  onToggle: (item: ShoppingItem) => void
  onRemove: (item: ShoppingItem) => void
}) {
  const { memberById } = useHousehold()
  const bought = !!item.checked_at
  const buyer = item.checked_by ? memberById.get(item.checked_by) : undefined

  return (
    <li className="flex items-center">
      <button
        type="button"
        role="checkbox"
        aria-checked={bought}
        aria-label={bought ? tr.shopping.markPending(item.name) : tr.shopping.markBought(item.name)}
        onClick={() => onToggle(item)}
        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pl-3 text-left transition active:bg-surface-2"
      >
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition',
            bought ? 'border-success bg-success text-white' : 'border-line',
          )}
          aria-hidden
        >
          {bought && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span className="min-w-0">
          <span className={cn('block truncate text-base', bought ? 'text-muted line-through' : 'font-medium')}>
            {item.name}
            {item.note && <span className="ml-1.5 font-normal text-muted">· {item.note}</span>}
          </span>
          {bought && buyer && item.checked_at && (
            <span className="block truncate text-xs text-muted">
              {tr.shopping.boughtBy(buyer.display_name, relativeTime(item.checked_at))}
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        className={cn(ui.iconBtn, 'mr-1 text-muted')}
        aria-label={tr.shopping.remove(item.name)}
        onClick={() => onRemove(item)}
      >
        <X className="size-5" aria-hidden />
      </button>
    </li>
  )
}

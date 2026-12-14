import { Check } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Skeleton } from '@/components/States'
import { chip, ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import { usePlanRange } from '@/data/plan'
import { useIngredientsFor, useShoppingActions, useShoppingItems } from '@/data/shopping'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { addDaysISO, formatWeekRange, weekStartISO, type ISODate } from '@/lib/date'
import { SHOP_CATEGORY_EMOJI, shopCategoryLabel } from '@/lib/enums'
import { buildShoppingLines, groupBy, selectPlannedDishes, type ShoppingLine } from '@/lib/planShopping'
import { normalizeSearch } from '@/lib/search'

/**
 * Haftanın planından alışveriş listesi: önizlemede evde olanların işareti kaldırılır, kalanı listeye düşer.
 * Geçmiş günler hesaba girmez (bu haftaysa bugünden itibaren).
 */
export function PlanShoppingSheet({
  open,
  onClose,
  weekStart: initialWeekStart,
}: {
  open: boolean
  onClose: () => void
  weekStart?: ISODate
}) {
  const today = useToday()
  const thisWeek = weekStartISO(today)
  const [weekStart, setWeekStart] = useState(initialWeekStart ?? thisWeek)
  const weekEnd = addDaysISO(weekStart, 6)
  const from = weekStart < today ? today : weekStart

  const { activeSlots } = useHousehold()
  const dishMap = useDishMap()
  const plan = usePlanRange(weekStart, weekEnd)
  const list = useShoppingItems()
  const actions = useShoppingActions()
  const online = useOnline()

  const selection = useMemo(
    () =>
      plan.data
        ? selectPlannedDishes({
            entries: plan.data.entries,
            flags: plan.data.flags,
            activeSlotIds: activeSlots.map((s) => s.id),
            fromDate: from,
            toDate: weekEnd,
          })
        : null,
    [plan.data, activeSlots, from, weekEnd],
  )
  const ingredients = useIngredientsFor(selection?.dishes.map((d) => d.dishId) ?? [])

  const lines = useMemo(() => {
    if (!selection || !ingredients.data) return null
    const byDish = groupBy(ingredients.data, (i) => i.dish_id)
    return buildShoppingLines(
      selection.dishes.flatMap(({ dishId, servings }) => {
        const dish = dishMap.get(dishId)
        if (!dish) return []
        return [{ dishName: dish.name, factor: servings / dish.default_servings, ingredients: byDish.get(dishId) ?? [] }]
      }),
    )
  }, [selection, ingredients.data, dishMap])

  const pendingNames = useMemo(
    () => new Set((list.data ?? []).filter((i) => !i.checked_at).map((i) => normalizeSearch(i.name))),
    [list.data],
  )

  // Kullanıcının dokunduğu satırlar; dokunulmayanlar "listede yoksa seçili" kuralına uyar.
  const [touched, setTouched] = useState(new Map<string, boolean>())
  const isChecked = (line: ShoppingLine) => touched.get(line.key) ?? !pendingNames.has(line.key)
  const toggle = (line: ShoppingLine) => setTouched((m) => new Map(m).set(line.key, !isChecked(line)))
  const setAll = (value: boolean) => setTouched(new Map((lines ?? []).map((l) => [l.key, value])))
  const chosen = (lines ?? []).filter(isChecked)

  const changeWeek = (start: ISODate) => {
    setWeekStart(start)
    setTouched(new Map())
  }

  const loading = plan.isPending || (selection && selection.dishes.length > 0 && ingredients.isPending)
  const groups = lines ? [...groupBy(lines, (l) => l.shop_category).entries()] : []

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={tr.shopping.fromPlanTitle}
      footer={
        <button
          type="button"
          className={cn(ui.btnPrimary, 'w-full')}
          disabled={!online || chosen.length === 0}
          onClick={() => {
            actions.addMany(chosen.map((l) => ({ name: l.name, note: l.note, shop_category: l.shop_category })))
            onClose()
          }}
        >
          {tr.shopping.addSelected(chosen.length)}
        </button>
      }
    >
      <div className="mb-3 flex gap-2">
        {[thisWeek, addDaysISO(thisWeek, 7)].map((start, i) => (
          <button
            key={start}
            type="button"
            className={chip(weekStart === start)}
            aria-pressed={weekStart === start}
            onClick={() => changeWeek(start)}
          >
            {i === 0 ? tr.shopping.thisWeek : tr.shopping.nextWeek}
          </button>
        ))}
        {weekStart !== thisWeek && weekStart !== addDaysISO(thisWeek, 7) && (
          <span className={chip(true)}>{formatWeekRange(weekStart)}</span>
        )}
      </div>

      {loading && (
        <div className="space-y-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}

      {selection && !loading && selection.dishes.length === 0 && (
        <p className="py-4 text-sm text-muted">{tr.shopping.planEmpty}</p>
      )}

      {lines && selection && selection.dishes.length > 0 && (
        <>
          <p className="mb-1 text-sm text-muted">{tr.shopping.planSummary(selection.dishes.length)}</p>
          {selection.freeTextCount > 0 && (
            <p className="mb-1 text-sm text-muted">{tr.shopping.freeTextNote(selection.freeTextCount)}</p>
          )}
          <div className="mb-2 flex justify-end gap-1">
            <button type="button" className={cn(ui.btnGhost, 'min-h-9 text-sm')} onClick={() => setAll(true)}>
              {tr.shopping.selectAll}
            </button>
            <button type="button" className={cn(ui.btnGhost, 'min-h-9 text-sm')} onClick={() => setAll(false)}>
              {tr.shopping.selectNone}
            </button>
          </div>
          <div className="space-y-4">
            {groups.map(([category, items]) => (
              <section key={category} aria-label={shopCategoryLabel(category)}>
                <h3 className={cn(ui.sectionTitle, 'mb-1')}>
                  <span aria-hidden>{SHOP_CATEGORY_EMOJI[category]}</span> {shopCategoryLabel(category)}
                </h3>
                <ul className={cn(ui.card, 'divide-y divide-line')}>
                  {items.map((line) => {
                    const checked = isChecked(line)
                    return (
                      <li key={line.key}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggle(line)}
                          className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left transition active:bg-surface-2"
                        >
                          <span
                            className={cn(
                              'flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition',
                              checked ? 'border-accent bg-accent text-on-accent' : 'border-line',
                            )}
                            aria-hidden
                          >
                            {checked && <Check className="size-4" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={cn('block', checked ? 'font-medium' : 'text-muted')}>
                              {line.name}
                              {line.note && <span className="font-normal text-muted"> · {line.note}</span>}
                            </span>
                            <span className="block truncate text-xs text-muted">
                              {pendingNames.has(line.key) && (
                                <span className="font-semibold text-accent">{tr.shopping.alreadyOnList} · </span>
                              )}
                              {line.dishes.join(', ')}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">{tr.shopping.estimateNote}</p>
        </>
      )}
    </Sheet>
  )
}

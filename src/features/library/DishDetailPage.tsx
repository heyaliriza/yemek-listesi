import { Archive, ArchiveRestore, CalendarPlus, Clock, ExternalLink, Pencil, Star, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useDish, useDishActions, useDishMap } from '@/data/dishes'
import type { DishIngredient } from '@/data/types'
import { useDishHistory, useDishUsage } from '@/data/usage'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { formatDayLong, relativeDay } from '@/lib/date'
import {
  COURSE_EMOJI,
  courseLabel,
  PROTEIN_EMOJI,
  proteinLabel,
  SHOP_CATEGORIES,
  SHOP_CATEGORY_EMOJI,
  shopCategoryLabel,
} from '@/lib/enums'
import { Markdown } from '@/lib/markdown'
import { PlanDishSheet } from './PlanDishSheet'

export function DishDetailPage() {
  const { dishId } = useParams()
  const listDish = useDishMap().get(dishId ?? '')
  const { data: detail, isPending, isError, refetch } = useDish(dishId)
  const usage = useDishUsage(dishId ?? '')
  const { data: history } = useDishHistory(dishId)
  const { toggleFavorite, setArchived } = useDishActions()
  const online = useOnline()
  const today = useToday()
  const [planning, setPlanning] = useState(false)

  const dish = detail ?? listDish
  if (!dish) {
    if (isPending) return <DetailSkeleton />
    return (
      <>
        <PageHeader title={tr.library.title} back="/kutuphane" />
        {isError ? <ErrorState onRetry={() => void refetch()} /> : <ErrorState message={tr.library.notFound} />}
      </>
    )
  }

  const ingredients = detail?.dish_ingredients ?? []
  const groups = SHOP_CATEGORIES.map((cat) => [cat, ingredients.filter((i) => i.shop_category === cat)] as const).filter(
    ([, list]) => list.length > 0,
  )

  return (
    <div className="mx-auto max-w-xl pb-8">
      <PageHeader
        back={true}
        eyebrow={`${COURSE_EMOJI[dish.course]} ${courseLabel(dish.course)}`}
        title={dish.name}
        actions={
          <>
            <button
              type="button"
              className={ui.iconBtn}
              aria-label={dish.is_favorite ? tr.library.unfavorite : tr.library.favorite}
              aria-pressed={dish.is_favorite}
              disabled={!online}
              onClick={() => toggleFavorite(dish)}
            >
              <Star className={cn('size-6', dish.is_favorite ? 'fill-accent text-accent' : 'text-muted')} aria-hidden />
            </button>
            <Link to={`/kutuphane/${dish.id}/duzenle`} className={ui.iconBtn} aria-label={tr.common.edit}>
              <Pencil className="size-5" aria-hidden />
            </Link>
          </>
        }
      />

      <div className="space-y-5 px-4">
        <div className="flex flex-wrap gap-2 text-sm">
          {dish.archived && <Tag>{tr.library.archivedBadge}</Tag>}
          {dish.protein && dish.protein !== 'yok' && <Tag>{`${PROTEIN_EMOJI[dish.protein]} ${proteinLabel(dish.protein)}`}</Tag>}
          {dish.tags.map((t) => (
            <Tag key={t}>{`#${t}`}</Tag>
          ))}
        </div>

        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {dish.prep_minutes != null && (
            <Fact icon={<Clock className="size-4" />} label={tr.library.prepTime} value={tr.library.minutes(dish.prep_minutes)} />
          )}
          {dish.cook_minutes != null && (
            <Fact icon={<Clock className="size-4" />} label={tr.library.cookTime} value={tr.library.minutes(dish.cook_minutes)} />
          )}
          <Fact icon={<Users className="size-4" />} label="" value={tr.library.servings(dish.default_servings)} />
        </dl>

        <button
          type="button"
          className={cn(ui.btnPrimary, 'w-full')}
          disabled={!online || dish.archived}
          onClick={() => setPlanning(true)}
        >
          <CalendarPlus className="size-5" aria-hidden />
          {tr.library.plan}
        </button>

        {dish.prep_ahead_text && (
          <section className="rounded-2xl bg-accent-soft p-4">
            <h2 className="text-sm font-semibold text-muted">{tr.library.prepAhead}</h2>
            <p className="font-medium">
              {dish.prep_ahead_text}
              {dish.prep_ahead_hours ? (
                <span className="font-normal text-muted"> · {tr.library.prepAheadHours(dish.prep_ahead_hours)}</span>
              ) : null}
            </p>
          </section>
        )}

        <section>
          <h2 className="mb-2 text-lg font-semibold">{tr.library.ingredients}</h2>
          {isPending && !detail ? (
            <Skeleton className="h-24" />
          ) : groups.length === 0 ? (
            <p className="text-sm text-muted">{tr.library.noIngredients}</p>
          ) : (
            <div className="space-y-3">
              {groups.map(([cat, list]) => (
                <div key={cat}>
                  <h3 className={cn(ui.sectionTitle, 'mb-1')}>
                    {SHOP_CATEGORY_EMOJI[cat]} {shopCategoryLabel(cat)}
                  </h3>
                  <ul className={cn(ui.card, 'divide-y divide-line')}>
                    {list.map((ing) => (
                      <li key={ing.id} className="flex justify-between gap-3 px-3 py-2">
                        <span>{ing.name}</span>
                        <span className="text-muted">{formatQuantity(ing)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {ingredients.some((i) => i.is_estimate) && <p className="text-xs text-muted">{tr.library.estimate}</p>}
            </div>
          )}
        </section>

        {(dish.recipe_notes || dish.recipe_url) && (
          <section>
            <h2 className="mb-2 text-lg font-semibold">{tr.library.recipe}</h2>
            {dish.recipe_notes && <Markdown text={dish.recipe_notes} />}
            {dish.recipe_url && (
              <a
                href={dish.recipe_url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(ui.btnSecondary, 'mt-3 w-full')}
              >
                <ExternalLink className="size-4" aria-hidden />
                {tr.library.recipeLink}
              </a>
            )}
          </section>
        )}

        <section>
          <h2 className="mb-2 text-lg font-semibold">{tr.library.history}</h2>
          <p className="text-sm">
            {tr.library.timesMade(usage.timesMade)}
            {usage.lastMade && <span className="text-muted"> · {relativeDay(usage.lastMade, today)}</span>}
          </p>
          {history && history.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {history.map((date) => (
                <li key={date}>
                  <Link to={`/hafta?gun=${date}`} className="underline-offset-2 hover:underline">
                    {formatDayLong(date)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <button
          type="button"
          className={cn(ui.btnSecondary, 'w-full text-muted')}
          disabled={!online}
          onClick={() => setArchived(dish, !dish.archived)}
        >
          {dish.archived ? <ArchiveRestore className="size-5" aria-hidden /> : <Archive className="size-5" aria-hidden />}
          {dish.archived ? tr.library.unarchive : tr.library.archive}
        </button>
      </div>

      {planning && <PlanDishSheet dish={dish} open={planning} onClose={() => setPlanning(false)} />}
    </div>
  )
}

function formatQuantity(ing: DishIngredient): string {
  if (ing.quantity == null) return ing.unit ?? ''
  const qty = Number.isInteger(ing.quantity)
    ? String(ing.quantity)
    : ing.quantity.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
  return [qty, ing.unit].filter(Boolean).join(' ')
}

function Tag({ children }: { children: string }) {
  return <span className="rounded-full bg-surface-2 px-2.5 py-1">{children}</span>
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span aria-hidden>{icon}</span>
      {label && <dt>{label}:</dt>}
      <dd className="font-medium text-fg">{value}</dd>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-4 p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-12" />
      <Skeleton className="h-40" />
    </div>
  )
}

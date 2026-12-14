import { Archive, ArchiveRestore, CalendarPlus, ChefHat, Clock, ExternalLink, Pencil, Search, Star } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { ui } from '@/components/ui'
import { useDish, useDishActions, useDishMap } from '@/data/dishes'
import { useDishHistory, useDishUsage } from '@/data/usage'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { formatDayLong, relativeDay } from '@/lib/date'
import { COURSE_EMOJI, courseLabel, PROTEIN_EMOJI, proteinLabel } from '@/lib/enums'
import { Markdown } from '@/lib/markdown'
import { DEFAULT_SERVINGS, formatQuantity, MAX_SERVINGS, scaleQuantity } from '@/lib/servings'
import { ServingsStepper } from '@/features/plan/fields'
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
  const [searchParams] = useSearchParams()
  const [servings, setServings] = useState(() => {
    const fromUrl = Number(searchParams.get('kisi'))
    return Number.isInteger(fromUrl) && fromUrl > 0 && fromUrl <= MAX_SERVINGS ? fromUrl : DEFAULT_SERVINGS
  })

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

        <section aria-label={tr.library.ingredients}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{tr.library.ingredients}</h2>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted">{tr.library.servingsFor}</span>
              <ServingsStepper value={servings} onChange={(v) => setServings(v ?? DEFAULT_SERVINGS)} placeholder={DEFAULT_SERVINGS} />
            </div>
          </div>
          {isPending && !detail ? (
            <Skeleton className="h-24" />
          ) : ingredients.length === 0 ? (
            <p className="text-sm text-muted">{tr.library.noIngredients}</p>
          ) : (
            <>
              <ul className={cn(ui.card, 'divide-y divide-line')}>
                {ingredients.map((ing) => (
                  <li key={ing.id} className="flex justify-between gap-3 px-3 py-2.5">
                    <span>{ing.name}</span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {formatQuantity(
                        ing.quantity == null ? null : scaleQuantity(ing.quantity, dish.default_servings, servings),
                        ing.unit,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              {ingredients.some((i) => i.is_estimate) && (
                <p className="mt-1.5 px-1 text-xs text-muted">{tr.library.estimate}</p>
              )}
            </>
          )}
        </section>

        <section aria-label={tr.library.method}>
          <h2 className="mb-2 text-lg font-semibold">{tr.library.method}</h2>
          {dish.recipe_notes && (
            <Link to={`/kutuphane/${dish.id}/pisir?kisi=${servings}`} className={cn(ui.btnPrimary, 'mb-4 w-full')}>
              <ChefHat className="size-5" aria-hidden />
              {tr.cook.start}
            </Link>
          )}
          {dish.recipe_notes ? (
            <div className="recipe">
              <Markdown text={dish.recipe_notes} />
            </div>
          ) : (
            <p className="text-sm text-muted">{tr.library.noRecipe}</p>
          )}
          <div className="mt-3 flex flex-col gap-2">
            {dish.recipe_url && (
              <a href={dish.recipe_url} target="_blank" rel="noopener noreferrer" className={cn(ui.btnSecondary, 'w-full')}>
                <ExternalLink className="size-4" aria-hidden />
                {tr.library.recipeLink}
              </a>
            )}
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(`${dish.name} tarifi`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(ui.btnGhost, 'w-full')}
            >
              <Search className="size-4" aria-hidden />
              {tr.library.searchOnline}
            </a>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">{tr.library.history}</h2>
          <p className="text-sm">
            {tr.library.timesMade(usage.timesMade)}
            {usage.lastMade && <span className="text-muted"> · {relativeDay(usage.lastMade, today)}</span>}
          </p>
          {history && history.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {history.map(({ date, reviews }) => (
                <li key={date}>
                  <Link to={`/hafta?gun=${date}`} className="underline-offset-2 hover:underline">
                    {formatDayLong(date)}
                  </Link>
                  {reviews.map((text) => (
                    <p key={text} className="mt-0.5 mb-1.5 border-l-2 border-accent/50 pl-2 text-fg">
                      {text}
                    </p>
                  ))}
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

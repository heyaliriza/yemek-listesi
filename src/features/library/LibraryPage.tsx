import { Archive, Plus, Search, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { chip, ui } from '@/components/ui'
import { useDishActions, useDishes } from '@/data/dishes'
import { useUsage } from '@/data/usage'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { relativeDay } from '@/lib/date'
import { COURSE_EMOJI, COURSES, courseLabel, PROTEIN_EMOJI, PROTEINS, proteinLabel, type Course, type Protein } from '@/lib/enums'
import { compareTr, searchByName } from '@/lib/search'

type SortKey = 'name' | 'lastMade' | 'mostMade'

export function LibraryPage() {
  const { data: dishes, isPending, isError, refetch } = useDishes()
  const usage = useUsage()
  const today = useToday()
  const online = useOnline()
  const { toggleFavorite } = useDishActions()

  // Filtreler adreste tutulur: detaydan geri dönünce kaybolmaz.
  const [params, setParams] = useSearchParams()
  const course = (params.get('tur') as Course | null) ?? null
  const protein = (params.get('protein') as Protein | null) ?? null
  const tag = params.get('etiket')
  const favoritesOnly = params.get('favori') === '1'
  const showArchived = params.get('arsiv') === '1'
  const sort = (params.get('sira') as SortKey | null) ?? 'name'
  const [query, setQuery] = useState('')

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const allTags = useMemo(
    () => [...new Set((dishes ?? []).flatMap((d) => d.tags))].sort(compareTr),
    [dishes],
  )

  const visible = useMemo(() => {
    let list = (dishes ?? []).filter(
      (d) =>
        d.archived === showArchived &&
        (!course || d.course === course) &&
        (!protein || d.protein === protein) &&
        (!tag || d.tags.includes(tag)) &&
        (!favoritesOnly || d.is_favorite),
    )
    if (query.trim()) return searchByName(list, query)
    const stat = (id: string) => usage.byDish.get(id)
    if (sort === 'lastMade') {
      list = [...list].sort((a, b) => (stat(b.id)?.lastMade ?? '').localeCompare(stat(a.id)?.lastMade ?? ''))
    } else if (sort === 'mostMade') {
      list = [...list].sort((a, b) => (stat(b.id)?.timesMade ?? 0) - (stat(a.id)?.timesMade ?? 0))
    }
    return list
  }, [dishes, showArchived, course, protein, tag, favoritesOnly, query, sort, usage])

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title={tr.library.title}
        actions={
          <Link to="/kutuphane/yeni" className={cn(ui.iconBtn, 'bg-accent text-on-accent')} aria-label={tr.library.newDish}>
            <Plus className="size-6" aria-hidden />
          </Link>
        }
      />

      <div className="space-y-3 px-4">
        <label className="relative block">
          <span className="sr-only">{tr.library.searchPlaceholder}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr.library.searchPlaceholder}
            className={cn(ui.input, 'pl-10')}
            autoComplete="off"
          />
        </label>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={tr.dishForm.course}>
          <button type="button" className={chip(favoritesOnly)} aria-pressed={favoritesOnly} onClick={() => setParam('favori', favoritesOnly ? null : '1')}>
            <Star className="size-4" aria-hidden /> {tr.library.favoritesOnly}
          </button>
          {COURSES.map((c) => (
            <button
              key={c}
              type="button"
              className={chip(course === c)}
              aria-pressed={course === c}
              onClick={() => setParam('tur', course === c ? null : c)}
            >
              {COURSE_EMOJI[c]} {courseLabel(c)}
            </button>
          ))}
        </div>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={tr.dishForm.protein}>
          {PROTEINS.map((p) => (
            <button
              key={p}
              type="button"
              className={chip(protein === p)}
              aria-pressed={protein === p}
              onClick={() => setParam('protein', protein === p ? null : p)}
            >
              {PROTEIN_EMOJI[p]} {proteinLabel(p)}
            </button>
          ))}
        </div>

        {allTags.length > 0 && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={tr.dishForm.tags}>
            {allTags.map((t) => (
              <button
                key={t}
                type="button"
                className={chip(tag === t)}
                aria-pressed={tag === t}
                onClick={() => setParam('etiket', tag === t ? null : t)}
              >
                #{t}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <p className="flex-1 text-sm text-muted">{tr.library.count(visible.length)}</p>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">{tr.library.sortLabel}</span>
            <select
              value={sort}
              onChange={(e) => setParam('sira', e.target.value === 'name' ? null : e.target.value)}
              className="min-h-11 rounded-xl border border-line bg-surface px-2"
            >
              <option value="name">{tr.library.sort.name}</option>
              <option value="lastMade">{tr.library.sort.lastMade}</option>
              <option value="mostMade">{tr.library.sort.mostMade}</option>
            </select>
          </label>
          <button
            type="button"
            className={chip(showArchived)}
            aria-pressed={showArchived}
            onClick={() => setParam('arsiv', showArchived ? null : '1')}
          >
            <Archive className="size-4" aria-hidden /> {tr.library.showArchived}
          </button>
        </div>

        {isPending && (
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        )}
        {isError && !dishes && <ErrorState onRetry={() => void refetch()} />}

        {dishes && visible.length === 0 && <p className="py-8 text-center text-muted">{tr.library.empty}</p>}

        {visible.length > 0 && (
          <ul className={cn(ui.card, 'mb-6 divide-y divide-line')}>
            {visible.map((dish) => {
              const lastMade = usage.byDish.get(dish.id)?.lastMade
              return (
                <li key={dish.id} className="flex items-center">
                  <Link to={`/kutuphane/${dish.id}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2">
                    <span className="text-2xl" aria-hidden>
                      {COURSE_EMOJI[dish.course]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{dish.name}</span>
                      <span className="block truncate text-xs text-muted">
                        {dish.protein && dish.protein !== 'yok' ? `${PROTEIN_EMOJI[dish.protein]} ` : ''}
                        {courseLabel(dish.course)} ·{' '}
                        {lastMade ? tr.addSheet.lastMade(relativeDay(lastMade, today)) : tr.addSheet.neverMade}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className={cn(ui.iconBtn, 'mr-1')}
                    aria-label={dish.is_favorite ? tr.library.unfavorite : tr.library.favorite}
                    aria-pressed={dish.is_favorite}
                    disabled={!online}
                    onClick={() => toggleFavorite(dish)}
                  >
                    <Star className={cn('size-5', dish.is_favorite ? 'fill-accent text-accent' : 'text-muted')} aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

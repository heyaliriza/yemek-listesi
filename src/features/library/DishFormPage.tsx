import { Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState, Skeleton } from '@/components/States'
import { useToast } from '@/components/Toast'
import { chip, ui } from '@/components/ui'
import { DuplicateDishError, useDish, useDishActions, type DishInput, type IngredientInput } from '@/data/dishes'
import type { DishWithIngredients } from '@/data/types'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import {
  COURSE_EMOJI,
  COURSES,
  courseLabel,
  PROTEIN_EMOJI,
  PROTEINS,
  proteinLabel,
  SHOP_CATEGORIES,
  shopCategoryLabel,
  SUGGESTED_TAGS,
} from '@/lib/enums'
import { guessShopCategory } from '@/lib/shopCategory'
import { DEFAULT_SERVINGS } from '@/lib/servings'

export function DishFormPage() {
  const { dishId } = useParams()
  const { data, isPending, isError, refetch } = useDish(dishId)

  if (!dishId) return <DishForm />
  if (isPending) {
    return (
      <div className="space-y-4 p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-64" />
      </div>
    )
  }
  if (isError || !data) return <ErrorState message={isError ? undefined : tr.library.notFound} onRetry={() => void refetch()} />
  return <DishForm dish={data} />
}

interface IngredientRow extends Omit<IngredientInput, 'quantity'> {
  key: string
  quantity: string
}

const toNumber = (value: string): number | null => {
  const n = Number(value.replace(',', '.'))
  return value.trim() && Number.isFinite(n) && n > 0 ? n : null
}

function DishForm({ dish }: { dish?: DishWithIngredients }) {
  const navigate = useNavigate()
  const toast = useToast()
  const online = useOnline()
  const { createDish, updateDish } = useDishActions()

  const [name, setName] = useState(dish?.name ?? '')
  const [course, setCourse] = useState(dish?.course ?? 'ana_yemek')
  const [protein, setProtein] = useState(dish?.protein ?? null)
  const [tags, setTags] = useState<string[]>(dish?.tags ?? [])
  const [newTag, setNewTag] = useState('')
  const [prepMinutes, setPrepMinutes] = useState(dish?.prep_minutes?.toString() ?? '')
  const [cookMinutes, setCookMinutes] = useState(dish?.cook_minutes?.toString() ?? '')
  const [servings, setServings] = useState(dish?.default_servings?.toString() ?? String(DEFAULT_SERVINGS))
  const [prepText, setPrepText] = useState(dish?.prep_ahead_text ?? '')
  const [prepHours, setPrepHours] = useState(dish?.prep_ahead_hours?.toString() ?? '')
  const [notes, setNotes] = useState(dish?.recipe_notes ?? '')
  const [url, setUrl] = useState(dish?.recipe_url ?? '')
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    (dish?.dish_ingredients ?? []).map((i) => ({
      key: i.id,
      name: i.name,
      quantity: i.quantity?.toString().replace('.', ',') ?? '',
      unit: i.unit,
      shop_category: i.shop_category,
      is_estimate: i.is_estimate,
    })),
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const tagOptions = [...new Set([...SUGGESTED_TAGS, ...tags])]

  const toggleTag = (tag: string) =>
    setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]))

  const addCustomTag = () => {
    const tag = newTag.trim().toLocaleLowerCase('tr-TR')
    if (tag && !tags.includes(tag)) setTags((current) => [...current, tag])
    setNewTag('')
  }

  const updateIngredient = (key: string, patch: Partial<IngredientRow>) =>
    setIngredients((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (!name.trim()) return setError(tr.dishForm.nameRequired)
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) return setError(tr.dishForm.invalidUrl)

    const input: DishInput = {
      name: name.trim(),
      course,
      protein,
      tags,
      prep_minutes: toNumber(prepMinutes),
      cook_minutes: toNumber(cookMinutes),
      default_servings: Math.max(1, Math.round(toNumber(servings) ?? DEFAULT_SERVINGS)),
      prep_ahead_text: prepText.trim() || null,
      prep_ahead_hours: prepText.trim() ? toNumber(prepHours) : null,
      recipe_notes: notes.trim() || null,
      recipe_url: url.trim() || null,
    }
    const rows: IngredientInput[] = ingredients
      .filter((r) => r.name.trim())
      .map((r) => ({
        name: r.name,
        quantity: toNumber(r.quantity),
        unit: r.unit,
        shop_category: r.shop_category,
        is_estimate: r.is_estimate,
      }))

    setSaving(true)
    try {
      if (dish) {
        await updateDish(dish.id, input, rows)
        toast.show(tr.dishForm.saved)
        navigate(`/kutuphane/${dish.id}`, { replace: true })
      } else {
        const created = await createDish(input, rows)
        toast.show(tr.dishForm.saved)
        navigate(`/kutuphane/${created.id}`, { replace: true })
      }
    } catch (err) {
      setError(err instanceof DuplicateDishError ? tr.dishForm.duplicateName : tr.errors.saveFailed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="mx-auto max-w-xl pb-10" onSubmit={(e) => void onSubmit(e)} noValidate>
      <PageHeader back={true} title={dish ? tr.dishForm.titleEdit : tr.dishForm.titleNew} />

      <div className="space-y-5 px-4">
        <label className="block">
          <span className={ui.label}>{tr.dishForm.name}</span>
          <input className={ui.input} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
        </label>

        <fieldset>
          <legend className={ui.label}>{tr.dishForm.course}</legend>
          <div className="flex flex-wrap gap-2">
            {COURSES.map((c) => (
              <button key={c} type="button" className={chip(course === c)} aria-pressed={course === c} onClick={() => setCourse(c)}>
                {COURSE_EMOJI[c]} {courseLabel(c)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={ui.label}>{tr.dishForm.protein}</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip(protein === null)} aria-pressed={protein === null} onClick={() => setProtein(null)}>
              {tr.dishForm.proteinUnknown}
            </button>
            {PROTEINS.map((p) => (
              <button key={p} type="button" className={chip(protein === p)} aria-pressed={protein === p} onClick={() => setProtein(p)}>
                {PROTEIN_EMOJI[p]} {proteinLabel(p)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={ui.label}>{tr.dishForm.tags}</legend>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((t) => (
              <button key={t} type="button" className={chip(tags.includes(t))} aria-pressed={tags.includes(t)} onClick={() => toggleTag(t)}>
                #{t}
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              className={ui.input}
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addCustomTag()
                }
              }}
              placeholder={tr.dishForm.customTag}
              maxLength={24}
            />
            <button type="button" className={ui.btnSecondary} onClick={addCustomTag} disabled={!newTag.trim()}>
              {tr.dishForm.addTag}
            </button>
          </div>
        </fieldset>

        <div className="grid grid-cols-3 gap-3">
          <NumberField label={tr.dishForm.prepMinutes} value={prepMinutes} onChange={setPrepMinutes} />
          <NumberField label={tr.dishForm.cookMinutes} value={cookMinutes} onChange={setCookMinutes} />
          <NumberField label={tr.dishForm.servings} value={servings} onChange={setServings} />
        </div>

        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <label className="block">
            <span className={ui.label}>{tr.dishForm.prepAheadText}</span>
            <input
              className={ui.input}
              value={prepText}
              onChange={(e) => setPrepText(e.target.value)}
              placeholder={tr.dishForm.prepAheadPlaceholder}
              maxLength={120}
            />
          </label>
          <NumberField label={tr.dishForm.prepAheadHours} value={prepHours} onChange={setPrepHours} />
        </div>

        <fieldset>
          <legend className={ui.label}>{tr.dishForm.ingredients}</legend>
          <ul className="space-y-3">
            {ingredients.map((row) => (
              <li key={row.key} className="space-y-2 rounded-2xl border border-line p-3">
                <div className="flex gap-2">
                  <input
                    className={ui.input}
                    aria-label={tr.dishForm.ingredientName}
                    placeholder={tr.dishForm.ingredientName}
                    value={row.name}
                    onChange={(e) => updateIngredient(row.key, { name: e.target.value })}
                    onBlur={(e) => {
                      // Yeni satırda reyonu addan tahmin et
                      if (row.shop_category === 'diger' && e.target.value.trim()) {
                        updateIngredient(row.key, { shop_category: guessShopCategory(e.target.value) })
                      }
                    }}
                    maxLength={60}
                  />
                  <button
                    type="button"
                    className={cn(ui.iconBtn, 'text-danger')}
                    aria-label={tr.dishForm.removeIngredient}
                    onClick={() => setIngredients((rows) => rows.filter((r) => r.key !== row.key))}
                  >
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </div>
                <div className="grid grid-cols-[5rem_6rem_1fr] gap-2">
                  <input
                    className={ui.input}
                    aria-label={tr.dishForm.quantity}
                    placeholder={tr.dishForm.quantity}
                    inputMode="decimal"
                    value={row.quantity}
                    onChange={(e) => updateIngredient(row.key, { quantity: e.target.value, is_estimate: false })}
                  />
                  <input
                    className={ui.input}
                    aria-label={tr.dishForm.unit}
                    placeholder={tr.dishForm.unit}
                    value={row.unit ?? ''}
                    onChange={(e) => updateIngredient(row.key, { unit: e.target.value })}
                    maxLength={20}
                  />
                  <select
                    className={ui.input}
                    aria-label={tr.dishForm.category}
                    value={row.shop_category}
                    onChange={(e) =>
                      updateIngredient(row.key, { shop_category: e.target.value as IngredientRow['shop_category'] })
                    }
                  >
                    {SHOP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {shopCategoryLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={cn(ui.btnSecondary, 'mt-3 w-full')}
            onClick={() =>
              setIngredients((rows) => [
                ...rows,
                { key: crypto.randomUUID(), name: '', quantity: '', unit: '', shop_category: 'diger', is_estimate: false },
              ])
            }
          >
            <Plus className="size-5" aria-hidden />
            {tr.dishForm.addIngredient}
          </button>
        </fieldset>

        <label className="block">
          <span className={ui.label}>{tr.dishForm.recipeNotes}</span>
          <textarea className={cn(ui.input, 'min-h-32 py-2')} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <span className="mt-1 block text-xs text-muted">{tr.dishForm.recipeNotesHint}</span>
        </label>

        <label className="block">
          <span className={ui.label}>{tr.dishForm.recipeUrl}</span>
          <input className={ui.input} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <button type="submit" className={cn(ui.btnPrimary, 'w-full')} disabled={saving || !online}>
          {saving ? tr.common.saving : tr.common.save}
        </button>
        {!online && <p className="text-center text-sm text-muted">{tr.offline.editingDisabled}</p>}
      </div>
    </form>
  )
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className={cn(ui.label, 'truncate')}>{label}</span>
      <input className={ui.input} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ''))} />
    </label>
  )
}

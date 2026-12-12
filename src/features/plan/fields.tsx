import { Minus, Plus } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { chip, ui } from '@/components/ui'
import { useHousehold } from '@/data/household'
import { tr } from '@/i18n/tr'

/** Kişi sayısı: boş (belirtilmemiş) ya da 1–30 */
export function ServingsStepper({
  value,
  onChange,
  placeholder,
}: {
  value: number | null
  onChange: (v: number | null) => void
  placeholder: number
}) {
  const current = value ?? placeholder
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={`${ui.iconBtn} border border-line`}
        aria-label="Azalt"
        disabled={current <= 1}
        onClick={() => onChange(Math.max(1, current - 1))}
      >
        <Minus className="size-5" aria-hidden />
      </button>
      <output className={`w-10 text-center text-lg font-semibold ${value === null ? 'text-muted' : ''}`} aria-live="polite">
        {current}
      </output>
      <button
        type="button"
        className={`${ui.iconBtn} border border-line`}
        aria-label="Artır"
        disabled={current >= 30}
        onClick={() => onChange(Math.min(30, current + 1))}
      >
        <Plus className="size-5" aria-hidden />
      </button>
    </div>
  )
}

/** Kim pişiriyor: belirtme ya da hane üyelerinden biri */
export function CookPicker({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const { members } = useHousehold()
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tr.addSheet.cook}>
      <button type="button" role="radio" aria-checked={value === null} className={chip(value === null)} onClick={() => onChange(null)}>
        {tr.addSheet.nobody}
      </button>
      {members.map((m) => (
        <button
          key={m.user_id}
          type="button"
          role="radio"
          aria-checked={value === m.user_id}
          className={chip(value === m.user_id)}
          onClick={() => onChange(m.user_id)}
        >
          <Avatar member={m} />
          {m.display_name}
        </button>
      ))}
    </div>
  )
}

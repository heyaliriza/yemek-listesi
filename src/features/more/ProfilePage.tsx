import { useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import { ui } from '@/components/ui'
import { householdKey, useHousehold } from '@/data/household'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { supabase } from '@/lib/supabase'

const EMOJIS = ['👩‍🍳', '👨‍🍳', '🧑‍🍳', '👩', '👨', '🧔', '👵', '👴', '😺', '🐻', '🦊', '🌻', '🍋', '🫒', '🌶️', '☕']
const COLORS = ['#B4441F', '#C2410C', '#B45309', '#4D7C0F', '#047857', '#0E7490', '#1D4ED8', '#7E22CE', '#BE185D']

export function ProfilePage() {
  const { me } = useHousehold()
  const qc = useQueryClient()
  const toast = useToast()
  const online = useOnline()
  const navigate = useNavigate()

  const [name, setName] = useState(me.display_name)
  const [emoji, setEmoji] = useState(me.emoji)
  const [color, setColor] = useState(me.color)
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const { error } = await supabase
      .from('household_members')
      .update({ display_name: name.trim(), emoji, color })
      .eq('household_id', me.household_id)
      .eq('user_id', me.user_id)
    setSaving(false)
    if (error) return toast.error(tr.errors.saveFailed)
    await qc.invalidateQueries({ queryKey: householdKey(me.user_id) })
    toast.show(tr.profile.saved)
    navigate('/daha')
  }

  return (
    <form className="mx-auto max-w-xl" onSubmit={(e) => void onSubmit(e)}>
      <PageHeader back="/daha" title={tr.profile.title} />
      <div className="space-y-5 px-4 pb-8">
        <label className="block">
          <span className={ui.label}>{tr.profile.displayName}</span>
          <input className={ui.input} value={name} onChange={(e) => setName(e.target.value)} maxLength={30} required />
        </label>

        <fieldset>
          <legend className={ui.label}>{tr.profile.emoji}</legend>
          <div className="grid grid-cols-8 gap-1.5">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={emoji === e}
                onClick={() => setEmoji(emoji === e ? null : e)}
                className={cn(
                  'flex aspect-square min-h-11 items-center justify-center rounded-xl border text-2xl',
                  emoji === e ? 'border-accent bg-accent-soft' : 'border-line',
                )}
              >
                {e}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={ui.label}>{tr.profile.color}</legend>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className="flex size-11 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: c }}
              >
                {color === c && <Check className="size-5" aria-hidden />}
              </button>
            ))}
          </div>
        </fieldset>

        <button type="submit" className={cn(ui.btnPrimary, 'w-full')} disabled={saving || !online || !name.trim()}>
          {saving ? tr.common.saving : tr.common.save}
        </button>
      </div>
    </form>
  )
}

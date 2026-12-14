import { ArrowRightLeft, BookOpen, CircleCheck, CircleDashed, Copy, MessageSquareText, Settings2, Soup, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Sheet } from '@/components/Sheet'
import { useToast } from '@/components/Toast'
import { ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import type { PlanEntry } from '@/data/types'
import { useOnline } from '@/hooks/useOnline'
import { useToday } from '@/hooks/useToday'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { addDaysISO, formatDayLong, weekStartISO } from '@/lib/date'
import { COURSE_EMOJI, courseLabel } from '@/lib/enums'
import { DaySlotPicker, type DaySlot } from './DaySlotPicker'
import { CookPicker, ServingsStepper } from './fields'
import { usePlanSheets } from './PlanSheets'
import { DEFAULT_SERVINGS } from '@/lib/servings'

type Mode = 'menu' | 'move' | 'copy' | 'details' | 'review'

/** Yemeğe dokununca: Pişti, Taşı, Kopyala, Kalanı yarına ekle, Sil */
export function EntryActionsSheet({ open, onClose, entry }: { open: boolean; onClose: () => void; entry: PlanEntry }) {
  const { actions } = usePlanSheets()
  const { slotById } = useHousehold()
  const dishMap = useDishMap()
  const online = useOnline()
  const toast = useToast()
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>('menu')
  const [target, setTarget] = useState<DaySlot>({ date: entry.date, slotId: entry.slot_id })
  const [servings, setServings] = useState(entry.servings)
  const [cook, setCook] = useState(entry.cook_user_id)
  const [note, setNote] = useState(entry.note ?? '')
  const [review, setReview] = useState(entry.review ?? '')
  const today = useToday()

  const dish = entry.dish_id ? dishMap.get(entry.dish_id) : undefined
  const name = dish?.name ?? entry.free_text ?? '—'
  const weekStart = weekStartISO(entry.date)
  const days = Array.from({ length: 14 }, (_, i) => addDaysISO(weekStart, i))
  const cooked = entry.status === 'cooked'

  const run = (fn: () => void) => {
    fn()
    onClose()
  }

  const title = (
    <span className="flex items-center gap-2">
      <span aria-hidden>{COURSE_EMOJI[entry.course]}</span>
      <span className="truncate">{name}</span>
    </span>
  )

  const subtitle = (
    <p className="mb-3 text-sm text-muted">
      {formatDayLong(entry.date)} · {slotById.get(entry.slot_id)?.label} · {courseLabel(entry.course)}
    </p>
  )

  if (mode === 'move' || mode === 'copy') {
    const isMove = mode === 'move'
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={isMove ? tr.entry.moveTitle : tr.entry.copyTitle}
        footer={
          <button
            type="button"
            className={cn(ui.btnPrimary, 'w-full')}
            disabled={!online || (isMove && target.date === entry.date && target.slotId === entry.slot_id)}
            onClick={() =>
              run(() =>
                isMove
                  ? actions.moveEntry(entry, target.date, target.slotId)
                  : actions.copyEntry(entry, target.date, target.slotId),
              )
            }
          >
            {isMove ? tr.entry.moveConfirm : tr.entry.copyConfirm}
          </button>
        }
      >
        <p className="mb-3 text-sm text-muted">{name}</p>
        <DaySlotPicker days={days} value={target} onChange={setTarget} />
      </Sheet>
    )
  }

  if (mode === 'review') {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={title}
        footer={
          <button
            type="button"
            className={cn(ui.btnPrimary, 'w-full')}
            disabled={!online}
            onClick={() =>
              run(() => {
                actions.updateEntry(entry, { review: review.trim() || null })
                toast.show(tr.entry.reviewSaved)
              })
            }
          >
            {tr.common.save}
          </button>
        }
      >
        {subtitle}
        <label className="block">
          <span className={ui.label}>{tr.entry.reviewLabel}</span>
          <textarea
            className={cn(ui.input, 'min-h-28 py-2')}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder={tr.entry.reviewPlaceholder}
            maxLength={300}
            autoFocus
          />
        </label>
        <p className="mt-2 text-sm text-muted">{tr.entry.reviewHint}</p>
      </Sheet>
    )
  }

  if (mode === 'details') {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={title}
        footer={
          <button
            type="button"
            className={cn(ui.btnPrimary, 'w-full')}
            disabled={!online}
            onClick={() =>
              run(() => {
                actions.updateEntry(entry, { servings, cook_user_id: cook, note: note.trim() || null })
                toast.show(tr.entry.detailsSaved)
              })
            }
          >
            {tr.common.save}
          </button>
        }
      >
        {subtitle}
        <div className="space-y-4">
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
            <textarea
              className={cn(ui.input, 'min-h-20 py-2')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={tr.addSheet.notePlaceholder}
              maxLength={200}
            />
          </label>
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {subtitle}
      {!online && <p className="mb-2 text-sm text-danger">{tr.offline.editingDisabled}</p>}
      <ul className="space-y-0.5">
        <Action
          icon={cooked ? <CircleDashed /> : <CircleCheck />}
          label={cooked ? tr.entry.unmarkCooked : tr.entry.markCooked}
          disabled={!online}
          onClick={() => run(() => actions.updateEntry(entry, { status: cooked ? 'planned' : 'cooked' }))}
        />
        <Action icon={<ArrowRightLeft />} label={tr.entry.move} disabled={!online} onClick={() => setMode('move')} />
        <Action icon={<Copy />} label={tr.entry.copy} disabled={!online} onClick={() => setMode('copy')} />
        {!entry.leftover_of && (
          <Action
            icon={<Soup />}
            label={tr.entry.leftoverTomorrow}
            disabled={!online}
            onClick={() => run(() => actions.addLeftover(entry))}
          />
        )}
        {entry.dish_id && entry.date <= today && (
          <Action
            icon={<MessageSquareText />}
            label={entry.review ? tr.entry.reviewEdit : tr.entry.review}
            disabled={!online}
            onClick={() => setMode('review')}
          />
        )}
        <Action icon={<Settings2 />} label={tr.entry.editDetails} disabled={!online} onClick={() => setMode('details')} />
        {entry.dish_id && (
          <Action
            icon={<BookOpen />}
            label={tr.entry.openDish}
            onClick={() => run(() => navigate(`/kutuphane/${entry.dish_id}?kisi=${entry.servings ?? DEFAULT_SERVINGS}`))}
          />
        )}
        <Action
          icon={<Trash2 />}
          label={tr.entry.delete}
          danger
          disabled={!online}
          onClick={() => run(() => actions.deleteEntries([entry]))}
        />
      </ul>
    </Sheet>
  )
}

function Action({
  icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <li>
      <button
        type="button"
        className={cn(ui.menuItem, danger && 'text-danger', '[&>svg]:size-5 [&>svg]:shrink-0')}
        disabled={disabled}
        onClick={onClick}
      >
        {icon}
        <span>{label}</span>
      </button>
    </li>
  )
}

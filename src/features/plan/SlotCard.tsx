import { CircleCheck, Ellipsis, Plus } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { ui } from '@/components/ui'
import { useDishMap } from '@/data/dishes'
import { useHousehold } from '@/data/household'
import { useHighlightedEntries } from '@/data/realtime'
import type { MealSlot, PlanEntry, SlotFlag } from '@/data/types'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { relativeTime, type ISODate } from '@/lib/date'
import { COURSE_EMOJI, FLAG_EMOJI } from '@/lib/enums'
import { sortMenu } from '@/lib/menu'
import { usePlanSheets } from './PlanSheets'

const RECENT_EDIT_MS = 12 * 60 * 60 * 1000

interface SlotCardProps {
  date: ISODate
  slot: MealSlot
  entries: PlanEntry[]
  flags: SlotFlag[]
  variant?: 'full' | 'compact'
}

export function SlotCard({ date, slot, entries, flags, variant = 'full' }: SlotCardProps) {
  const { isPlanner, me, memberById } = useHousehold()
  const { openAdd, openFlags } = usePlanSheets()
  const online = useOnline()
  const menu = sortMenu(entries)
  const compact = variant === 'compact'

  const outside = flags.find((f) => f.kind === 'eating_out' || f.kind === 'takeaway')
  const guests = flags.find((f) => f.kind === 'guests')

  // "Ayşe güncelledi · 5 dk önce": diğer kişinin son değişikliği
  const lastEdit = entries
    .filter((e) => e.updated_by && e.updated_by !== me.user_id)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
  const lastEditor = lastEdit?.updated_by ? memberById.get(lastEdit.updated_by) : undefined
  const showLastEdit = lastEdit && lastEditor && Date.now() - new Date(lastEdit.updated_at).getTime() < RECENT_EDIT_MS

  const add = () => openAdd(date, slot.id)

  return (
    <section
      aria-label={slot.label}
      className={cn(compact ? 'py-1' : cn(ui.card, 'p-3'), outside && menu.length === 0 && 'opacity-80')}
    >
      <header className={cn('flex items-center gap-2', compact ? 'min-h-9' : 'mb-1 min-h-11 pl-1')}>
        <h3 className={cn('font-semibold', compact ? 'text-sm text-muted' : 'text-lg')}>{slot.label}</h3>
        {!compact && slot.default_time && <span className="text-sm text-muted">{slot.default_time.slice(0, 5)}</span>}
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {outside && <Badge>{`${FLAG_EMOJI[outside.kind]} ${tr.enums.flag[outside.kind]}`}</Badge>}
          {guests && <Badge>{`${FLAG_EMOJI.guests} ${tr.slot.guestsLabel(guests.guests_count)}`}</Badge>}
        </div>
        <button
          type="button"
          className={cn(ui.iconBtn, compact && 'size-9 text-muted')}
          aria-label={tr.slot.menu(slot.label)}
          disabled={!online}
          onClick={() => openFlags(date, slot.id)}
        >
          <Ellipsis className="size-5" aria-hidden />
        </button>
      </header>

      {menu.length > 0 && (
        <ul className={cn(compact ? 'space-y-0.5' : 'space-y-1')}>
          {menu.map((entry) => (
            <EntryRow key={entry.id} entry={entry} compact={compact} />
          ))}
        </ul>
      )}

      {menu.length === 0 && outside && (
        <p className="px-1 pb-1 text-sm text-muted">
          {outside.kind === 'eating_out' ? tr.slot.eatingOutHint : tr.slot.takeawayHint}
        </p>
      )}

      {menu.length === 0 && !outside && !compact && isPlanner && (
        <button
          type="button"
          onClick={add}
          disabled={!online}
          className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-accent/50 font-semibold text-accent transition active:bg-accent-soft disabled:opacity-50"
        >
          <Plus className="size-6" aria-hidden />
          {tr.slot.addDish}
        </button>
      )}

      {menu.length === 0 && !outside && !compact && !isPlanner && (
        <div className="flex items-center justify-between gap-2 pl-1">
          <p className="text-sm text-muted">{tr.slot.empty}</p>
          <AddMoreButton onClick={add} disabled={!online} />
        </div>
      )}

      {(menu.length > 0 || compact) && !(compact && outside && menu.length === 0) && (
        <div className={cn('flex items-center gap-2', compact ? 'min-h-9' : 'mt-1 min-h-11')}>
          <AddMoreButton onClick={add} disabled={!online} compact={compact} />
          {showLastEdit && !compact && (
            <p className="ml-auto truncate text-xs text-muted">
              {tr.slot.updatedBy(lastEditor.display_name, relativeTime(lastEdit.updated_at))}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function AddMoreButton({ onClick, disabled, compact }: { onClick: () => void; disabled?: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(ui.btnGhost, compact ? 'min-h-9 px-2 text-sm' : 'px-2')}
    >
      <Plus className="size-4" aria-hidden />
      {tr.slot.addMore}
    </button>
  )
}

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-fg">
      {children}
    </span>
  )
}

function EntryRow({ entry, compact }: { entry: PlanEntry; compact: boolean }) {
  const { openEntry } = usePlanSheets()
  const { memberById } = useHousehold()
  const dishMap = useDishMap()
  const highlighted = useHighlightedEntries()

  const dish = entry.dish_id ? dishMap.get(entry.dish_id) : undefined
  const name = dish?.name ?? entry.free_text ?? '—'
  const cook = entry.cook_user_id ? memberById.get(entry.cook_user_id) : undefined
  const cooked = entry.status === 'cooked'
  const meta = [
    cook && tr.slot.cooks(cook.display_name),
    entry.servings && tr.slot.servings(entry.servings),
    entry.note,
  ].filter(Boolean)

  return (
    <li>
      <button
        type="button"
        onClick={() => openEntry(entry)}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl px-1 text-left transition active:bg-surface-2',
          compact ? 'min-h-10 py-1' : 'min-h-12 py-1.5',
          highlighted.has(entry.id) && 'flash',
        )}
      >
        <span className={compact ? 'text-lg' : 'text-2xl'} aria-hidden>
          {COURSE_EMOJI[entry.course]}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn('block truncate', compact ? 'text-[15px]' : 'font-medium')}>
            {entry.leftover_of && <span className="text-muted">{tr.slot.leftoverPrefix}: </span>}
            {name}
          </span>
          {!compact && meta.length > 0 && <span className="block truncate text-xs text-muted">{meta.join(' · ')}</span>}
        </span>
        {cook && <Avatar member={cook} />}
        {cooked && <CircleCheck className="size-5 shrink-0 text-success" aria-label={tr.entry.cooked} />}
      </button>
    </li>
  )
}

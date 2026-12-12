import type { Member } from '@/data/types'
import { cn } from '@/lib/cn'

export function Avatar({ member, size = 'sm' }: { member: Member; size?: 'sm' | 'md' }) {
  const initial = member.display_name.charAt(0).toLocaleUpperCase('tr-TR')
  return (
    <span
      title={member.display_name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-surface',
        size === 'sm' ? 'size-6 text-xs' : 'size-9 text-base',
      )}
      style={{ backgroundColor: `${member.color}2e`, color: member.color }}
    >
      {member.emoji || initial}
    </span>
  )
}

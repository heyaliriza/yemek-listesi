import { BookOpen, CalendarDays, Ellipsis, Sun } from 'lucide-react'
import { NavLink } from 'react-router'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'

const TABS = [
  { to: '/bugun', label: tr.nav.today, Icon: Sun },
  { to: '/hafta', label: tr.nav.week, Icon: CalendarDays },
  { to: '/kutuphane', label: tr.nav.library, Icon: BookOpen },
  { to: '/daha', label: tr.nav.more, Icon: Ellipsis },
] as const

export function TabBar() {
  return (
    <nav
      aria-label="Ana menü"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-xl">
        {TABS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition',
                  isActive ? 'text-accent' : 'text-muted',
                )
              }
            >
              <Icon className="size-6" aria-hidden strokeWidth={1.8} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

import { BookOpen, CalendarDays, Ellipsis, ShoppingCart, Sun } from 'lucide-react'
import { NavLink } from 'react-router'
import { useShoppingItems } from '@/data/shopping'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'

const TABS = [
  { to: '/bugun', label: tr.nav.today, Icon: Sun },
  { to: '/hafta', label: tr.nav.week, Icon: CalendarDays },
  { to: '/alisveris', label: tr.nav.shopping, Icon: ShoppingCart },
  { to: '/kutuphane', label: tr.nav.library, Icon: BookOpen },
  { to: '/daha', label: tr.nav.more, Icon: Ellipsis },
] as const

export function TabBar() {
  const { data: shopping } = useShoppingItems()
  const pending = shopping?.filter((i) => !i.checked_at).length ?? 0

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
              <span className="relative">
                <Icon className="size-6" aria-hidden strokeWidth={1.8} />
                {to === '/alisveris' && pending > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[1.125rem] rounded-full bg-accent px-1 text-center text-[10px] leading-[1.125rem] font-bold text-on-accent"
                    aria-label={tr.shopping.pending(pending)}
                  >
                    {pending > 99 ? '99+' : pending}
                  </span>
                )}
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

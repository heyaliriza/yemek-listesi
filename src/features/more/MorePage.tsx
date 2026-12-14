import { ChevronRight, LogOut, Palette, Smartphone, Snowflake, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '@/components/Avatar'
import { PageHeader } from '@/components/PageHeader'
import { ui } from '@/components/ui'
import { useFreezerItems } from '@/data/freezer'
import { useHousehold } from '@/data/household'
import { signOut } from '@/features/auth/AuthProvider'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { ACCENTS, PATTERNS, useTheme } from '@/lib/theme'

export function MorePage() {
  const { me, members, household } = useHousehold()
  const navigate = useNavigate()
  const { data: freezer } = useFreezerItems()
  const theme = useTheme()

  const onSignOut = async () => {
    if (!window.confirm(tr.auth.signOutConfirm)) return
    await signOut()
    navigate('/giris', { replace: true })
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={tr.more.title} />
      <div className="space-y-4 px-4">
        <div className={cn(ui.card, 'flex items-center gap-3 p-4')}>
          <div className="flex -space-x-2">
            {members.map((m) => (
              <Avatar key={m.user_id} member={m} size="md" />
            ))}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{household.name}</p>
            <p className="truncate text-sm text-muted">
              {me.display_name} · {tr.enums.role[me.role]}
            </p>
          </div>
        </div>

        <ul className={cn(ui.card, 'divide-y divide-line')}>
          <Row
            to="/daha/dondurucu"
            icon={<Snowflake />}
            label={tr.freezer.moreLabel}
            detail={freezer ? tr.freezer.count(freezer.length) : undefined}
          />
        </ul>

        <ul className={cn(ui.card, 'divide-y divide-line')}>
          <Row to="/daha/profil" icon={<UserRound />} label={tr.more.profile} />
          <Row
            to="/daha/gorunum"
            icon={<Palette />}
            label={tr.theme.title}
            detail={`${ACCENTS.find((a) => a.id === theme.accent)?.name} · ${PATTERNS.find((p) => p.id === theme.pattern)?.name}`}
          />
          <Row to="/daha/kurulum" icon={<Smartphone />} label={tr.more.install} />
        </ul>

        <button type="button" className={cn(ui.btnSecondary, 'w-full text-danger')} onClick={() => void onSignOut()}>
          <LogOut className="size-5" aria-hidden />
          {tr.auth.signOut}
        </button>

        <p className="pb-6 text-center text-xs text-muted">{tr.more.version(__APP_VERSION__)}</p>
      </div>
    </div>
  )
}

function Row({ to, icon, label, detail }: { to: string; icon: ReactNode; label: string; detail?: string }) {
  return (
    <li>
      <Link to={to} className="flex min-h-14 items-center gap-3 px-4 [&>svg]:size-5 [&>svg]:text-muted">
        {icon}
        <span className="flex-1 font-medium">{label}</span>
        {detail && <span className="text-sm text-muted">{detail}</span>}
        <ChevronRight className="text-muted" aria-hidden />
      </Link>
    </li>
  )
}

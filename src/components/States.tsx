import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'
import { ui } from './ui'

export function Splash() {
  return (
    <div className="flex min-h-dvh items-center justify-center" aria-busy="true" aria-label={tr.common.loading}>
      <Logo className="size-16 animate-pulse" />
    </div>
  )
}

export function ErrorState({ message = tr.errors.loadFailed, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
      <p className="text-muted">{message}</p>
      {onRetry && (
        <button type="button" className={ui.btnSecondary} onClick={onRetry}>
          {tr.common.retry}
        </button>
      )}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-surface-2', className)} aria-hidden="true" />
}

/** Öğün kartları yüklenirken */
export function SlotCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label={tr.common.loading}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn(ui.card, 'space-y-3 p-4')}>
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
    </div>
  )
}

import { WifiOff } from 'lucide-react'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { formatClock } from '@/lib/date'
import { lastSuccessfulFetch } from '@/lib/queryClient'

/** Çevrimdışıyken üstte: "Çevrimdışı · son güncelleme 10:42" */
export function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  const last = lastSuccessfulFetch()
  return (
    <div
      role="status"
      className="sticky top-0 z-20 flex items-center justify-center gap-2 bg-fg px-4 pt-[calc(0.375rem+env(safe-area-inset-top))] pb-1.5 text-sm text-bg"
    >
      <WifiOff className="size-4" aria-hidden />
      {tr.offline.banner(last ? formatClock(last) : null)}
    </div>
  )
}

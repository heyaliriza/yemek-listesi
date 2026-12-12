import { RefreshCw } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { tr } from '@/i18n/tr'
import { ui } from './ui'

const HOUR = 60 * 60 * 1000

/** Yeni sürüm çıkınca sorar; sessizce yeniden yüklemez. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      window.setInterval(() => void registration.update(), HOUR)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registration.update()
      })
    },
  })

  if (!needRefresh) return null

  return (
    <div
      role="status"
      className="fixed inset-x-3 top-[calc(0.5rem+env(safe-area-inset-top))] z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 shadow-lg"
    >
      <RefreshCw className="size-5 text-accent" aria-hidden />
      <span className="flex-1 text-sm font-medium">{tr.update.available}</span>
      <button type="button" className={ui.btnGhost} onClick={() => void updateServiceWorker(true)}>
        {tr.update.reload}
      </button>
    </div>
  )
}

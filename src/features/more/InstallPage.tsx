import { CircleCheck, Download } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { ui } from '@/components/ui'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { canPromptInstall, isAndroid, isIOS, isStandalone, promptInstall, subscribeInstallPrompt } from '@/lib/platform'

/** "Telefona yükle" rehberi: cihaz algılanır, yalnızca ilgili adımlar gösterilir. */
export function InstallPage() {
  const ios = isIOS()
  const android = isAndroid()
  const standalone = isStandalone()
  const canInstall = useSyncExternalStore(subscribeInstallPrompt, canPromptInstall, () => false)
  const [showAll, setShowAll] = useState(false)

  const primary = ios ? 'ios' : android ? 'android' : 'desktop'

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back="/daha" title={tr.install.title} />
      <div className="space-y-4 px-4 pb-8">
        {standalone ? (
          <p className={cn(ui.card, 'flex items-center gap-3 p-4')}>
            <CircleCheck className="size-6 shrink-0 text-success" aria-hidden />
            {tr.install.installed}
          </p>
        ) : (
          <>
            {canInstall && (
              <button type="button" className={cn(ui.btnPrimary, 'w-full')} onClick={() => void promptInstall()}>
                <Download className="size-5" aria-hidden />
                {tr.install.installNow}
              </button>
            )}
            <Guide kind={primary} />
            {!showAll && (
              <button type="button" className={cn(ui.btnGhost, 'w-full')} onClick={() => setShowAll(true)}>
                {tr.install.otherDevices}
              </button>
            )}
            {showAll &&
              (['ios', 'android', 'desktop'] as const)
                .filter((k) => k !== primary)
                .map((k) => <Guide key={k} kind={k} />)}
          </>
        )}
      </div>
    </div>
  )
}

function Guide({ kind }: { kind: 'ios' | 'android' | 'desktop' }) {
  const content = {
    ios: { title: tr.install.iosTitle, steps: tr.install.iosSteps, note: tr.install.iosNote },
    android: { title: tr.install.androidTitle, steps: tr.install.androidSteps, note: null },
    desktop: { title: tr.install.desktopTitle, steps: tr.install.desktopSteps, note: null },
  }[kind]

  return (
    <section className={cn(ui.card, 'p-4')}>
      <h2 className="mb-3 text-lg font-semibold">{content.title}</h2>
      <ol className="space-y-3">
        {content.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent">
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      {content.note && <p className="mt-4 rounded-xl bg-surface-2 p-3 text-sm text-muted">{content.note}</p>}
    </section>
  )
}

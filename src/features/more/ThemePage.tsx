import { Check } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { ui } from '@/components/ui'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { ACCENTS, PATTERNS, setTheme, useTheme } from '@/lib/theme'

/** Uygulama rengi ve arka plan deseni; seçim hemen uygulanır, bu telefonda saklanır. */
export function ThemePage() {
  const theme = useTheme()

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back="/daha" title={tr.theme.title} />
      <div className="space-y-6 px-4 pb-8">
        <p className="rounded-2xl border border-line bg-surface p-3 text-sm text-muted">{tr.theme.hint}</p>

        <section aria-label={tr.theme.color}>
          <h2 className={cn(ui.sectionTitle, 'mb-2')}>{tr.theme.color}</h2>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tr.theme.color}>
            {ACCENTS.map((a) => {
              const selected = theme.accent === a.id
              return (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme({ accent: a.id })}
                  className={cn(
                    'flex min-h-14 items-center gap-2 rounded-2xl border bg-surface px-3 text-left font-medium transition',
                    selected ? 'border-accent ring-2 ring-accent' : 'border-line active:bg-surface-2',
                  )}
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: a.swatch }}
                  >
                    {selected && <Check className="size-4" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className="truncate">{a.name}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section aria-label={tr.theme.pattern}>
          <h2 className={cn(ui.sectionTitle, 'mb-2')}>{tr.theme.pattern}</h2>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={tr.theme.pattern}>
            {PATTERNS.map((p) => {
              const selected = theme.pattern === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={p.name}
                  onClick={() => setTheme({ pattern: p.id })}
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-2xl border bg-surface p-3 text-left transition',
                    selected ? 'border-accent ring-2 ring-accent' : 'border-line active:bg-surface-2',
                  )}
                >
                  <span className={cn('text-2xl tracking-widest', !p.emojis.length && 'text-muted')} aria-hidden>
                    {p.emojis.length ? p.emojis.slice(0, 4).join('') : '—'}
                  </span>
                  <span className="font-medium">{p.name}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section aria-label={tr.theme.preview} className="space-y-2">
          <h2 className={ui.sectionTitle}>{tr.theme.preview}</h2>
          <div className="rounded-2xl border border-line bg-surface p-3">
            <p className="font-semibold">🍲 Mercimek çorbası</p>
            <p className="text-sm text-muted">{tr.theme.previewLine}</p>
            <div className="mt-3 flex gap-2">
              <span className={cn(ui.btnPrimary, 'min-h-10 px-4 text-sm')}>{tr.common.save}</span>
              <span className="inline-flex min-h-10 items-center rounded-full bg-accent-soft px-3 text-sm font-medium text-accent">
                ✨ {tr.addSheet.suggestions}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

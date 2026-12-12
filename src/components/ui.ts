import { cn } from '@/lib/cn'

/** Ortak sınıflar. Dokunma hedefleri en az 44 px. */
export const ui = {
  btnPrimary:
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 font-semibold text-on-accent transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
  btnSecondary:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 font-medium transition active:bg-surface-2 disabled:opacity-50',
  btnGhost:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 font-medium text-accent transition active:bg-surface-2 disabled:opacity-50',
  btnDanger:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 font-medium text-danger transition active:bg-surface-2 disabled:opacity-50',
  iconBtn:
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg transition active:bg-surface-2 disabled:opacity-40',
  input:
    'block w-full min-h-12 rounded-xl border border-line bg-surface px-3 text-base text-fg placeholder:text-muted focus:border-accent focus:outline-none',
  label: 'mb-1.5 block text-sm font-medium text-muted',
  card: 'rounded-2xl border border-line bg-surface',
  sectionTitle: 'px-1 text-xs font-semibold uppercase tracking-wide text-muted',
  menuItem:
    'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left transition active:bg-surface-2 disabled:opacity-50',
}

export function chip(active: boolean, extra?: string): string {
  return cn(
    'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition',
    active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-fg active:bg-surface-2',
    extra,
  )
}

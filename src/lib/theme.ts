import { useSyncExternalStore } from 'react'

/** Uygulama rengi: index.css'te [data-accent] ile tanımlı */
export const ACCENTS = [
  { id: 'kiremit', name: 'Kiremit', swatch: '#b4441f' },
  { id: 'zeytin', name: 'Zeytin', swatch: '#4d6b17' },
  { id: 'deniz', name: 'Deniz', swatch: '#0f6c8a' },
  { id: 'patlican', name: 'Patlıcan', swatch: '#6b2fa0' },
  { id: 'nar', name: 'Nar', swatch: '#b8264a' },
  { id: 'hardal', name: 'Hardal', swatch: '#8f6100' },
] as const

/** Arka plan deseni: ekranın boş yerlerinde soluk emojiler */
export const PATTERNS = [
  { id: 'sade', name: 'Sade', emojis: [] },
  { id: 'manav', name: 'Manav', emojis: ['🍅', '🥕', '🍆', '🫑', '🥦', '🧅', '🥒', '🌽'] },
  { id: 'meyve', name: 'Meyve', emojis: ['🍓', '🍊', '🍋', '🍇', '🍉', '🍒', '🍑', '🍐'] },
  { id: 'sofra', name: 'Sofra', emojis: ['🍲', '🥘', '🍝', '🥗', '🍞', '🧀', '🫖', '🍳'] },
  { id: 'tatli', name: 'Tatlı', emojis: ['🍰', '🧁', '🍪', '🍩', '🍯', '🥧', '🍫', '🍮'] },
  { id: 'baharat', name: 'Baharat', emojis: ['🌶️', '🧄', '🌿', '🫒', '🍋', '🧂', '🫚', '🌰'] },
] as const

export type AccentId = (typeof ACCENTS)[number]['id']
export type PatternId = (typeof PATTERNS)[number]['id']
export interface Theme {
  accent: AccentId
  pattern: PatternId
}

const KEY = 'sofra.theme'
export const DEFAULT_THEME: Theme = { accent: 'kiremit', pattern: 'sade' }

function read(): Theme {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Theme> | null
    return {
      accent: ACCENTS.some((a) => a.id === raw?.accent) ? raw!.accent! : DEFAULT_THEME.accent,
      pattern: PATTERNS.some((p) => p.id === raw?.pattern) ? raw!.pattern! : DEFAULT_THEME.pattern,
    }
  } catch {
    return DEFAULT_THEME
  }
}

let current: Theme = typeof window === 'undefined' ? DEFAULT_THEME : read()
const listeners = new Set<() => void>()

function apply(theme: Theme) {
  const root = document.documentElement
  root.dataset.accent = theme.accent
  root.dataset.pattern = theme.pattern
  // Tarayıcı/durum çubuğu rengi sayfa zeminiyle aynı olsun
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim()
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][media*="light"]')
  if (meta && bg && !matchMedia('(prefers-color-scheme: dark)').matches) meta.content = bg
}

/** Açılışta, ilk çizimden önce çağrılır (renk sıçraması olmasın). */
export function applyStoredTheme() {
  apply(current)
}

export function setTheme(patch: Partial<Theme>) {
  current = { ...current, ...patch }
  localStorage.setItem(KEY, JSON.stringify(current))
  apply(current)
  listeners.forEach((l) => l())
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => current,
  )
}

/** Desen için sabit "rastgele" açı: her açılışta aynı görünsün */
export function tilt(i: number): number {
  return ((i * 37) % 41) - 20
}

/** Tarifler varsayılan olarak bu kadar kişi için gösterilir (iki kişilik hane). */
export const DEFAULT_SERVINGS = 2
export const MAX_SERVINGS = 20

/** Kütüphanedeki miktarı (base kişilik) istenen kişi sayısına oranlar. */
export function scaleQuantity(quantity: number, baseServings: number, servings: number): number {
  if (baseServings <= 0) return quantity
  return (quantity * servings) / baseServings
}

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [1 / 3, '⅓'],
  [0.5, '½'],
  [2 / 3, '⅔'],
  [0.75, '¾'],
]

/** Ağırlıkta en yakın 5'e (küçükse 1'e) yuvarlanır. */
const METRIC = new Set(['g', 'gr'])
const BIG_METRIC: Record<string, string> = { kg: 'g' }
/** Sıvılar hep mililitre yazılır; litre karşılığı parantez içinde */
const LIQUID_ML: Record<string, number> = { ml: 1, l: 1000, lt: 1000, litre: 1000 }

/** "400 ml (0,4 litre)"; 100 ml altında litre yazılmaz */
export function formatMl(ml: number): string {
  const rounded = roundMetric(ml)
  if (rounded < 100) return `${rounded} ml`
  const litre = (rounded / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 2 })
  return `${rounded} ml (${litre} litre)`
}

/** "0,75" yerine "¾", "1,5" yerine "1½"; çok küçük miktar sıfıra değil ¼'e yuvarlanır. */
function formatCount(value: number): string {
  const whole = Math.floor(value + 1e-9)
  const rest = value - whole
  if (rest < 0.125) return whole > 0 ? String(whole) : '¼'
  if (rest > 0.875) return String(whole + 1)
  let best = FRACTIONS[0]
  for (const f of FRACTIONS) if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f
  return whole > 0 ? `${whole}${best[1]}` : best[1]
}

function roundMetric(value: number): number {
  if (value < 20) return Math.max(1, Math.round(value))
  return Math.round(value / 5) * 5
}

export function formatQuantity(quantity: number | null, unit: string | null): string {
  if (quantity == null) return unit ?? ''
  const u = unit?.trim() ?? ''
  const lower = u.toLocaleLowerCase('tr-TR')

  if (lower in LIQUID_ML) return formatMl(quantity * LIQUID_ML[lower]!)
  // 0,5 kg → 500 g; 1,5 kg kalır
  if (lower in BIG_METRIC) {
    if (quantity < 1) return `${roundMetric(quantity * 1000)} ${BIG_METRIC[lower]}`
    const rounded = Math.round(quantity * 4) / 4
    return `${formatCount(rounded)} ${u}`
  }
  if (METRIC.has(lower)) return `${roundMetric(quantity)} ${u}`
  return [formatCount(quantity), u].filter(Boolean).join(' ')
}

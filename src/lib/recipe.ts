/** Tarif metnini (markdown) pişirme modu için adımlara ayırır ve adımlardaki süreleri bulur. */

export interface ParsedRecipe {
  steps: string[]
  tips: string[]
}

const NUMBERED = /^\s*\d+[.)]\s+(.+)$/
const BULLET = /^\s*[-*]\s+(.+)$/
const HEADING = /^\s*#{1,6}\s+(.*)$/

export function parseRecipe(markdown: string | null | undefined): ParsedRecipe {
  const lines = (markdown ?? '').split('\n')
  const steps: string[] = []
  const tips: string[] = []
  const loose: string[] = []
  let inTips = false

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const heading = HEADING.exec(line)
    if (heading) {
      inTips = /püf|ipucu|not/i.test(heading[1])
      continue
    }
    const numbered = NUMBERED.exec(line)
    const bullet = BULLET.exec(line)
    const text = (numbered?.[1] ?? bullet?.[1] ?? line).trim()
    if (inTips) tips.push(text)
    else if (numbered) steps.push(text)
    else loose.push(text)
  }
  // Numarasız yazılmış tariflerde her satır bir adım sayılır
  return { steps: steps.length ? steps : loose, tips: steps.length ? [...loose, ...tips] : tips }
}

export interface StepTimer {
  /** adımda yazdığı gibi: "25-30 dakika" */
  label: string
  /** zamanlayıcının kuracağı süre (aralıkta kısa olan, dakika) */
  minutes: number
}

const DURATION = /(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*(dakika|dk|saat)\b/giu

export function findTimers(step: string): StepTimer[] {
  const timers: StepTimer[] = []
  for (const match of step.matchAll(DURATION)) {
    const first = Number(match[1].replace(',', '.'))
    const unit = match[3].toLocaleLowerCase('tr-TR')
    const minutes = Math.round(unit === 'saat' ? first * 60 : first)
    if (minutes <= 0 || timers.some((t) => t.minutes === minutes)) continue
    timers.push({ label: match[0], minutes })
  }
  return timers
}

/** 125 dk → "2:05:00", 90 sn → "1:30" */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

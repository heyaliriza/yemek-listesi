/**
 * Türkçe karakterden ve büyük/küçük harften bağımsız arama.
 * "karniyarik" → "Karnıyarık", "IZMIR" → "İzmir köfte", "hunkar" → "Hünkâr beğendi".
 */
const TURKISH_MAP: Record<string, string> = {
  ı: 'i',
  ğ: 'g',
  ü: 'u',
  ş: 's',
  ö: 'o',
  ç: 'c',
}

export function normalizeSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR') // İ → i, I → ı
    .replace(/[ığüşöç]/g, (c) => TURKISH_MAP[c] ?? c)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // â, î, û, é…
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim()
}

/** tr kurallarıyla alfabetik karşılaştırma */
export function compareTr(a: string, b: string): number {
  return a.localeCompare(b, 'tr', { sensitivity: 'base' })
}

/**
 * Sorgu kelimelerinin hepsi metinde geçiyorsa puan döner (yüksek = daha iyi), geçmiyorsa null.
 * Baştan eşleşme > kelime başında eşleşme > içinde geçme.
 */
export function matchScore(query: string, text: string): number | null {
  const q = normalizeSearch(query)
  if (!q) return 0
  const t = normalizeSearch(text)
  const words = t.split(' ')
  let score = 0
  for (const token of q.split(' ')) {
    if (!t.includes(token)) return null
    if (t.startsWith(token)) score += 3
    else if (words.some((w) => w.startsWith(token))) score += 2
    else score += 1
  }
  if (t === q) score += 5
  return score
}

/** Puana, sonra ada göre sıralanmış eşleşmeler */
export function searchByName<T extends { name: string }>(items: readonly T[], query: string): T[] {
  const scored: { item: T; score: number }[] = []
  for (const item of items) {
    const score = matchScore(query, item.name)
    if (score !== null) scored.push({ item, score })
  }
  scored.sort((a, b) => b.score - a.score || compareTr(a.item.name, b.item.name))
  return scored.map((s) => s.item)
}

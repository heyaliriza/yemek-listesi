import type { ShopCategory } from '@/lib/enums'
import { normalizeSearch } from '@/lib/search'

/**
 * Malzeme adından market reyonunu tahmin eden küçük sözlük.
 * En uzun eşleşen kelime kazanır: "kuru fasulye" → kuru gıda, "taze fasulye" → manav.
 */
const DICTIONARY: Record<ShopCategory, string[]> = {
  manav: [
    'domates', 'biber', 'sogan', 'sarimsak', 'patates', 'havuc', 'kabak', 'patlican', 'ispanak', 'pirasa',
    'maydanoz', 'dereotu', 'nane', 'limon', 'marul', 'salatalik', 'taze fasulye', 'enginar', 'bezelye',
    'elma', 'lahana', 'kereviz', 'mantar', 'roka', 'semizotu', 'ayva', 'bamya', 'karnabahar', 'brokoli',
    'portakal', 'muz', 'yesillik', 'taze sogan', 'taze barbunya', 'bal kabagi', 'turp', 'pancar', 'nar',
  ],
  kasap_tavuk_balik: [
    'kiyma', 'et', 'kusbasi', 'tavuk', 'but', 'gogus', 'kanat', 'pirzola', 'balik', 'levrek', 'cipura',
    'hamsi', 'somon', 'istavrit', 'iskembe', 'ciger', 'kuzu', 'dana', 'biftek', 'incik',
  ],
  sut_sarkuteri: [
    'sut', 'yogurt', 'peynir', 'kasar', 'tereyagi', 'kaymak', 'yumurta', 'sucuk', 'krema', 'labne', 'lor',
    'zeytin', 'pastirma', 'salam', 'sosis',
  ],
  kuru_gida_bakliyat: [
    'pirinc', 'bulgur', 'mercimek', 'nohut', 'kuru fasulye', 'kuru barbunya', 'un', 'seker', 'tuz', 'salca',
    'domates salcasi', 'biber salcasi', 'makarna', 'sehriye', 'irmik', 'zeytinyagi', 'sivi yag', 'aycicek yagi',
    'pul biber', 'karabiber', 'kimyon', 'nane kuru', 'kekik', 'nisasta', 'tarhana', 'ceviz', 'findik',
    'kuru uzum', 'sirke', 'nar eksisi', 'kakao', 'vanilya', 'galeta', 'kabartma tozu', 'maya', 'pirinc unu',
    'bugday', 'kuru kayisi', 'susam', 'tahin', 'pekmez', 'bal', 'konserve',
  ],
  firin: ['ekmek', 'yufka', 'lavas', 'simit', 'bazlama', 'pide', 'tost ekmegi', 'baget'],
  dondurulmus: ['dondurulmus', 'donuk', 'dondurma'],
  diger: [],
}

const ENTRIES: [string, ShopCategory][] = Object.entries(DICTIONARY).flatMap(([category, words]) =>
  words.map((w) => [w, category as ShopCategory] as [string, ShopCategory]),
)

export function guessShopCategory(name: string): ShopCategory {
  const normalized = ` ${normalizeSearch(name)} `
  let best: [string, ShopCategory] | null = null
  for (const [word, category] of ENTRIES) {
    // Kelime başında eşleşme: "et" "sut" gibi kısa sözcükler başka kelimelerin içinde eşleşmesin.
    if (normalized.includes(` ${word}`) && (!best || word.length > best[0].length)) best = [word, category]
  }
  return best?.[1] ?? 'diger'
}

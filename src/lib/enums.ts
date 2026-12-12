import { tr } from '@/i18n/tr'
import type { Database } from '@/types/database'

type Enums = Database['public']['Enums']
export type Course = Enums['course']
export type Protein = Enums['protein']
export type ShopCategory = Enums['shop_category']
export type MemberRole = Enums['member_role']
export type EntryStatus = Enums['entry_status']
export type SlotFlagKind = Enums['slot_flag_kind']

/** Bir öğündeki menü bu sırayla dizilir. */
export const COURSES: readonly Course[] = [
  'corba',
  'ana_yemek',
  'yan_yemek',
  'zeytinyagli',
  'salata_meze',
  'tatli',
  'kahvaltilik',
  'diger',
]

export const COURSE_EMOJI: Record<Course, string> = {
  corba: '🍲',
  ana_yemek: '🍛',
  yan_yemek: '🍚',
  zeytinyagli: '🫒',
  salata_meze: '🥗',
  tatli: '🍮',
  kahvaltilik: '🍳',
  diger: '🍽️',
}

export const PROTEINS: readonly Protein[] = [
  'kirmizi_et',
  'kiyma',
  'tavuk',
  'balik',
  'bakliyat',
  'yumurta',
  'sebze',
  'hamur_isi',
  'yok',
]

export const PROTEIN_EMOJI: Record<Protein, string> = {
  kirmizi_et: '🥩',
  kiyma: '🍖',
  tavuk: '🐔',
  balik: '🐟',
  bakliyat: '🫘',
  yumurta: '🥚',
  sebze: '🥦',
  hamur_isi: '🥟',
  yok: '➖',
}

export const SHOP_CATEGORIES: readonly ShopCategory[] = [
  'manav',
  'kasap_tavuk_balik',
  'sut_sarkuteri',
  'kuru_gida_bakliyat',
  'firin',
  'dondurulmus',
  'diger',
]

export const SHOP_CATEGORY_EMOJI: Record<ShopCategory, string> = {
  manav: '🥬',
  kasap_tavuk_balik: '🥩',
  sut_sarkuteri: '🧀',
  kuru_gida_bakliyat: '🫘',
  firin: '🥖',
  dondurulmus: '🧊',
  diger: '🛒',
}

export const FLAG_KINDS: readonly SlotFlagKind[] = ['eating_out', 'takeaway', 'guests']

export const FLAG_EMOJI: Record<SlotFlagKind, string> = {
  eating_out: '🍽️',
  takeaway: '🛵',
  guests: '👥',
}

/** Kütüphanede önerilen etiketler (serbest etiket de eklenebilir) */
export const SUGGESTED_TAGS: readonly string[] = [
  'pratik',
  'fırın',
  'misafirlik',
  'kış',
  'yaz',
  'hafif',
  'vejetaryen',
]

export const courseLabel = (c: Course) => tr.enums.course[c]
export const proteinLabel = (p: Protein) => tr.enums.protein[p]
export const shopCategoryLabel = (c: ShopCategory) => tr.enums.shopCategory[c]

export function courseRank(c: Course): number {
  return COURSES.indexOf(c)
}

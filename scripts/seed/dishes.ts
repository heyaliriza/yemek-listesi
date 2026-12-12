/**
 * Başlangıç kütüphanesi: ~80 klasik Türk ev yemeği.
 * Miktarlar 4 kişilik ve "tahmini" olarak işaretlenir; hepsi uygulamadan düzenlenebilir ve arşivlenebilir.
 *
 * Reyon kısaltmaları:
 *   M manav · K kasap/tavuk/balık · S süt/şarküteri · B kuru gıda/bakliyat · F fırın · D dondurulmuş · X diğer
 */
import type { Database } from '../../src/types/database.ts'

type Enums = Database['public']['Enums']
type Reyon = 'M' | 'K' | 'S' | 'B' | 'F' | 'D' | 'X'
type Ingredient = [name: string, quantity: number | null, unit: string | null, reyon: Reyon]

export interface SeedDish {
  name: string
  course: Enums['course']
  protein: Enums['protein']
  tags: string[]
  prep: number
  cook: number
  prepAhead?: [text: string, hours: number]
  ingredients: Ingredient[]
}

export const REYON: Record<Reyon, Enums['shop_category']> = {
  M: 'manav',
  K: 'kasap_tavuk_balik',
  S: 'sut_sarkuteri',
  B: 'kuru_gida_bakliyat',
  F: 'firin',
  D: 'dondurulmus',
  X: 'diger',
}

const KIYMA: [string, number] = ['Kıymayı dondurucudan çıkar', 8]
const ET: [string, number] = ['Eti dondurucudan çıkar', 8]
const TAVUK: [string, number] = ['Tavuğu dondurucudan çıkar', 8]
const ISLAT = (what: string): [string, number] => [`${what} akşamdan ıslat`, 12]

export const SEED_DISHES: SeedDish[] = [
  // --- Çorbalar -------------------------------------------------------------
  {
    name: 'Mercimek çorbası', course: 'corba', protein: 'bakliyat', tags: ['pratik', 'kış', 'vejetaryen'], prep: 10, cook: 30,
    ingredients: [['Kırmızı mercimek', 1.5, 'su bardağı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Havuç', 1, 'adet', 'M'], ['Patates', 1, 'adet', 'M'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Un', 1, 'yemek kaşığı', 'B'], ['Limon', 1, 'adet', 'M']],
  },
  {
    name: 'Ezogelin çorbası', course: 'corba', protein: 'bakliyat', tags: ['kış', 'vejetaryen'], prep: 10, cook: 35,
    ingredients: [['Kırmızı mercimek', 1, 'su bardağı', 'B'], ['Bulgur', 2, 'yemek kaşığı', 'B'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Biber salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Kuru nane', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Tarhana çorbası', course: 'corba', protein: 'yok', tags: ['pratik', 'kış', 'vejetaryen'], prep: 5, cook: 20,
    ingredients: [['Tarhana', 4, 'yemek kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Yayla çorbası', course: 'corba', protein: 'yok', tags: ['kış', 'vejetaryen'], prep: 5, cook: 25,
    ingredients: [['Yoğurt', 1.5, 'su bardağı', 'S'], ['Pirinç', 0.5, 'su bardağı', 'B'], ['Yumurta', 1, 'adet', 'S'], ['Un', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 1, 'yemek kaşığı', 'S'], ['Kuru nane', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Domates çorbası', course: 'corba', protein: 'sebze', tags: ['pratik', 'vejetaryen'], prep: 10, cook: 25,
    ingredients: [['Domates', 6, 'adet', 'M'], ['Un', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Süt', 1, 'su bardağı', 'S'], ['Kaşar peyniri', 50, 'g', 'S']],
  },
  {
    name: 'Tavuk suyu çorbası', course: 'corba', protein: 'tavuk', tags: ['kış'], prep: 10, cook: 40, prepAhead: TAVUK,
    ingredients: [['Tavuk göğsü', 300, 'g', 'K'], ['Şehriye', 0.5, 'su bardağı', 'B'], ['Havuç', 1, 'adet', 'M'], ['Limon', 1, 'adet', 'M'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Sebze çorbası', course: 'corba', protein: 'sebze', tags: ['hafif', 'vejetaryen'], prep: 15, cook: 30,
    ingredients: [['Patates', 2, 'adet', 'M'], ['Havuç', 2, 'adet', 'M'], ['Kabak', 1, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Bezelye', 0.5, 'su bardağı', 'D'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
  {
    name: 'İşkembe çorbası', course: 'corba', protein: 'kirmizi_et', tags: ['kış'], prep: 20, cook: 120, prepAhead: ['İşkembeyi dondurucudan çıkar', 8],
    ingredients: [['İşkembe', 500, 'g', 'K'], ['Sarımsak', 4, 'diş', 'M'], ['Sirke', 3, 'yemek kaşığı', 'B'], ['Un', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Limon', 1, 'adet', 'M'], ['Yumurta', 1, 'adet', 'S']],
  },
  {
    name: 'Mantar çorbası', course: 'corba', protein: 'sebze', tags: ['vejetaryen'], prep: 10, cook: 25,
    ingredients: [['Kültür mantarı', 400, 'g', 'M'], ['Soğan', 1, 'adet', 'M'], ['Süt', 2, 'su bardağı', 'S'], ['Krema', 1, 'paket', 'S'], ['Un', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Düğün çorbası', course: 'corba', protein: 'kirmizi_et', tags: ['misafirlik', 'kış'], prep: 15, cook: 90, prepAhead: ET,
    ingredients: [['Kemikli kuzu eti', 400, 'g', 'K'], ['Yoğurt', 1, 'su bardağı', 'S'], ['Yumurta', 1, 'adet', 'S'], ['Un', 2, 'yemek kaşığı', 'B'], ['Limon', 1, 'adet', 'M'], ['Tereyağı', 1, 'yemek kaşığı', 'S'], ['Pul biber', 1, 'tatlı kaşığı', 'B']],
  },

  // --- Ana yemekler ---------------------------------------------------------
  {
    name: 'Kuru fasulye', course: 'ana_yemek', protein: 'bakliyat', tags: ['kış'], prep: 15, cook: 90, prepAhead: ISLAT('Fasulyeyi'),
    ingredients: [['Kuru fasulye', 2, 'su bardağı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Biber salçası', 1, 'yemek kaşığı', 'B'], ['Sıvı yağ', 3, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Etli nohut', course: 'ana_yemek', protein: 'bakliyat', tags: ['kış'], prep: 15, cook: 90, prepAhead: ['Nohudu akşamdan ıslat, eti dondurucudan çıkar', 12],
    ingredients: [['Nohut', 2, 'su bardağı', 'B'], ['Kuşbaşı et', 250, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Karnıyarık', course: 'ana_yemek', protein: 'kiyma', tags: ['fırın', 'yaz', 'misafirlik'], prep: 30, cook: 40, prepAhead: KIYMA,
    ingredients: [['Patlıcan', 6, 'adet', 'M'], ['Kıyma', 300, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Sivri biber', 4, 'adet', 'M'], ['Sarımsak', 2, 'diş', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Sıvı yağ', 1, 'su bardağı', 'B']],
  },
  {
    name: 'Etli taze fasulye', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['yaz'], prep: 20, cook: 60, prepAhead: ET,
    ingredients: [['Taze fasulye', 750, 'g', 'M'], ['Kuşbaşı et', 250, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Türlü', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['yaz', 'fırın'], prep: 25, cook: 60, prepAhead: ET,
    ingredients: [['Kuşbaşı et', 300, 'g', 'K'], ['Patlıcan', 2, 'adet', 'M'], ['Kabak', 2, 'adet', 'M'], ['Patates', 2, 'adet', 'M'], ['Taze fasulye', 200, 'g', 'M'], ['Domates', 3, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Soğan', 1, 'adet', 'M']],
  },
  {
    name: 'Tavuk sote', course: 'ana_yemek', protein: 'tavuk', tags: ['pratik'], prep: 15, cook: 25, prepAhead: TAVUK,
    ingredients: [['Tavuk göğsü', 600, 'g', 'K'], ['Kapya biber', 2, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Sarımsak', 2, 'diş', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Fırında tavuk patates', course: 'ana_yemek', protein: 'tavuk', tags: ['fırın', 'pratik'], prep: 15, cook: 50, prepAhead: TAVUK,
    ingredients: [['Tavuk baget', 8, 'adet', 'K'], ['Patates', 5, 'adet', 'M'], ['Soğan', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Zeytinyağı', 4, 'yemek kaşığı', 'B'], ['Kekik', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Izgara köfte', course: 'ana_yemek', protein: 'kiyma', tags: ['pratik', 'misafirlik'], prep: 20, cook: 20, prepAhead: KIYMA,
    ingredients: [['Kıyma', 500, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Bayat ekmek', 2, 'dilim', 'F'], ['Yumurta', 1, 'adet', 'S'], ['Kimyon', 1, 'tatlı kaşığı', 'B'], ['Maydanoz', 0.5, 'demet', 'M']],
  },
  {
    name: 'İzmir köfte', course: 'ana_yemek', protein: 'kiyma', tags: ['fırın'], prep: 30, cook: 45, prepAhead: KIYMA,
    ingredients: [['Kıyma', 500, 'g', 'K'], ['Patates', 4, 'adet', 'M'], ['Sivri biber', 4, 'adet', 'M'], ['Domates', 3, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Bayat ekmek', 2, 'dilim', 'F'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Hünkâr beğendi', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['misafirlik', 'kış'], prep: 30, cook: 90, prepAhead: ET,
    ingredients: [['Kuşbaşı et', 500, 'g', 'K'], ['Patlıcan', 5, 'adet', 'M'], ['Süt', 2, 'su bardağı', 'S'], ['Kaşar peyniri', 100, 'g', 'S'], ['Un', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 3, 'yemek kaşığı', 'S'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M']],
  },
  {
    name: 'Mantı', course: 'ana_yemek', protein: 'kiyma', tags: ['misafirlik'], prep: 15, cook: 20,
    ingredients: [['Kuru mantı', 500, 'g', 'B'], ['Yoğurt', 2, 'su bardağı', 'S'], ['Sarımsak', 2, 'diş', 'M'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Pul biber', 1, 'tatlı kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Kıymalı ıspanak', course: 'ana_yemek', protein: 'kiyma', tags: ['kış', 'pratik'], prep: 15, cook: 30, prepAhead: KIYMA,
    ingredients: [['Ispanak', 1, 'kg', 'M'], ['Kıyma', 200, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Yoğurt', 1, 'su bardağı', 'S']],
  },
  {
    name: 'Kıymalı pırasa', course: 'ana_yemek', protein: 'kiyma', tags: ['kış'], prep: 15, cook: 40, prepAhead: KIYMA,
    ingredients: [['Pırasa', 1, 'kg', 'M'], ['Kıyma', 200, 'g', 'K'], ['Havuç', 1, 'adet', 'M'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Kabak musakka', course: 'ana_yemek', protein: 'kiyma', tags: ['yaz', 'pratik'], prep: 15, cook: 35, prepAhead: KIYMA,
    ingredients: [['Kabak', 5, 'adet', 'M'], ['Kıyma', 250, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Sivri biber', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Patlıcan musakka', course: 'ana_yemek', protein: 'kiyma', tags: ['yaz', 'fırın'], prep: 25, cook: 45, prepAhead: KIYMA,
    ingredients: [['Patlıcan', 5, 'adet', 'M'], ['Kıyma', 300, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Sıvı yağ', 1, 'su bardağı', 'B']],
  },
  {
    name: 'Fırında balık', course: 'ana_yemek', protein: 'balik', tags: ['fırın', 'hafif'], prep: 15, cook: 30,
    ingredients: [['Levrek', 2, 'adet', 'K'], ['Patates', 3, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 4, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Hamsi tava', course: 'ana_yemek', protein: 'balik', tags: ['kış', 'pratik'], prep: 15, cook: 15,
    ingredients: [['Hamsi', 1, 'kg', 'K'], ['Mısır unu', 1, 'su bardağı', 'B'], ['Sıvı yağ', 1, 'su bardağı', 'B'], ['Limon', 1, 'adet', 'M'], ['Roka', 1, 'demet', 'M']],
  },
  {
    name: 'Etli bezelye', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['pratik'], prep: 15, cook: 50, prepAhead: ET,
    ingredients: [['Bezelye', 500, 'g', 'D'], ['Kuşbaşı et', 250, 'g', 'K'], ['Havuç', 1, 'adet', 'M'], ['Patates', 1, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Orman kebabı', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['kış'], prep: 20, cook: 75, prepAhead: ET,
    ingredients: [['Kuşbaşı et', 500, 'g', 'K'], ['Patates', 2, 'adet', 'M'], ['Havuç', 2, 'adet', 'M'], ['Bezelye', 1, 'su bardağı', 'D'], ['Soğan', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Tas kebabı', course: 'ana_yemek', protein: 'kirmizi_et', tags: ['kış'], prep: 15, cook: 90, prepAhead: ET,
    ingredients: [['Kuşbaşı et', 600, 'g', 'K'], ['Soğan', 2, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Ekşili köfte', course: 'ana_yemek', protein: 'kiyma', tags: ['kış'], prep: 30, cook: 40, prepAhead: KIYMA,
    ingredients: [['Kıyma', 400, 'g', 'K'], ['Pirinç', 0.25, 'su bardağı', 'B'], ['Havuç', 1, 'adet', 'M'], ['Patates', 2, 'adet', 'M'], ['Yumurta', 1, 'adet', 'S'], ['Limon', 1, 'adet', 'M'], ['Un', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Patates oturtma', course: 'ana_yemek', protein: 'kiyma', tags: ['fırın', 'pratik'], prep: 20, cook: 40, prepAhead: KIYMA,
    ingredients: [['Patates', 5, 'adet', 'M'], ['Kıyma', 300, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Kapuska', course: 'ana_yemek', protein: 'kiyma', tags: ['kış'], prep: 15, cook: 45, prepAhead: KIYMA,
    ingredients: [['Beyaz lahana', 1, 'adet', 'M'], ['Kıyma', 200, 'g', 'K'], ['Soğan', 1, 'adet', 'M'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Pul biber', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Yeşil mercimek yemeği', course: 'ana_yemek', protein: 'bakliyat', tags: ['kış', 'vejetaryen', 'pratik'], prep: 10, cook: 40,
    ingredients: [['Yeşil mercimek', 1.5, 'su bardağı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Havuç', 1, 'adet', 'M'], ['Bulgur', 2, 'yemek kaşığı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Fırında sebze', course: 'ana_yemek', protein: 'sebze', tags: ['fırın', 'vejetaryen', 'hafif', 'yaz'], prep: 20, cook: 45,
    ingredients: [['Patlıcan', 2, 'adet', 'M'], ['Kabak', 2, 'adet', 'M'], ['Patates', 3, 'adet', 'M'], ['Kapya biber', 2, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Zeytinyağı', 5, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Kabak mücveri', course: 'ana_yemek', protein: 'sebze', tags: ['yaz', 'vejetaryen'], prep: 20, cook: 25,
    ingredients: [['Kabak', 4, 'adet', 'M'], ['Yumurta', 3, 'adet', 'S'], ['Beyaz peynir', 150, 'g', 'S'], ['Un', 4, 'yemek kaşığı', 'B'], ['Dereotu', 1, 'demet', 'M'], ['Taze soğan', 3, 'dal', 'M']],
  },

  // --- Yan yemekler ---------------------------------------------------------
  {
    name: 'Pirinç pilavı', course: 'yan_yemek', protein: 'yok', tags: ['pratik'], prep: 5, cook: 25,
    ingredients: [['Baldo pirinç', 2, 'su bardağı', 'B'], ['Şehriye', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Bulgur pilavı', course: 'yan_yemek', protein: 'yok', tags: ['pratik'], prep: 10, cook: 25,
    ingredients: [['Pilavlık bulgur', 2, 'su bardağı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Domates', 1, 'adet', 'M'], ['Sivri biber', 2, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Makarna', course: 'yan_yemek', protein: 'hamur_isi', tags: ['pratik'], prep: 5, cook: 15,
    ingredients: [['Makarna', 500, 'g', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Tereyağı', 1, 'yemek kaşığı', 'S'], ['Kaşar peyniri', 100, 'g', 'S']],
  },
  {
    name: 'Su böreği', course: 'yan_yemek', protein: 'hamur_isi', tags: ['misafirlik', 'fırın'], prep: 45, cook: 45,
    ingredients: [['Su böreği yufkası', 1, 'paket', 'F'], ['Beyaz peynir', 300, 'g', 'S'], ['Yumurta', 3, 'adet', 'S'], ['Süt', 1, 'su bardağı', 'S'], ['Tereyağı', 125, 'g', 'S'], ['Maydanoz', 0.5, 'demet', 'M']],
  },
  {
    name: 'Patates püresi', course: 'yan_yemek', protein: 'yok', tags: ['pratik', 'vejetaryen'], prep: 10, cook: 25,
    ingredients: [['Patates', 6, 'adet', 'M'], ['Süt', 1, 'su bardağı', 'S'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Sigara böreği', course: 'yan_yemek', protein: 'hamur_isi', tags: ['misafirlik'], prep: 20, cook: 20,
    ingredients: [['Yufka', 2, 'adet', 'F'], ['Beyaz peynir', 250, 'g', 'S'], ['Maydanoz', 0.5, 'demet', 'M'], ['Sıvı yağ', 2, 'su bardağı', 'B']],
  },
  {
    name: 'Ispanaklı börek', course: 'yan_yemek', protein: 'hamur_isi', tags: ['fırın', 'kış'], prep: 25, cook: 40,
    ingredients: [['Yufka', 3, 'adet', 'F'], ['Ispanak', 500, 'g', 'M'], ['Beyaz peynir', 200, 'g', 'S'], ['Yumurta', 2, 'adet', 'S'], ['Süt', 1, 'su bardağı', 'S'], ['Soğan', 1, 'adet', 'M']],
  },
  {
    name: 'Fırın makarna', course: 'yan_yemek', protein: 'hamur_isi', tags: ['fırın'], prep: 15, cook: 35,
    ingredients: [['Makarna', 500, 'g', 'B'], ['Süt', 3, 'su bardağı', 'S'], ['Kaşar peyniri', 150, 'g', 'S'], ['Yumurta', 2, 'adet', 'S'], ['Un', 2, 'yemek kaşığı', 'B'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Patates kızartması', course: 'yan_yemek', protein: 'yok', tags: ['pratik'], prep: 10, cook: 20,
    ingredients: [['Patates', 5, 'adet', 'M'], ['Sıvı yağ', 3, 'su bardağı', 'B']],
  },

  // --- Zeytinyağlılar ---------------------------------------------------------
  {
    name: 'Zeytinyağlı taze fasulye', course: 'zeytinyagli', protein: 'sebze', tags: ['yaz', 'vejetaryen'], prep: 20, cook: 50,
    ingredients: [['Taze fasulye', 750, 'g', 'M'], ['Domates', 3, 'adet', 'M'], ['Soğan', 2, 'adet', 'M'], ['Zeytinyağı', 0.5, 'su bardağı', 'B'], ['Şeker', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Zeytinyağlı enginar', course: 'zeytinyagli', protein: 'sebze', tags: ['hafif', 'vejetaryen'], prep: 20, cook: 40,
    ingredients: [['Enginar', 6, 'adet', 'M'], ['Havuç', 1, 'adet', 'M'], ['Patates', 1, 'adet', 'M'], ['Bezelye', 0.5, 'su bardağı', 'D'], ['Limon', 2, 'adet', 'M'], ['Dereotu', 1, 'demet', 'M'], ['Zeytinyağı', 0.5, 'su bardağı', 'B']],
  },
  {
    name: 'Yaprak sarma', course: 'zeytinyagli', protein: 'sebze', tags: ['misafirlik', 'vejetaryen'], prep: 60, cook: 50,
    ingredients: [['Salamura asma yaprağı', 1, 'kavanoz', 'B'], ['Baldo pirinç', 2, 'su bardağı', 'B'], ['Soğan', 3, 'adet', 'M'], ['Kuş üzümü', 2, 'yemek kaşığı', 'B'], ['Dolmalık fıstık', 2, 'yemek kaşığı', 'B'], ['Zeytinyağı', 1, 'su bardağı', 'B'], ['Limon', 1, 'adet', 'M'], ['Dereotu', 1, 'demet', 'M']],
  },
  {
    name: 'Zeytinyağlı biber dolma', course: 'zeytinyagli', protein: 'sebze', tags: ['yaz', 'misafirlik', 'vejetaryen'], prep: 30, cook: 45,
    ingredients: [['Dolmalık biber', 10, 'adet', 'M'], ['Pirinç', 1.5, 'su bardağı', 'B'], ['Soğan', 2, 'adet', 'M'], ['Domates', 1, 'adet', 'M'], ['Kuş üzümü', 1, 'yemek kaşığı', 'B'], ['Zeytinyağı', 0.5, 'su bardağı', 'B'], ['Dereotu', 0.5, 'demet', 'M']],
  },
  {
    name: 'Zeytinyağlı barbunya', course: 'zeytinyagli', protein: 'bakliyat', tags: ['vejetaryen'], prep: 15, cook: 60, prepAhead: ISLAT('Barbunyayı'),
    ingredients: [['Kuru barbunya', 2, 'su bardağı', 'B'], ['Havuç', 1, 'adet', 'M'], ['Patates', 1, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Domates', 2, 'adet', 'M'], ['Zeytinyağı', 0.5, 'su bardağı', 'B']],
  },
  {
    name: 'Zeytinyağlı pırasa', course: 'zeytinyagli', protein: 'sebze', tags: ['kış', 'hafif', 'vejetaryen'], prep: 15, cook: 35,
    ingredients: [['Pırasa', 1, 'kg', 'M'], ['Havuç', 2, 'adet', 'M'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 0.5, 'su bardağı', 'B'], ['Şeker', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'İmam bayıldı', course: 'zeytinyagli', protein: 'sebze', tags: ['yaz', 'vejetaryen'], prep: 30, cook: 45,
    ingredients: [['Patlıcan', 6, 'adet', 'M'], ['Soğan', 3, 'adet', 'M'], ['Domates', 3, 'adet', 'M'], ['Sarımsak', 5, 'diş', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Zeytinyağı', 1, 'su bardağı', 'B'], ['Maydanoz', 0.5, 'demet', 'M']],
  },
  {
    name: 'Zeytinyağlı kereviz', course: 'zeytinyagli', protein: 'sebze', tags: ['kış', 'vejetaryen'], prep: 20, cook: 40,
    ingredients: [['Kereviz', 2, 'adet', 'M'], ['Havuç', 1, 'adet', 'M'], ['Patates', 1, 'adet', 'M'], ['Portakal', 1, 'adet', 'M'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 0.5, 'su bardağı', 'B']],
  },
  {
    name: 'Zeytinyağlı kabak', course: 'zeytinyagli', protein: 'sebze', tags: ['yaz', 'pratik', 'vejetaryen'], prep: 10, cook: 25,
    ingredients: [['Kabak', 5, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Domates', 1, 'adet', 'M'], ['Pirinç', 2, 'yemek kaşığı', 'B'], ['Dereotu', 0.5, 'demet', 'M'], ['Zeytinyağı', 4, 'yemek kaşığı', 'B']],
  },

  // --- Salata ve mezeler ------------------------------------------------------
  {
    name: 'Çoban salata', course: 'salata_meze', protein: 'sebze', tags: ['yaz', 'pratik', 'hafif', 'vejetaryen'], prep: 10, cook: 0,
    ingredients: [['Domates', 3, 'adet', 'M'], ['Salatalık', 2, 'adet', 'M'], ['Sivri biber', 2, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Maydanoz', 0.5, 'demet', 'M'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 3, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Cacık', course: 'salata_meze', protein: 'yok', tags: ['yaz', 'pratik', 'vejetaryen'], prep: 10, cook: 0,
    ingredients: [['Yoğurt', 2, 'su bardağı', 'S'], ['Salatalık', 2, 'adet', 'M'], ['Sarımsak', 1, 'diş', 'M'], ['Kuru nane', 1, 'tatlı kaşığı', 'B'], ['Zeytinyağı', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Piyaz', course: 'salata_meze', protein: 'bakliyat', tags: ['vejetaryen'], prep: 15, cook: 60, prepAhead: ISLAT('Fasulyeyi'),
    ingredients: [['Kuru fasulye', 1.5, 'su bardağı', 'B'], ['Soğan', 2, 'adet', 'M'], ['Maydanoz', 1, 'demet', 'M'], ['Yumurta', 2, 'adet', 'S'], ['Sirke', 2, 'yemek kaşığı', 'B'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 3, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Havuç tarator', course: 'salata_meze', protein: 'sebze', tags: ['vejetaryen'], prep: 15, cook: 10,
    ingredients: [['Havuç', 4, 'adet', 'M'], ['Yoğurt', 1.5, 'su bardağı', 'S'], ['Sarımsak', 1, 'diş', 'M'], ['Ceviz', 0.5, 'su bardağı', 'B'], ['Zeytinyağı', 2, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Gavurdağı salatası', course: 'salata_meze', protein: 'sebze', tags: ['yaz', 'vejetaryen'], prep: 15, cook: 0,
    ingredients: [['Domates', 3, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Soğan', 1, 'adet', 'M'], ['Ceviz', 0.5, 'su bardağı', 'B'], ['Maydanoz', 1, 'demet', 'M'], ['Nar ekşisi', 2, 'yemek kaşığı', 'B'], ['Zeytinyağı', 3, 'yemek kaşığı', 'B'], ['Sumak', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Mercimek köftesi', course: 'salata_meze', protein: 'bakliyat', tags: ['misafirlik', 'vejetaryen'], prep: 30, cook: 20,
    ingredients: [['Kırmızı mercimek', 1, 'su bardağı', 'B'], ['İnce bulgur', 1.5, 'su bardağı', 'B'], ['Soğan', 1, 'adet', 'M'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Biber salçası', 1, 'yemek kaşığı', 'B'], ['Taze soğan', 1, 'demet', 'M'], ['Maydanoz', 1, 'demet', 'M'], ['Marul', 1, 'adet', 'M'], ['Limon', 1, 'adet', 'M']],
  },
  {
    name: 'Kısır', course: 'salata_meze', protein: 'yok', tags: ['misafirlik', 'vejetaryen'], prep: 20, cook: 0,
    ingredients: [['İnce bulgur', 2, 'su bardağı', 'B'], ['Domates salçası', 1, 'yemek kaşığı', 'B'], ['Biber salçası', 1, 'yemek kaşığı', 'B'], ['Taze soğan', 1, 'demet', 'M'], ['Maydanoz', 1, 'demet', 'M'], ['Nar ekşisi', 2, 'yemek kaşığı', 'B'], ['Limon', 1, 'adet', 'M'], ['Marul', 1, 'adet', 'M']],
  },
  {
    name: 'Yoğurtlu semizotu', course: 'salata_meze', protein: 'sebze', tags: ['yaz', 'hafif', 'vejetaryen'], prep: 10, cook: 0,
    ingredients: [['Semizotu', 1, 'demet', 'M'], ['Yoğurt', 1.5, 'su bardağı', 'S'], ['Sarımsak', 1, 'diş', 'M'], ['Zeytinyağı', 1, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Patlıcan salatası', course: 'salata_meze', protein: 'sebze', tags: ['yaz', 'vejetaryen'], prep: 15, cook: 20,
    ingredients: [['Patlıcan', 4, 'adet', 'M'], ['Sarımsak', 1, 'diş', 'M'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 3, 'yemek kaşığı', 'B'], ['Maydanoz', 0.5, 'demet', 'M']],
  },
  {
    name: 'Mevsim salata', course: 'salata_meze', protein: 'sebze', tags: ['pratik', 'hafif', 'vejetaryen'], prep: 10, cook: 0,
    ingredients: [['Marul', 1, 'adet', 'M'], ['Roka', 1, 'demet', 'M'], ['Havuç', 1, 'adet', 'M'], ['Kırmızı lahana', 0.25, 'adet', 'M'], ['Limon', 1, 'adet', 'M'], ['Zeytinyağı', 3, 'yemek kaşığı', 'B'], ['Nar ekşisi', 1, 'yemek kaşığı', 'B']],
  },

  // --- Tatlılar ---------------------------------------------------------------
  {
    name: 'Sütlaç', course: 'tatli', protein: 'yok', tags: ['vejetaryen'], prep: 10, cook: 45,
    ingredients: [['Süt', 1, 'litre', 'S'], ['Pirinç', 0.5, 'su bardağı', 'B'], ['Şeker', 1, 'su bardağı', 'B'], ['Pirinç unu', 2, 'yemek kaşığı', 'B'], ['Vanilya', 1, 'paket', 'B']],
  },
  {
    name: 'İrmik helvası', course: 'tatli', protein: 'yok', tags: ['pratik', 'vejetaryen'], prep: 5, cook: 25,
    ingredients: [['İrmik', 1, 'su bardağı', 'B'], ['Süt', 2, 'su bardağı', 'S'], ['Şeker', 1, 'su bardağı', 'B'], ['Tereyağı', 100, 'g', 'S'], ['Dolmalık fıstık', 2, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Revani', course: 'tatli', protein: 'yok', tags: ['fırın', 'misafirlik'], prep: 15, cook: 35,
    ingredients: [['İrmik', 1, 'su bardağı', 'B'], ['Un', 1, 'su bardağı', 'B'], ['Yumurta', 4, 'adet', 'S'], ['Şeker', 2.5, 'su bardağı', 'B'], ['Yoğurt', 1, 'su bardağı', 'S'], ['Kabartma tozu', 1, 'paket', 'B'], ['Limon', 0.5, 'adet', 'M']],
  },
  {
    name: 'Kabak tatlısı', course: 'tatli', protein: 'yok', tags: ['kış', 'vejetaryen'], prep: 10, cook: 60, prepAhead: ['Kabağı şekerleyip akşamdan beklet', 12],
    ingredients: [['Bal kabağı', 1, 'kg', 'M'], ['Şeker', 1.5, 'su bardağı', 'B'], ['Ceviz', 0.5, 'su bardağı', 'B'], ['Tahin', 3, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Şekerpare', course: 'tatli', protein: 'yok', tags: ['fırın', 'misafirlik'], prep: 25, cook: 35,
    ingredients: [['Un', 3, 'su bardağı', 'B'], ['İrmik', 0.5, 'su bardağı', 'B'], ['Tereyağı', 125, 'g', 'S'], ['Yumurta', 2, 'adet', 'S'], ['Pudra şekeri', 0.5, 'su bardağı', 'B'], ['Şeker', 3, 'su bardağı', 'B'], ['Limon', 0.5, 'adet', 'M']],
  },
  {
    name: 'Keşkül', course: 'tatli', protein: 'yok', tags: ['vejetaryen'], prep: 10, cook: 25,
    ingredients: [['Süt', 1, 'litre', 'S'], ['Badem', 0.5, 'su bardağı', 'B'], ['Şeker', 1, 'su bardağı', 'B'], ['Pirinç unu', 3, 'yemek kaşığı', 'B'], ['Hindistan cevizi', 2, 'yemek kaşığı', 'B']],
  },
  {
    name: 'Un helvası', course: 'tatli', protein: 'yok', tags: ['kış'], prep: 5, cook: 30,
    ingredients: [['Un', 2, 'su bardağı', 'B'], ['Tereyağı', 125, 'g', 'S'], ['Süt', 1.5, 'su bardağı', 'S'], ['Şeker', 1.5, 'su bardağı', 'B']],
  },
  {
    name: 'Ayva tatlısı', course: 'tatli', protein: 'yok', tags: ['kış', 'fırın', 'misafirlik'], prep: 15, cook: 60,
    ingredients: [['Ayva', 2, 'adet', 'M'], ['Şeker', 1, 'su bardağı', 'B'], ['Karanfil', 6, 'adet', 'B'], ['Kaymak', 100, 'g', 'S'], ['Ceviz', 2, 'yemek kaşığı', 'B']],
  },

  // --- Kahvaltılıklar ---------------------------------------------------------
  {
    name: 'Menemen', course: 'kahvaltilik', protein: 'yumurta', tags: ['pratik', 'yaz'], prep: 10, cook: 15,
    ingredients: [['Yumurta', 4, 'adet', 'S'], ['Domates', 3, 'adet', 'M'], ['Sivri biber', 3, 'adet', 'M'], ['Tereyağı', 1, 'yemek kaşığı', 'S'], ['Pul biber', 1, 'çay kaşığı', 'B']],
  },
  {
    name: 'Sucuklu yumurta', course: 'kahvaltilik', protein: 'yumurta', tags: ['pratik'], prep: 5, cook: 10,
    ingredients: [['Yumurta', 4, 'adet', 'S'], ['Sucuk', 0.5, 'adet', 'S'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Pişi', course: 'kahvaltilik', protein: 'hamur_isi', tags: ['misafirlik'], prep: 75, cook: 20, prepAhead: ['Hamuru mayalanmaya bırak', 1],
    ingredients: [['Un', 3, 'su bardağı', 'B'], ['Kuru maya', 1, 'paket', 'B'], ['Süt', 1, 'su bardağı', 'S'], ['Şeker', 1, 'tatlı kaşığı', 'B'], ['Sıvı yağ', 2, 'su bardağı', 'B']],
  },
  {
    name: 'Gözleme', course: 'kahvaltilik', protein: 'hamur_isi', tags: ['misafirlik'], prep: 20, cook: 20,
    ingredients: [['Yufka', 3, 'adet', 'F'], ['Beyaz peynir', 200, 'g', 'S'], ['Ispanak', 250, 'g', 'M'], ['Tereyağı', 2, 'yemek kaşığı', 'S']],
  },
  {
    name: 'Çılbır', course: 'kahvaltilik', protein: 'yumurta', tags: ['pratik'], prep: 5, cook: 10,
    ingredients: [['Yumurta', 4, 'adet', 'S'], ['Yoğurt', 1.5, 'su bardağı', 'S'], ['Sarımsak', 1, 'diş', 'M'], ['Tereyağı', 2, 'yemek kaşığı', 'S'], ['Pul biber', 1, 'tatlı kaşığı', 'B']],
  },
  {
    name: 'Peynirli omlet', course: 'kahvaltilik', protein: 'yumurta', tags: ['pratik'], prep: 5, cook: 10,
    ingredients: [['Yumurta', 5, 'adet', 'S'], ['Beyaz peynir', 100, 'g', 'S'], ['Süt', 3, 'yemek kaşığı', 'S'], ['Tereyağı', 1, 'yemek kaşığı', 'S'], ['Maydanoz', 0.25, 'demet', 'M']],
  },
  {
    name: 'Haşlanmış yumurta', course: 'kahvaltilik', protein: 'yumurta', tags: ['pratik', 'hafif'], prep: 2, cook: 10,
    ingredients: [['Yumurta', 4, 'adet', 'S']],
  },
  {
    name: 'Kaşarlı tost', course: 'kahvaltilik', protein: 'hamur_isi', tags: ['pratik'], prep: 5, cook: 10,
    ingredients: [['Tost ekmeği', 8, 'dilim', 'F'], ['Kaşar peyniri', 200, 'g', 'S'], ['Tereyağı', 1, 'yemek kaşığı', 'S']],
  },
]

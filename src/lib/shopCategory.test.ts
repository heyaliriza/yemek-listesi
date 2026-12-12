import { describe, expect, it } from 'vitest'
import { guessShopCategory } from './shopCategory'

describe('guessShopCategory', () => {
  it('yaygın malzemeler', () => {
    expect(guessShopCategory('Domates')).toBe('manav')
    expect(guessShopCategory('Dana kıyma')).toBe('kasap_tavuk_balik')
    expect(guessShopCategory('Süzme yoğurt')).toBe('sut_sarkuteri')
    expect(guessShopCategory('Baldo pirinç')).toBe('kuru_gida_bakliyat')
    expect(guessShopCategory('Ekmek')).toBe('firin')
    expect(guessShopCategory('Dondurulmuş bezelye')).toBe('dondurulmus')
  })

  it('en uzun eşleşme kazanır', () => {
    expect(guessShopCategory('Kuru fasulye')).toBe('kuru_gida_bakliyat')
    expect(guessShopCategory('Taze fasulye')).toBe('manav')
    expect(guessShopCategory('Zeytinyağı')).toBe('kuru_gida_bakliyat')
    expect(guessShopCategory('Siyah zeytin')).toBe('sut_sarkuteri')
    expect(guessShopCategory('Biber salçası')).toBe('kuru_gida_bakliyat')
    expect(guessShopCategory('Pul biber')).toBe('kuru_gida_bakliyat')
  })

  it('kısa kelimeler başka kelimelerin içinde eşleşmez', () => {
    expect(guessShopCategory('Sütlaç pirinci')).toBe('kuru_gida_bakliyat')
    expect(guessShopCategory('Tuvalet kâğıdı')).toBe('diger')
  })
})

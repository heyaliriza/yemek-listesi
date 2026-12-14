import { describe, expect, it } from 'vitest'
import { formatQuantity, scaleQuantity } from './servings'

describe('scaleQuantity', () => {
  it('kişi sayısına oranlar', () => {
    expect(scaleQuantity(4, 4, 2)).toBe(2)
    expect(scaleQuantity(1.5, 4, 2)).toBe(0.75)
    expect(scaleQuantity(300, 4, 6)).toBe(450)
  })
})

describe('formatQuantity', () => {
  it('adet ve bardak gibi ölçüleri kesirle yazar', () => {
    expect(formatQuantity(2, 'adet')).toBe('2 adet')
    expect(formatQuantity(0.5, 'adet')).toBe('½ adet')
    expect(formatQuantity(0.75, 'su bardağı')).toBe('¾ su bardağı')
    expect(formatQuantity(1.5, 'yemek kaşığı')).toBe('1½ yemek kaşığı')
    expect(formatQuantity(1 / 3, 'demet')).toBe('⅓ demet')
    expect(formatQuantity(2.95, 'diş')).toBe('3 diş')
  })

  it('çok küçük miktar sıfıra inmez', () => {
    expect(formatQuantity(0.1, 'çay kaşığı')).toBe('¼ çay kaşığı')
  })

  it('gram ve mililitreyi yuvarlar', () => {
    expect(formatQuantity(150, 'g')).toBe('150 g')
    expect(formatQuantity(62.5, 'g')).toBe('65 g')
    expect(formatQuantity(12.5, 'g')).toBe('13 g')
  })

  it('1 kg altını grama, 1 litre altını mililitreye çevirir', () => {
    expect(formatQuantity(0.5, 'kg')).toBe('500 g')
    expect(formatQuantity(0.25, 'litre')).toBe('250 ml (0,25 litre)')
  })

  it('sıvıları mililitre, litresini parantez içinde yazar', () => {
    expect(formatQuantity(1, 'litre')).toBe('1000 ml (1 litre)')
    expect(formatQuantity(1500, 'ml')).toBe('1500 ml (1,5 litre)')
    expect(formatQuantity(400, 'ml')).toBe('400 ml (0,4 litre)')
    expect(formatQuantity(30, 'ml')).toBe('30 ml')
    expect(formatQuantity(1.5, 'kg')).toBe('1½ kg')
  })

  it('miktarsız malzemede yalnızca birimi gösterir', () => {
    expect(formatQuantity(null, 'tutam')).toBe('tutam')
    expect(formatQuantity(null, null)).toBe('')
  })
})

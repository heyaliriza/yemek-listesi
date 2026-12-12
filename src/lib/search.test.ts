import { describe, expect, it } from 'vitest'
import { compareTr, matchScore, normalizeSearch, searchByName } from './search'

describe('normalizeSearch', () => {
  it('Türkçe karakterleri sadeleştirir', () => {
    expect(normalizeSearch('Karnıyarık')).toBe('karniyarik')
    expect(normalizeSearch('Çoban salata')).toBe('coban salata')
    expect(normalizeSearch('Şekerpare')).toBe('sekerpare')
    expect(normalizeSearch('Güveç')).toBe('guvec')
    expect(normalizeSearch('Börek')).toBe('borek')
    expect(normalizeSearch('Ağzı açık')).toBe('agzi acik')
  })

  it('İ/i ve I/ı dönüşümünü tr-TR kurallarıyla yapar', () => {
    expect(normalizeSearch('İzmir köfte')).toBe('izmir kofte')
    expect(normalizeSearch('IZMIR')).toBe('izmir')
    expect(normalizeSearch('ISPANAK')).toBe('ispanak')
    expect(normalizeSearch('ıspanak')).toBe('ispanak')
  })

  it('şapkalı harfleri ve noktalamayı temizler', () => {
    expect(normalizeSearch('Hünkâr beğendi')).toBe('hunkar begendi')
    expect(normalizeSearch('Fırında tavuk-patates')).toBe('firinda tavuk patates')
    expect(normalizeSearch('  çok   boşluk  ')).toBe('cok bosluk')
  })
})

describe('arama', () => {
  const dishes = [
    { name: 'Karnıyarık' },
    { name: 'İzmir köfte' },
    { name: 'Izgara köfte' },
    { name: 'Ispanaklı börek' },
    { name: 'Kıymalı ıspanak' },
    { name: 'Hünkâr beğendi' },
    { name: 'Mercimek çorbası' },
  ]

  it('"karniyarik" yazınca "Karnıyarık" bulunur', () => {
    expect(searchByName(dishes, 'karniyarik').map((d) => d.name)).toEqual(['Karnıyarık'])
  })

  it('büyük harfle aranan İ/I doğru eşleşir', () => {
    expect(searchByName(dishes, 'IZMIR').map((d) => d.name)).toEqual(['İzmir köfte'])
    expect(searchByName(dishes, 'hunkar').map((d) => d.name)).toEqual(['Hünkâr beğendi'])
  })

  it('baştan eşleşen önce gelir', () => {
    expect(searchByName(dishes, 'ispanak').map((d) => d.name)).toEqual(['Ispanaklı börek', 'Kıymalı ıspanak'])
  })

  it('birden çok kelimenin hepsi geçmeli', () => {
    expect(searchByName(dishes, 'kofte izmir').map((d) => d.name)).toEqual(['İzmir köfte'])
    expect(matchScore('kofte balik', 'İzmir köfte')).toBeNull()
  })

  it('boş sorgu her şeyi eşler', () => {
    expect(matchScore('', 'Karnıyarık')).toBe(0)
  })

  it('tr sıralaması', () => {
    const names = ['Çorba', 'Cacık', 'Ispanak', 'İçli köfte', 'Şekerpare', 'Sütlaç']
    expect([...names].sort(compareTr)).toEqual(['Cacık', 'Çorba', 'Ispanak', 'İçli köfte', 'Sütlaç', 'Şekerpare'])
  })
})

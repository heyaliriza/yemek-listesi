import { describe, expect, it } from 'vitest'
import { findTimers, formatCountdown, parseRecipe } from './recipe'
import { SEED_RECIPES } from '../../scripts/seed/recipes'

describe('parseRecipe', () => {
  it('numaralı adımları ve püf noktasını ayırır', () => {
    const r = parseRecipe('1. Soğanı doğrayın.\n2. Kavurun.\n\n### Püf noktası\nTuzu sonda ekleyin.')
    expect(r).toEqual({ steps: ['Soğanı doğrayın.', 'Kavurun.'], tips: ['Tuzu sonda ekleyin.'] })
  })

  it('numarasız tarifte her satır bir adımdır', () => {
    expect(parseRecipe('- Yumurtayı kır\n- Pişir').steps).toEqual(['Yumurtayı kır', 'Pişir'])
    expect(parseRecipe(null).steps).toEqual([])
  })

  it('başlangıç tariflerinin hepsi adımlara ayrılır', () => {
    for (const [name, text] of Object.entries(SEED_RECIPES)) {
      expect(parseRecipe(text).steps.length, name).toBeGreaterThanOrEqual(4)
    }
  })
})

describe('findTimers', () => {
  it('dakika, aralık ve saati bulur', () => {
    expect(findTimers('Kısık ateşte 25-30 dakika pişirin.')).toEqual([{ label: '25-30 dakika', minutes: 25 }])
    expect(findTimers('1,5 saat haşlayın, sonra 10 dk dinlendirin')).toEqual([
      { label: '1,5 saat', minutes: 90 },
      { label: '10 dk', minutes: 10 },
    ])
    expect(findTimers('180 °C fırında pişirin')).toEqual([])
  })
})

describe('formatCountdown', () => {
  it('kalan süreyi yazar', () => {
    expect(formatCountdown(90)).toBe('1:30')
    expect(formatCountdown(7500)).toBe('2:05:00')
    expect(formatCountdown(-3)).toBe('0:00')
  })
})

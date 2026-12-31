import { describe, expect, it } from 'vitest'
import { computePeaks } from '../src/services/waveform'
import { planRoute, splitSentences } from '../src/worker/translationRoute'

describe('cesta překladu', () => {
  it('z češtiny do angličtiny přímo, do němčiny přes angličtinu', () => {
    expect(planRoute('czech', 'english')).toEqual(['Xenova/opus-mt-cs-en'])
    expect(planRoute('czech', 'german')).toEqual(['Xenova/opus-mt-cs-en', 'Xenova/opus-mt-en-de'])
  })

  it('z angličtiny jedním krokem, z neznámého jazyka obecným modelem', () => {
    expect(planRoute('english', 'czech')).toEqual(['Xenova/opus-mt-en-cs'])
    expect(planRoute(null, 'english')).toEqual(['Xenova/opus-mt-mul-en'])
  })
})

it('text se dělí na věty', () => {
  expect(splitSentences('Ahoj! Přijedeš? Čekám tě v 17.30. Díky')).toEqual(['Ahoj!', 'Přijedeš?', 'Čekám tě v 17.30.', 'Díky'])
  expect(splitSentences('  ')).toEqual([])
})

it('průběh hlasitosti je 0–1 a ticho je nula', () => {
  expect(computePeaks(Float32Array.of(0, 0, 0.5, -0.5, 0.25, 0.25), 3)).toEqual([0, 1, 0.5])
  expect(computePeaks(new Float32Array(4), 2)).toEqual([0, 0])
})

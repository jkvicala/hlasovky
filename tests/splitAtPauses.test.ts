import { describe, expect, it } from 'vitest'
import { splitAtPauses } from '../src/worker/splitAtPauses'

const RATE = 16_000
/** Hluk po celou dobu, ticho jen v zadaných vteřinách. */
const recording = (seconds: number, ...pauses: [number, number][]) => {
  const samples = new Float32Array(seconds * RATE).map((_, i) => (i % 2 ? 0.5 : -0.5))
  for (const [from, to] of pauses) samples.fill(0, from * RATE, to * RATE)
  return samples
}

describe('dělení dlouhé nahrávky', () => {
  it('krátkou nechá vcelku', () => {
    expect(splitAtPauses(recording(20)).length).toBe(1)
  })

  it('řeže v pauze', () => {
    const [first] = splitAtPauses(recording(50, [21, 22]))
    expect(first.length / RATE).toBeGreaterThan(21)
    expect(first.length / RATE).toBeLessThan(22)
  })

  it('nic neztratí a žádný kus nepřesáhne 30 vteřin, ani když pauza chybí', () => {
    const samples = recording(100, [20, 21])
    const parts = splitAtPauses(samples)
    expect(parts.reduce((sum, part) => sum + part.length, 0)).toBe(samples.length)
    expect(Math.max(...parts.map((part) => part.length / RATE))).toBeLessThan(30)
  })
})

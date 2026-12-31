import type { Samples } from '../domain/transcription'

/** Hlasitost nahrávky rozdělená na daný počet sloupců, nejhlasitější má 1. */
export function computePeaks(samples: Samples, bars: number): number[] {
  const size = samples.length / bars
  const levels = Array.from({ length: bars }, (_, bar) => {
    const from = Math.floor(bar * size)
    const to = Math.floor((bar + 1) * size)
    let sum = 0
    for (let i = from; i < to; i++) sum += samples[i] * samples[i]
    return Math.sqrt(sum / Math.max(1, to - from))
  })
  const loudest = Math.max(...levels)
  return levels.map((level) => (loudest > 0 ? Math.round((level / loudest) * 100) / 100 : 0))
}

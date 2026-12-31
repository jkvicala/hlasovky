import type { Samples } from '../domain/transcription'

const SAMPLE_RATE = 16_000
/** Whisper najednou slyší nejvýš 30 vteřin, delší kus by uřízl. */
const MAX_SECONDS = 29
/** Dřív se neřeže: krátké kusy by přišly o souvislost a přepis by trval déle. */
const MIN_SECONDS = 15
const WINDOW = SAMPLE_RATE * 0.3
const STEP = SAMPLE_RATE * 0.05

/** Rozdělí dlouhou nahrávku v nejtišších místech, aby řez nepadl doprostřed slova. */
export function splitAtPauses(samples: Samples): Samples[] {
  const parts: Samples[] = []
  let start = 0
  while (samples.length - start > MAX_SECONDS * SAMPLE_RATE) {
    const cut = findQuietest(samples, start + MIN_SECONDS * SAMPLE_RATE, start + MAX_SECONDS * SAMPLE_RATE)
    parts.push(samples.subarray(start, cut))
    start = cut
  }
  parts.push(samples.subarray(start))
  return parts
}

/** Střed nejtiššího okna mezi from a to. */
function findQuietest(samples: Samples, from: number, to: number): number {
  let best = to
  let bestEnergy = Infinity
  for (let at = from; at + WINDOW <= to; at += STEP) {
    let energy = 0
    for (let i = at; i < at + WINDOW; i++) energy += samples[i] * samples[i]
    if (energy < bestEnergy) {
      bestEnergy = energy
      best = at + WINDOW / 2
    }
  }
  return best
}

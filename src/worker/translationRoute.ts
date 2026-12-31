import type { TargetLanguage } from '../domain/translation'

const TO_ENGLISH: Record<string, string> = {
  czech: 'Xenova/opus-mt-cs-en',
  german: 'Xenova/opus-mt-de-en',
  polish: 'Xenova/opus-mt-pl-en',
  ukrainian: 'Xenova/opus-mt-uk-en',
}
const ANY_TO_ENGLISH = 'Xenova/opus-mt-mul-en'

const FROM_ENGLISH: Record<Exclude<TargetLanguage, 'english'>, string> = {
  czech: 'Xenova/opus-mt-en-cs',
  german: 'Xenova/opus-mt-en-de',
}

/** Modely, kterými text postupně projde. Mezi dvěma cizími jazyky se jde přes angličtinu. */
export function planRoute(source: string | null, target: TargetLanguage): string[] {
  const route: string[] = []
  if (source !== 'english') route.push(TO_ENGLISH[source ?? ''] ?? ANY_TO_ENGLISH)
  if (target !== 'english') route.push(FROM_ENGLISH[target])
  return route
}

/** Překladové modely znají vždy jen jednu větu, delší text by zkrátily. */
export function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?…])\s+(?=\S)/u).filter((sentence) => sentence.trim() !== '')
}

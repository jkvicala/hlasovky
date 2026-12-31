import type { Recording } from '../domain/recording'

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Hledá v přepisu, překladech i názvu souboru, bez ohledu na háčky, čárky a velikost písmen. */
export function matchesSearch(recording: Recording, query: string): boolean {
  const haystack = [recording.name, recording.text, ...Object.values(recording.translations)].join('\n')
  return normalize(haystack).includes(normalize(query.trim()))
}

import { useCallback, useState } from 'react'
import { DEFAULT_OPTIONS, LANGUAGES, MODELS, TASKS } from '../config/options'
import type { TranscriptionOptions } from '../domain/transcription'

const STORAGE_KEY = 'hlasovky-options'

/** Nastavení přepisu, které si telefon pamatuje do příště. */
export function useOptions() {
  const [options, setOptions] = useState<TranscriptionOptions>(() => parseOptions(localStorage.getItem(STORAGE_KEY)))

  const update = useCallback((change: Partial<TranscriptionOptions>) => {
    setOptions((current) => {
      const next = { ...current, ...change }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  return { options, update }
}

/** Neznámé hodnoty (třeba model, který už v nabídce není) nahradí výchozími. */
export function parseOptions(stored: string | null): TranscriptionOptions {
  let saved: Partial<TranscriptionOptions> = {}
  try {
    saved = JSON.parse(stored ?? '{}') ?? {}
  } catch {
    // Poškozené nastavení se zahodí.
  }
  const pick = <T,>(options: { value: T }[], value: T | undefined, fallback: T): T =>
    options.some((o) => o.value === value) ? (value as T) : fallback
  return {
    modelId: pick(MODELS, saved.modelId, DEFAULT_OPTIONS.modelId),
    language: pick(LANGUAGES, saved.language, DEFAULT_OPTIONS.language),
    task: pick(TASKS, saved.task, DEFAULT_OPTIONS.task),
  }
}

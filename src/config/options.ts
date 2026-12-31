import type { Task, TranscriptionOptions } from '../domain/transcription'

export interface Option<T> {
  value: T
  label: string
}

export const MODELS: Option<string>[] = [
  { value: 'onnx-community/whisper-small', label: 'Přesnější (stáhne 250 MB)' },
  { value: 'onnx-community/whisper-base', label: 'Rychlejší (stáhne 80 MB)' },
]

export const LANGUAGES: Option<string | null>[] = [
  { value: 'czech', label: 'Čeština' },
  { value: 'slovak', label: 'Slovenština' },
  { value: 'english', label: 'Angličtina' },
  { value: 'german', label: 'Němčina' },
  { value: 'polish', label: 'Polština' },
  { value: 'ukrainian', label: 'Ukrajinština' },
  { value: null, label: 'Poznat automaticky' },
]

export const TASKS: Option<Task>[] = [
  { value: 'transcribe', label: 'Přepsat na text' },
  { value: 'translate', label: 'Přeložit do angličtiny' },
]

export const DEFAULT_OPTIONS: TranscriptionOptions = {
  modelId: MODELS[0].value,
  language: 'czech',
  task: 'transcribe',
}

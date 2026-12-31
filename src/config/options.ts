import type { TranscriptionOptions } from '../domain/transcription'
import type { TargetLanguage } from '../domain/translation'

export interface Option<T> {
  value: T
  label: string
}

export const MODELS: Option<string>[] = [
  { value: 'onnx-community/whisper-large-v3-turbo', label: 'Přesný (stáhne asi 600 MB)' },
  { value: 'onnx-community/whisper-small', label: 'Úsporný, víc chyb (250 MB)' },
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

export const TARGET_LANGUAGES: Option<TargetLanguage>[] = [
  { value: 'czech', label: 'Česky' },
  { value: 'english', label: 'Anglicky' },
  { value: 'german', label: 'Německy' },
]

export const DEFAULT_OPTIONS: TranscriptionOptions = { modelId: MODELS[0].value, language: 'czech' }

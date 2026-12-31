import type { TargetLanguage } from './translation'

export type RecordingStatus = 'waiting' | 'working' | 'done' | 'error'

/** Hlasovka tak, jak zůstává uložená v telefonu (zvuk leží zvlášť). */
export interface StoredRecording {
  id: string
  name: string
  addedAt: number
  language: string | null
  /** Délka ve vteřinách, 0 = zatím neznámá. */
  duration: number
  /** Hlasitost po úsecích 0–1, kreslí se z ní průběh v přehrávači. */
  peaks: number[]
  status: RecordingStatus
  text: string
  translations: Partial<Record<TargetLanguage, string>>
}

export interface Recording extends StoredRecording {
  /** Co se právě děje nebo co se nepovedlo. */
  note: string
  percent: number | null
}

export interface RecordingStore {
  list(): Promise<StoredRecording[]>
  save(recording: StoredRecording): Promise<void>
  saveAudio(id: string, audio: Blob): Promise<void>
  loadAudio(id: string): Promise<Blob | null>
  remove(id: string): Promise<void>
}

import type { Samples, TranscriptionOptions, TranscriptionProgress } from '../domain/transcription'

export interface WorkerRequest {
  id: number
  samples: Samples
  options: TranscriptionOptions
}

export type WorkerResponse =
  | { id: number; type: 'progress'; progress: TranscriptionProgress }
  | { id: number; type: 'done'; text: string }
  | { id: number; type: 'error'; message: string }

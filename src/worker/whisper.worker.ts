import type { TranscriptionProgress } from '../domain/transcription'
import type { TranscriptionPayload } from '../services/workerServices'
import { serve } from './protocol'
import { WhisperEngine } from './WhisperEngine'

const engine = new WhisperEngine()
serve<TranscriptionPayload, TranscriptionProgress>(({ samples, options }, onProgress) =>
  engine.transcribe(samples, options, onProgress),
)

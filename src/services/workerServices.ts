import type { Samples, Transcriber, TranscriptionOptions, TranscriptionProgress } from '../domain/transcription'
import type { TranslationProgress, TranslationRequest, Translator } from '../domain/translation'
import { WorkerClient } from './WorkerClient'

export interface TranscriptionPayload {
  samples: Samples
  options: TranscriptionOptions
}

export class WorkerTranscriber implements Transcriber {
  constructor(private readonly client: WorkerClient<TranscriptionPayload, TranscriptionProgress>) {}

  transcribe(samples: Samples, options: TranscriptionOptions, onProgress: (p: TranscriptionProgress) => void) {
    return this.client.run({ samples, options }, onProgress, [samples.buffer])
  }
}

export class WorkerTranslator implements Translator {
  constructor(private readonly client: WorkerClient<TranslationRequest, TranslationProgress>) {}

  translate(request: TranslationRequest, onProgress: (p: TranslationProgress) => void) {
    return this.client.run(request, onProgress)
  }
}

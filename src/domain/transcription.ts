export interface TranscriptionOptions {
  modelId: string
  /** Jazyk nahrávky anglickým názvem (jak ho čeká Whisper), null = poznat automaticky. */
  language: string | null
}

export type TranscriptionProgress =
  | { phase: 'loading-model'; percent: number }
  | { phase: 'transcribing'; partialText: string }

/** Zvuk připravený pro Whisper: mono, 16 kHz. */
export type Samples = Float32Array

export interface Transcriber {
  transcribe(
    samples: Samples,
    options: TranscriptionOptions,
    onProgress: (progress: TranscriptionProgress) => void,
  ): Promise<string>
}

export interface AudioDecoder {
  decode(file: Blob): Promise<Samples>
}

/** Hlasovky, které do appky přišly přes Sdílet z jiné aplikace. */
export interface SharedInbox {
  takeAll(): Promise<File[]>
}

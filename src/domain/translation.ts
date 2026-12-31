export type TargetLanguage = 'czech' | 'english' | 'german'

export interface TranslationRequest {
  text: string
  /** Jazyk přepisu, null = neznámý. */
  source: string | null
  target: TargetLanguage
}

export type TranslationProgress = { phase: 'loading-model' | 'translating'; percent: number }

export interface Translator {
  translate(request: TranslationRequest, onProgress: (progress: TranslationProgress) => void): Promise<string>
}

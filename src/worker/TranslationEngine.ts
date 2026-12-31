import { pipeline, type TranslationPipeline } from '@huggingface/transformers'
import type { TranslationProgress, TranslationRequest, Translator } from '../domain/translation'
import { useLocalBackend } from './backend'
import { planRoute, splitSentences } from './translationRoute'

type ProgressListener = (progress: TranslationProgress) => void

/** Překlad textu malými modely OPUS-MT. Velký Whisper překládat neumí. */
export class TranslationEngine implements Translator {
  async translate({ text, source, target }: TranslationRequest, onProgress: ProgressListener): Promise<string> {
    let sentences = splitSentences(text)
    for (const modelId of planRoute(source, target)) {
      sentences = await this.translateAll(sentences, modelId, onProgress)
    }
    return sentences.join(' ')
  }

  /** Model se po použití hned uvolní, v telefonu je paměť potřeba pro Whisper. */
  private async translateAll(sentences: string[], modelId: string, onProgress: ProgressListener): Promise<string[]> {
    const pipe = await this.load(modelId, onProgress)
    try {
      const translated: string[] = []
      for (const sentence of sentences) {
        onProgress({ phase: 'translating', percent: Math.round((translated.length / sentences.length) * 100) })
        const [result] = (await pipe(sentence)) as { translation_text: string }[]
        translated.push(result.translation_text.trim())
      }
      return translated
    } finally {
      await pipe.dispose()
    }
  }

  private load(modelId: string, onProgress: ProgressListener): Promise<TranslationPipeline> {
    onProgress({ phase: 'loading-model', percent: 0 })
    useLocalBackend(false)
    return pipeline('translation', modelId, {
      device: 'wasm',
      dtype: 'q8',
      progress_callback: (info) => {
        if (info.status === 'progress_total') {
          onProgress({ phase: 'loading-model', percent: Math.round(info.progress) })
        }
      },
    })
  }
}

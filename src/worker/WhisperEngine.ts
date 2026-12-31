import {
  env,
  pipeline,
  WhisperTextStreamer,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import wasmModuleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url'
import type { ProgressListener, Samples, Transcriber, TranscriptionOptions } from '../domain/transcription'

// Výpočetní jádro se bere z appky, ne z cizího serveru. Stahuje se jen model.
const toAbsolute = (url: string) => new URL(url, self.location.href).href
env.backends.onnx.wasm!.wasmPaths = { wasm: toAbsolute(wasmUrl), mjs: toAbsolute(wasmModuleUrl) }

// Whisper čte zvuk po 30 vteřinách; překryv drží slova na hranici dvou úseků.
const CHUNK_SECONDS = 30
const OVERLAP_SECONDS = 5

/** Samotný Whisper. Drží v paměti jeden model a vymění ho, až když si uživatel vybere jiný. */
export class WhisperEngine implements Transcriber {
  private loaded: { modelId: string; pipe: AutomaticSpeechRecognitionPipeline } | null = null

  async transcribe(samples: Samples, options: TranscriptionOptions, onProgress: ProgressListener): Promise<string> {
    const pipe = await this.load(options.modelId, onProgress)
    let partialText = ''
    onProgress({ phase: 'transcribing', partialText })

    const streamer = new WhisperTextStreamer(pipe.tokenizer as never, {
      skip_prompt: true,
      callback_function: (text: string) => {
        partialText += text
        onProgress({ phase: 'transcribing', partialText })
      },
    })
    const output = await pipe(samples, {
      chunk_length_s: CHUNK_SECONDS,
      stride_length_s: OVERLAP_SECONDS,
      language: options.language ?? undefined,
      task: options.task,
      streamer,
    })
    return output.text.trim()
  }

  private async load(modelId: string, onProgress: ProgressListener) {
    if (this.loaded?.modelId === modelId) return this.loaded.pipe
    await this.loaded?.pipe.dispose()
    this.loaded = null
    onProgress({ phase: 'loading-model', percent: 0 })
    const pipe = await pipeline('automatic-speech-recognition', modelId, {
      device: 'wasm',
      dtype: 'q8',
      progress_callback: (info) => {
        if (info.status === 'progress_total') {
          onProgress({ phase: 'loading-model', percent: Math.round(info.progress) })
        }
      },
    })
    this.loaded = { modelId, pipe }
    return pipe
  }
}

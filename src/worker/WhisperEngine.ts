import {
  env,
  pipeline,
  WhisperTextStreamer,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'
import gpuWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import gpuWasmModuleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import wasmModuleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url'
import type { ProgressListener, Samples, Transcriber, TranscriptionOptions } from '../domain/transcription'
import { chooseRuntime, isGpuUsable } from './modelRuntime'
import { splitAtPauses } from './splitAtPauses'

// Výpočetní jádro se bere z appky, ne z cizího serveru. Stahuje se jen model.
const toAbsolute = (url: string) => new URL(url, self.location.href).href
function useLocalBackend(gpuUsable: boolean): void {
  env.backends.onnx.wasm!.wasmPaths = gpuUsable
    ? { wasm: toAbsolute(gpuWasmUrl), mjs: toAbsolute(gpuWasmModuleUrl) }
    : { wasm: toAbsolute(wasmUrl), mjs: toAbsolute(wasmModuleUrl) }
}

/** Samotný Whisper. Drží v paměti jeden model a vymění ho, až když si uživatel vybere jiný. */
export class WhisperEngine implements Transcriber {
  private loaded: { modelId: string; pipe: AutomaticSpeechRecognitionPipeline } | null = null

  async transcribe(samples: Samples, options: TranscriptionOptions, onProgress: ProgressListener): Promise<string> {
    const pipe = await this.load(options.modelId, onProgress)
    const finished: string[] = []
    onProgress({ phase: 'transcribing', partialText: '' })

    for (const part of splitAtPauses(samples)) {
      let current = ''
      const streamer = new WhisperTextStreamer(pipe.tokenizer as never, {
        skip_prompt: true,
        callback_function: (text: string) => {
          current += text
          onProgress({ phase: 'transcribing', partialText: [...finished, current.trim()].join(' ') })
        },
      })
      const output = await pipe(part, { language: options.language ?? undefined, task: options.task, streamer })
      finished.push(output.text.trim())
    }
    return finished.filter(Boolean).join(' ')
  }

  private async load(modelId: string, onProgress: ProgressListener) {
    if (this.loaded?.modelId === modelId) return this.loaded.pipe
    await this.loaded?.pipe.dispose()
    this.loaded = null
    onProgress({ phase: 'loading-model', percent: 0 })
    const gpuUsable = await isGpuUsable()
    useLocalBackend(gpuUsable)
    const pipe = await pipeline('automatic-speech-recognition', modelId, {
      ...chooseRuntime(modelId, gpuUsable),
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

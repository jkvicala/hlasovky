import { env } from '@huggingface/transformers'
import gpuWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import gpuWasmModuleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import wasmModuleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url'

const toAbsolute = (url: string) => new URL(url, self.location.href).href

/** Výpočetní jádro se bere z appky, ne z cizího serveru. Stahují se jen modely. */
export function useLocalBackend(gpuUsable: boolean): void {
  env.backends.onnx.wasm!.wasmPaths = gpuUsable
    ? { wasm: toAbsolute(gpuWasmUrl), mjs: toAbsolute(gpuWasmModuleUrl) }
    : { wasm: toAbsolute(wasmUrl), mjs: toAbsolute(wasmModuleUrl) }
}

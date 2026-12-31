/** Jak model spustit: na grafickém čipu (webgpu), nebo na procesoru (wasm), a v jaké přesnosti. */
export interface ModelRuntime {
  device: 'webgpu' | 'wasm'
  dtype: 'q4f16' | 'q4' | 'q8'
}

const LARGE_MODEL = 'onnx-community/whisper-large-v3-turbo'

/** Velký model je na procesoru telefonu pomalý, proto jde na grafický čip všude, kde to jde. */
export function chooseRuntime(modelId: string, gpuUsable: boolean): ModelRuntime {
  if (modelId !== LARGE_MODEL) return { device: 'wasm', dtype: 'q8' }
  return gpuUsable ? { device: 'webgpu', dtype: 'q4f16' } : { device: 'wasm', dtype: 'q4' }
}

interface GpuNavigator {
  gpu?: { requestAdapter(): Promise<{ features: ReadonlySet<string> } | null> }
}

/** Model v přesnosti q4f16 potřebuje grafický čip, který umí počítat v 16 bitech. */
export async function isGpuUsable(nav: GpuNavigator = navigator as GpuNavigator): Promise<boolean> {
  try {
    const adapter = await nav.gpu?.requestAdapter()
    return adapter?.features.has('shader-f16') ?? false
  } catch {
    return false
  }
}

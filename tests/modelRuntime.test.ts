import { describe, expect, it } from 'vitest'
import { chooseRuntime, isGpuUsable } from '../src/worker/modelRuntime'

const LARGE = 'onnx-community/whisper-large-v3-turbo'
const withFeatures = (...features: string[]) => ({ gpu: { requestAdapter: async () => ({ features: new Set(features) }) } })

describe('volba spuštění modelu', () => {
  it('velký model jde na grafický čip, bez něj na procesor', () => {
    expect(chooseRuntime(LARGE, true)).toEqual({ device: 'webgpu', dtype: 'q4f16' })
    expect(chooseRuntime(LARGE, false)).toEqual({ device: 'wasm', dtype: 'q4' })
  })

  it('úsporný model běží vždy na procesoru', () => {
    expect(chooseRuntime('onnx-community/whisper-small', true)).toEqual({ device: 'wasm', dtype: 'q8' })
  })
})

describe('grafický čip', () => {
  it('je použitelný jen s 16bitovým počítáním', async () => {
    expect(await isGpuUsable(withFeatures('shader-f16'))).toBe(true)
    expect(await isGpuUsable(withFeatures())).toBe(false)
  })

  it('chybějící nebo padající WebGPU znamená procesor', async () => {
    expect(await isGpuUsable({})).toBe(false)
    expect(await isGpuUsable({ gpu: { requestAdapter: () => Promise.reject(new Error('x')) } })).toBe(false)
  })
})

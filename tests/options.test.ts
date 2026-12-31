import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '../src/config/options'
import { parseOptions } from '../src/hooks/useOptions'
import { mixToMono } from '../src/services/WebAudioDecoder'

describe('uložené nastavení', () => {
  it('bez uložených nebo s poškozenými daty vrátí výchozí', () => {
    expect(parseOptions(null)).toEqual(DEFAULT_OPTIONS)
    expect(parseOptions('{rozbité')).toEqual(DEFAULT_OPTIONS)
    expect(parseOptions('null')).toEqual(DEFAULT_OPTIONS)
  })

  it('zachová platné hodnoty a neznámý model nahradí výchozím', () => {
    const stored = JSON.stringify({ modelId: 'neznamy', language: null, task: 'translate' })
    expect(parseOptions(stored)).toEqual({ ...DEFAULT_OPTIONS, language: null, task: 'translate' })
  })
})

describe('převod na mono', () => {
  it('zprůměruje kanály', () => {
    expect([...mixToMono([Float32Array.of(1, 0), Float32Array.of(0, 0.5)])]).toEqual([0.5, 0.25])
  })
})

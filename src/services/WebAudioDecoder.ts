import type { AudioDecoder, Samples } from '../domain/transcription'

const WHISPER_SAMPLE_RATE = 16_000

/** Převod nahrávky na zvuk pro Whisper dekodérem, který má prohlížeč v sobě. */
export class WebAudioDecoder implements AudioDecoder {
  async decode(file: Blob): Promise<Samples> {
    // Kontext na 16 kHz: decodeAudioData zvuk rovnou převzorkuje.
    const context = new OfflineAudioContext(1, 1, WHISPER_SAMPLE_RATE)
    const data = await file.arrayBuffer()
    let buffer: AudioBuffer
    try {
      buffer = await context.decodeAudioData(data)
    } catch {
      throw new Error('Tenhle soubor prohlížeč neumí přehrát jako zvuk.')
    }
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))
    return mixToMono(channels)
  }
}

export function mixToMono(channels: Float32Array[]): Samples {
  if (channels.length === 1) return channels[0].slice()
  const mono = new Float32Array(channels[0].length)
  for (const channel of channels) {
    for (let i = 0; i < mono.length; i++) mono[i] += channel[i] / channels.length
  }
  return mono
}

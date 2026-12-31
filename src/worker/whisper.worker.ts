import type { WorkerRequest, WorkerResponse } from './protocol'
import { WhisperEngine } from './WhisperEngine'

const engine = new WhisperEngine()
const send = (message: WorkerResponse) => self.postMessage(message)

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, samples, options } = event.data
  try {
    const text = await engine.transcribe(samples, options, (progress) => send({ id, type: 'progress', progress }))
    send({ id, type: 'done', text })
  } catch (error) {
    send({ id, type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
}

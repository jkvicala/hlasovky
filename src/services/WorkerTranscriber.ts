import type { ProgressListener, Samples, Transcriber, TranscriptionOptions } from '../domain/transcription'
import type { WorkerRequest, WorkerResponse } from '../worker/protocol'

interface PendingJob {
  onProgress: ProgressListener
  resolve: (text: string) => void
  reject: (error: Error) => void
}

/** Pouští Whisper ve vlastním vlákně, aby při přepisu nezamrzla obrazovka. */
export class WorkerTranscriber implements Transcriber {
  private worker: Worker | null = null
  private nextId = 1
  private readonly jobs = new Map<number, PendingJob>()

  constructor(private readonly createWorker: () => Worker) {}

  transcribe(samples: Samples, options: TranscriptionOptions, onProgress: ProgressListener): Promise<string> {
    const id = this.nextId++
    const request: WorkerRequest = { id, samples, options }
    return new Promise((resolve, reject) => {
      this.jobs.set(id, { onProgress, resolve, reject })
      this.getWorker().postMessage(request, [samples.buffer])
    })
  }

  private getWorker(): Worker {
    if (!this.worker) {
      this.worker = this.createWorker()
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.handle(event.data)
      this.worker.onerror = (event) => this.failAll(event.message)
    }
    return this.worker
  }

  private handle(message: WorkerResponse): void {
    const job = this.jobs.get(message.id)
    if (!job) return
    if (message.type === 'progress') {
      job.onProgress(message.progress)
      return
    }
    this.jobs.delete(message.id)
    if (message.type === 'done') job.resolve(message.text)
    else job.reject(new Error(message.message))
  }

  /** Worker spadl celý (typicky došla paměť): další přepis dostane nový. */
  private failAll(reason: string): void {
    this.worker?.terminate()
    this.worker = null
    for (const job of this.jobs.values()) job.reject(new Error(reason || 'Whisper se nepodařilo spustit.'))
    this.jobs.clear()
  }
}

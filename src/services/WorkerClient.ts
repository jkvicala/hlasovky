import type { WorkerRequest, WorkerResponse } from '../worker/protocol'

interface PendingJob<Progress> {
  onProgress: (progress: Progress) => void
  resolve: (text: string) => void
  reject: (error: Error) => void
}

/** Posílá práci do vlastního vlákna, aby při ní nezamrzla obrazovka. */
export class WorkerClient<Payload, Progress> {
  private worker: Worker | null = null
  private nextId = 1
  private readonly jobs = new Map<number, PendingJob<Progress>>()

  constructor(private readonly createWorker: () => Worker) {}

  run(payload: Payload, onProgress: (progress: Progress) => void, transfer: Transferable[] = []): Promise<string> {
    const request: WorkerRequest<Payload> = { id: this.nextId++, payload }
    return new Promise((resolve, reject) => {
      this.jobs.set(request.id, { onProgress, resolve, reject })
      this.getWorker().postMessage(request, transfer)
    })
  }

  private getWorker(): Worker {
    if (!this.worker) {
      this.worker = this.createWorker()
      this.worker.onmessage = (event: MessageEvent<WorkerResponse<Progress>>) => this.handle(event.data)
      this.worker.onerror = (event) => this.failAll(event.message)
    }
    return this.worker
  }

  private handle(message: WorkerResponse<Progress>): void {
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

  /** Worker spadl celý (typicky došla paměť): další práce dostane nový. */
  private failAll(reason: string): void {
    this.worker?.terminate()
    this.worker = null
    for (const job of this.jobs.values()) job.reject(new Error(reason || 'Model se nepodařilo spustit.'))
    this.jobs.clear()
  }
}

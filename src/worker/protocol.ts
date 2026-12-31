export interface WorkerRequest<Payload> {
  id: number
  payload: Payload
}

export type WorkerResponse<Progress> =
  | { id: number; type: 'progress'; progress: Progress }
  | { id: number; type: 'done'; text: string }
  | { id: number; type: 'error'; message: string }

/** Obslouží zprávy ve workeru: jedna žádost dovnitř, průběh a výsledek ven. */
export function serve<Payload, Progress>(
  run: (payload: Payload, onProgress: (progress: Progress) => void) => Promise<string>,
): void {
  const send = (message: WorkerResponse<Progress>) => self.postMessage(message)
  self.onmessage = async (event: MessageEvent<WorkerRequest<Payload>>) => {
    const { id, payload } = event.data
    try {
      send({ id, type: 'done', text: await run(payload, (progress) => send({ id, type: 'progress', progress })) })
    } catch (error) {
      send({ id, type: 'error', message: error instanceof Error ? error.message : String(error) })
    }
  }
}

import type { RecordingStore, StoredRecording } from '../domain/recording'

const DB_NAME = 'hlasovky'
const RECORDINGS = 'recordings'
const AUDIO = 'audio'

/** Hlasovky uložené v prohlížeči telefonu. Na žádný server nejdou. */
export class IndexedDbRecordingStore implements RecordingStore {
  private db: Promise<IDBDatabase> | null = null

  async list(): Promise<StoredRecording[]> {
    const all = await this.run<StoredRecording[]>(RECORDINGS, 'readonly', (store) => store.getAll())
    return all.sort((a, b) => b.addedAt - a.addedAt)
  }

  async save(recording: StoredRecording): Promise<void> {
    await this.run(RECORDINGS, 'readwrite', (store) => store.put(recording))
  }

  async saveAudio(id: string, audio: Blob): Promise<void> {
    await this.run(AUDIO, 'readwrite', (store) => store.put(audio, id))
  }

  async loadAudio(id: string): Promise<Blob | null> {
    return (await this.run<Blob | undefined>(AUDIO, 'readonly', (store) => store.get(id))) ?? null
  }

  async remove(id: string): Promise<void> {
    await this.run(RECORDINGS, 'readwrite', (store) => store.delete(id))
    await this.run(AUDIO, 'readwrite', (store) => store.delete(id))
  }

  private async run<T>(name: string, mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest): Promise<T> {
    const db = await (this.db ??= open())
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(name, mode)
      const request = action(transaction.objectStore(name))
      transaction.oncomplete = () => resolve(request.result as T)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  }
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(RECORDINGS, { keyPath: 'id' })
      request.result.createObjectStore(AUDIO)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

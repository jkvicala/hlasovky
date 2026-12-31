import type { SharedInbox } from '../domain/transcription'

const INBOX_CACHE = 'hlasovky-inbox' // plní ji public/sw.js

/** Vyzvedne hlasovky, které service worker uložil po sdílení z jiné aplikace. */
export class CacheSharedInbox implements SharedInbox {
  async takeAll(): Promise<File[]> {
    if (!('caches' in globalThis)) return []
    const cache = await caches.open(INBOX_CACHE)
    const files: File[] = []
    for (const request of await cache.keys()) {
      const response = await cache.match(request)
      await cache.delete(request)
      if (response) files.push(await toFile(response))
    }
    return files
  }
}

async function toFile(response: Response): Promise<File> {
  const name = decodeURIComponent(response.headers.get('X-File-Name') ?? 'hlasovka')
  const type = response.headers.get('Content-Type') ?? ''
  return new File([await response.blob()], name, { type })
}

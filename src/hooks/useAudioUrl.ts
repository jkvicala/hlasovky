import { useCallback, useEffect, useRef } from 'react'
import type { RecordingStore } from '../domain/recording'

/** Adresa zvuku pro přehrávač. Načte se až při prvním přehrání a při zavření karty se uvolní. */
export function useAudioUrl(store: RecordingStore, id: string): () => Promise<string | null> {
  const url = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (url.current) URL.revokeObjectURL(url.current)
      url.current = null
    },
    [id],
  )

  return useCallback(async () => {
    if (!url.current) {
      const audio = await store.loadAudio(id)
      url.current = audio && URL.createObjectURL(audio)
    }
    return url.current
  }, [store, id])
}

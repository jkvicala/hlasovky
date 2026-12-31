import { useCallback, useReducer, useRef } from 'react'
import type { AudioDecoder, Transcriber, TranscriptionOptions, TranscriptionProgress } from '../domain/transcription'
import { recordingsReducer } from './recordings'

interface Dependencies {
  decoder: AudioDecoder
  transcriber: Transcriber
}

/** Fronta hlasovek: přepisují se jedna po druhé, na víc najednou mobil nemá paměť. */
export function useRecordings({ decoder, transcriber }: Dependencies) {
  const [recordings, dispatch] = useReducer(recordingsReducer, [])
  const queue = useRef<Promise<void>>(Promise.resolve())

  const process = useCallback(
    async (id: string, file: File, options: TranscriptionOptions) => {
      try {
        dispatch({ type: 'progressed', id, note: 'Čtu nahrávku' })
        const samples = await decoder.decode(file)
        const text = await transcriber.transcribe(samples, options, (progress) =>
          dispatch({ type: 'progressed', id, ...describe(progress) }),
        )
        dispatch({ type: 'finished', id, text })
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        dispatch({ type: 'failed', id, note: `Nepovedlo se: ${reason}` })
      }
    },
    [decoder, transcriber],
  )

  const add = useCallback(
    (files: File[], options: TranscriptionOptions) => {
      const jobs = files.map((file) => ({ id: crypto.randomUUID(), file }))
      dispatch({ type: 'added', recordings: jobs.map(({ id, file }) => ({ id, name: file.name })) })
      for (const { id, file } of jobs) {
        queue.current = queue.current.then(() => process(id, file, options))
      }
    },
    [process],
  )

  const remove = useCallback((id: string) => dispatch({ type: 'removed', id }), [])

  return { recordings, add, remove }
}

function describe(progress: TranscriptionProgress): { note: string; text?: string } {
  if (progress.phase === 'transcribing') return { note: 'Přepisuju', text: progress.partialText }
  return { note: progress.percent < 100 ? `Připravuju model ${progress.percent} %` : 'Spouštím model' }
}

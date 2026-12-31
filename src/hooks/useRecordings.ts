import { useCallback, useEffect, useReducer, useRef } from 'react'
import type { Recording, RecordingStore } from '../domain/recording'
import type { AudioDecoder, Transcriber, TranscriptionOptions, TranscriptionProgress } from '../domain/transcription'
import type { TargetLanguage } from '../domain/translation'
import { computePeaks } from '../services/waveform'
import { recordingsReducer, toStored } from './recordingsReducer'

const SAMPLE_RATE = 16_000
const WAVEFORM_BARS = 48

interface Dependencies {
  decoder: AudioDecoder
  transcriber: Transcriber
  store: RecordingStore
}

/** Uložené hlasovky a fronta přepisu: jde se po jedné, na víc najednou mobil nemá paměť. */
export function useRecordings({ decoder, transcriber, store }: Dependencies) {
  const [recordings, dispatch] = useReducer(recordingsReducer, [])
  const queue = useRef<Promise<void>>(Promise.resolve())
  usePersistence(recordings, store)

  useEffect(() => {
    store.list().then((stored) => dispatch({ type: 'loaded', recordings: stored }), logStorageError)
  }, [store])

  const enqueue = useCallback(
    (id: string, audio: Blob, options: TranscriptionOptions) => {
      const process = async () => {
        try {
          dispatch({ type: 'progressed', id, note: 'Čtu nahrávku' })
          const samples = await decoder.decode(audio)
          const duration = samples.length / SAMPLE_RATE
          dispatch({ type: 'measured', id, duration, peaks: computePeaks(samples, WAVEFORM_BARS) })
          const text = await transcriber.transcribe(samples, options, (progress) =>
            dispatch({ type: 'progressed', id, ...describe(progress) }),
          )
          dispatch({ type: 'finished', id, text })
        } catch (error) {
          dispatch({ type: 'failed', id, note: `Nepovedlo se: ${error instanceof Error ? error.message : error}` })
        }
      }
      queue.current = queue.current.then(process)
    },
    [decoder, transcriber],
  )

  const add = useCallback(
    (files: File[], options: TranscriptionOptions) => {
      const addedAt = Date.now()
      const jobs = files.map((file, index) => ({ id: crypto.randomUUID(), file, addedAt: addedAt - index }))
      dispatch({
        type: 'added',
        recordings: jobs.map(({ id, file, addedAt }) => ({ id, name: file.name, addedAt, language: options.language })),
      })
      for (const { id, file } of jobs) {
        store.saveAudio(id, file).catch(logStorageError)
        enqueue(id, file, options)
      }
    },
    [enqueue, store],
  )

  const retry = useCallback(
    async (id: string, options: TranscriptionOptions) => {
      const audio = await store.loadAudio(id)
      if (!audio) {
        dispatch({ type: 'failed', id, note: 'Zvuk už v telefonu není, vyber hlasovku znovu.' })
        return
      }
      dispatch({ type: 'queued', id, language: options.language })
      enqueue(id, audio, options)
    },
    [enqueue, store],
  )

  const saveTranslation = useCallback(
    (id: string, target: TargetLanguage, text: string) => dispatch({ type: 'translated', id, target, text }),
    [],
  )
  const remove = useCallback((id: string) => dispatch({ type: 'removed', id }), [])

  return { recordings, add, retry, saveTranslation, remove }
}

/** Každou změnu hned zapíše do telefonu. Průběh přepisu ne, ten by se zapisoval pořád dokola. */
function usePersistence(recordings: Recording[], store: RecordingStore): void {
  const previous = useRef<Recording[]>([])
  useEffect(() => {
    const before = new Map(previous.current.map((r) => [r.id, r]))
    for (const recording of recordings) {
      if (recording.status !== 'working' && before.get(recording.id) !== recording) {
        store.save(toStored(recording)).catch(logStorageError)
      }
      before.delete(recording.id)
    }
    for (const id of before.keys()) store.remove(id).catch(logStorageError)
    previous.current = recordings
  }, [recordings, store])
}

function logStorageError(error: unknown): void {
  console.warn('Uložení do telefonu se nepovedlo', error)
}

function describe(progress: TranscriptionProgress): { note: string; percent?: number; text?: string } {
  if (progress.phase === 'transcribing') return { note: 'Přepisuju', text: progress.partialText }
  if (progress.percent >= 100) return { note: 'Spouštím model' }
  return { note: `Připravuju model ${progress.percent} %`, percent: progress.percent }
}

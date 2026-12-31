import type { Recording, StoredRecording } from '../domain/recording'
import type { TargetLanguage } from '../domain/translation'

export type RecordingAction =
  | { type: 'loaded'; recordings: StoredRecording[] }
  | { type: 'added'; recordings: Pick<Recording, 'id' | 'name' | 'addedAt' | 'language'>[] }
  | { type: 'queued'; id: string; language: string | null }
  | { type: 'measured'; id: string; duration: number; peaks: number[] }
  | { type: 'progressed'; id: string; note: string; percent?: number; text?: string }
  | { type: 'finished'; id: string; text: string }
  | { type: 'failed'; id: string; note: string }
  | { type: 'translated'; id: string; target: TargetLanguage; text: string }
  | { type: 'removed'; id: string }

const WAITING = { status: 'waiting', note: 'Čeká na řadu', percent: null, text: '', translations: {} } as const

export function recordingsReducer(state: Recording[], action: RecordingAction): Recording[] {
  switch (action.type) {
    case 'loaded': {
      const known = new Set(state.map((r) => r.id))
      return [...state, ...action.recordings.filter((r) => !known.has(r.id)).map(restore)]
    }
    case 'added':
      return [...action.recordings.map((r): Recording => ({ ...r, ...WAITING, duration: 0, peaks: [] })), ...state]
    case 'queued':
      return patch(state, action.id, () => ({ ...WAITING, language: action.language }))
    case 'measured':
      return patch(state, action.id, () => ({ duration: action.duration, peaks: action.peaks }))
    case 'progressed':
      return patch(state, action.id, (r) => ({
        status: 'working',
        note: action.note,
        percent: action.percent ?? null,
        text: action.text ?? r.text,
      }))
    case 'finished':
      return patch(state, action.id, () => ({
        status: 'done',
        note: action.text ? '' : 'V nahrávce není slyšet žádná řeč.',
        percent: null,
        text: action.text,
      }))
    case 'failed':
      return patch(state, action.id, () => ({ status: 'error', note: action.note, percent: null, text: '' }))
    case 'translated':
      return patch(state, action.id, (r) => ({ translations: { ...r.translations, [action.target]: action.text } }))
    case 'removed':
      return state.filter((r) => r.id !== action.id)
  }
}

/** Co zůstalo rozdělané po zavření appky, se samo nespouští: mohla spadnout právě na tom. */
function restore(stored: StoredRecording): Recording {
  if (stored.status === 'done') {
    return { ...stored, note: stored.text ? '' : 'V nahrávce není slyšet žádná řeč.', percent: null }
  }
  return { ...stored, status: 'error', note: 'Přepis se nedokončil. Zkus to znovu.', percent: null }
}

function patch(state: Recording[], id: string, change: (r: Recording) => Partial<Recording>): Recording[] {
  return state.map((r) => (r.id === id ? { ...r, ...change(r) } : r))
}

export function toStored({ note: _note, percent: _percent, ...stored }: Recording): StoredRecording {
  return stored
}

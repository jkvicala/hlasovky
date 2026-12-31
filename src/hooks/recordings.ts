export type RecordingStatus = 'waiting' | 'working' | 'done' | 'error'

export interface Recording {
  id: string
  name: string
  status: RecordingStatus
  /** Co se právě děje, například „Stahuju model 40 %“. */
  note: string
  text: string
}

export type RecordingAction =
  | { type: 'added'; recordings: Pick<Recording, 'id' | 'name'>[] }
  | { type: 'progressed'; id: string; note: string; text?: string }
  | { type: 'finished'; id: string; text: string }
  | { type: 'failed'; id: string; note: string }
  | { type: 'removed'; id: string }

export function recordingsReducer(state: Recording[], action: RecordingAction): Recording[] {
  switch (action.type) {
    case 'added':
      return [
        ...action.recordings.map((r): Recording => ({ ...r, status: 'waiting', note: 'Čeká na řadu', text: '' })),
        ...state,
      ]
    case 'progressed':
      return patch(state, action.id, (r) => ({ status: 'working', note: action.note, text: action.text ?? r.text }))
    case 'finished':
      return patch(state, action.id, () => ({
        status: 'done',
        note: action.text ? '' : 'V nahrávce není slyšet žádná řeč.',
        text: action.text,
      }))
    case 'failed':
      return patch(state, action.id, () => ({ status: 'error', note: action.note, text: '' }))
    case 'removed':
      return state.filter((r) => r.id !== action.id)
  }
}

function patch(state: Recording[], id: string, change: (r: Recording) => Partial<Recording>): Recording[] {
  return state.map((r) => (r.id === id ? { ...r, ...change(r) } : r))
}

import { describe, expect, it } from 'vitest'
import { recordingsReducer, type Recording } from '../src/hooks/recordings'

const added = recordingsReducer([], { type: 'added', recordings: [{ id: '1', name: 'a.opus' }] })

describe('fronta hlasovek', () => {
  it('nová hlasovka čeká na řadu a je nahoře', () => {
    const state = recordingsReducer(added, { type: 'added', recordings: [{ id: '2', name: 'b.opus' }] })
    expect(state.map((r) => r.id)).toEqual(['2', '1'])
    expect(state[0].status).toBe('waiting')
  })

  it('průběžný text zůstane, když další zpráva žádný nenese', () => {
    let state: Recording[] = recordingsReducer(added, { type: 'progressed', id: '1', note: 'x', text: 'Ahoj' })
    state = recordingsReducer(state, { type: 'progressed', id: '1', note: 'y' })
    expect(state[0]).toMatchObject({ status: 'working', note: 'y', text: 'Ahoj' })
  })

  it('prázdný přepis řekne, že v nahrávce není řeč', () => {
    const state = recordingsReducer(added, { type: 'finished', id: '1', text: '' })
    expect(state[0]).toMatchObject({ status: 'done', note: 'V nahrávce není slyšet žádná řeč.' })
  })

  it('chyba zahodí rozdělaný text', () => {
    let state = recordingsReducer(added, { type: 'progressed', id: '1', note: 'x', text: 'půlka' })
    state = recordingsReducer(state, { type: 'failed', id: '1', note: 'Nepovedlo se: paměť' })
    expect(state[0]).toMatchObject({ status: 'error', text: '' })
  })
})

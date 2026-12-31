import { describe, expect, it } from 'vitest'
import type { Recording, StoredRecording } from '../src/domain/recording'
import { matchesSearch } from '../src/hooks/search'
import { recordingsReducer, toStored, type RecordingAction } from '../src/hooks/recordingsReducer'

const run = (...actions: RecordingAction[]) => actions.reduce(recordingsReducer, [] as Recording[])
const add = (id: string): RecordingAction => ({
  type: 'added',
  recordings: [{ id, name: `${id}.opus`, addedAt: 1, language: 'czech' }],
})
const stored = (change: Partial<StoredRecording>): StoredRecording => ({ ...toStored(run(add('s'))[0]), ...change })

describe('hlasovky', () => {
  it('nová čeká na řadu a je nahoře', () => {
    expect(run(add('1'), add('2')).map((r) => [r.id, r.status])).toEqual([['2', 'waiting'], ['1', 'waiting']])
  })

  it('průběžný text zůstane, když další zpráva žádný nenese', () => {
    const [r] = run(
      add('1'),
      { type: 'progressed', id: '1', note: 'x', text: 'Ahoj' },
      { type: 'progressed', id: '1', note: 'y' },
    )
    expect(r).toMatchObject({ status: 'working', note: 'y', text: 'Ahoj' })
  })

  it('prázdný přepis řekne, že v nahrávce není řeč', () => {
    expect(run(add('1'), { type: 'finished', id: '1', text: '' })[0].note).toContain('žádná řeč')
  })

  it('uložené se připojí za nové a nezdvojí se', () => {
    const state = run(add('1'), { type: 'loaded', recordings: [stored({ id: '1' }), stored({ id: '0', status: 'done', text: 'a' })] })
    expect(state.map((r) => r.id)).toEqual(['1', '0'])
  })

  it('nedokončený přepis se po otevření sám nespustí a nabídne nový pokus', () => {
    const [r] = run({ type: 'loaded', recordings: [stored({ status: 'waiting' })] })
    expect(r).toMatchObject({ status: 'error', note: 'Přepis se nedokončil. Zkus to znovu.' })
  })

  it('nový přepis zahodí staré překlady', () => {
    const [r] = run(
      add('1'),
      { type: 'finished', id: '1', text: 'Ahoj' },
      { type: 'translated', id: '1', target: 'english', text: 'Hello' },
      { type: 'queued', id: '1', language: 'slovak' },
    )
    expect(r).toMatchObject({ status: 'waiting', text: '', translations: {}, language: 'slovak' })
  })

  it('hledání nehledí na diakritiku a najde i překlad', () => {
    const [r] = run(
      add('1'),
      { type: 'finished', id: '1', text: 'Přijedu zítra' },
      { type: 'translated', id: '1', target: 'english', text: 'Tomorrow' },
    )
    expect([matchesSearch(r, 'prijedu'), matchesSearch(r, 'TOMOR'), matchesSearch(r, 'pozítří')]).toEqual([true, true, false])
  })
})

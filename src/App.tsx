import { useEffect, useRef } from 'react'
import { FilePicker } from './components/FilePicker'
import { OptionsPanel } from './components/OptionsPanel'
import { RecordingCard } from './components/RecordingCard'
import type { AudioDecoder, SharedInbox, Transcriber } from './domain/transcription'
import { useOptions } from './hooks/useOptions'
import { useRecordings } from './hooks/useRecordings'

export interface Services {
  decoder: AudioDecoder
  transcriber: Transcriber
  inbox: SharedInbox
}

export function App({ services }: { services: Services }) {
  const { options, update } = useOptions()
  const { recordings, add, remove } = useRecordings(services)

  const inboxChecked = useRef(false)
  useEffect(() => {
    if (inboxChecked.current) return
    inboxChecked.current = true
    void services.inbox.takeAll().then((files) => {
      if (files.length > 0) add(files, options)
    })
  }, [services.inbox, add, options])

  return (
    <main>
      <header>
        <h1>Hlasovky</h1>
        <p>Whisper běží přímo v tomhle zařízení. Nahrávky se nikam neposílají.</p>
      </header>
      <FilePicker onPick={(files) => add(files, options)} />
      <OptionsPanel options={options} onChange={update} />
      {recordings.length === 0 ? (
        <p className="empty">Vyber hlasovku a tady se objeví její text. Model se stahuje jen poprvé, chce to Wi-Fi.</p>
      ) : (
        recordings.map((recording) => <RecordingCard key={recording.id} recording={recording} onRemove={remove} />)
      )}
    </main>
  )
}

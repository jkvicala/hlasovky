import { useEffect, useRef, useState } from 'react'
import { FilePicker } from './components/FilePicker'
import { HowTo } from './components/HowTo'
import { OptionsPanel } from './components/OptionsPanel'
import { RecordingCard } from './components/RecordingCard'
import type { RecordingStore } from './domain/recording'
import type { AudioDecoder, SharedInbox, Transcriber } from './domain/transcription'
import type { Translator } from './domain/translation'
import { matchesSearch } from './hooks/search'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { useOptions } from './hooks/useOptions'
import { useRecordings } from './hooks/useRecordings'

const SEARCH_FROM_COUNT = 4

export interface Services {
  decoder: AudioDecoder
  transcriber: Transcriber
  translator: Translator
  store: RecordingStore
  inbox: SharedInbox
}

export function App({ services }: { services: Services }) {
  const { options, update } = useOptions()
  const { recordings, add, retry, saveTranslation, remove } = useRecordings(services)
  const install = useInstallPrompt()
  const [query, setQuery] = useState('')

  const inboxChecked = useRef(false)
  useEffect(() => {
    if (inboxChecked.current) return
    inboxChecked.current = true
    void services.inbox.takeAll().then((files) => {
      if (files.length > 0) add(files, options)
    })
  }, [services.inbox, add, options])

  const searchable = recordings.length >= SEARCH_FROM_COUNT
  const visible = searchable ? recordings.filter((r) => matchesSearch(r, query)) : recordings
  return (
    <main>
      <header className="top">
        <h1>Hlasovky</h1>
        {install && (
          <button type="button" className="install" onClick={install}>
            Přidat na plochu
          </button>
        )}
        <p>Přepis běží v tvém telefonu, nahrávky nikam neodcházejí.</p>
      </header>
      <FilePicker onPick={(files) => add(files, options)} />
      <OptionsPanel options={options} onChange={update} />
      {recordings.length === 0 && <HowTo />}
      {searchable && (
        <input
          type="search"
          className="search"
          placeholder="Hledat v textech"
          aria-label="Hledat v textech"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      {visible.map((recording) => (
        <RecordingCard
          key={recording.id}
          recording={recording}
          store={services.store}
          translator={services.translator}
          onRetry={(id) => void retry(id, options)}
          onTranslated={saveTranslation}
          onRemove={remove}
        />
      ))}
      {recordings.length > 0 && visible.length === 0 && <p className="note">Nic takového v hlasovkách není.</p>}
    </main>
  )
}

import type { Recording, RecordingStore } from '../domain/recording'
import type { TargetLanguage, Translator } from '../domain/translation'
import { useAudioUrl } from '../hooks/useAudioUrl'
import { formatAddedAt } from './format'
import { CopyButton, DeleteButton, ShareButton } from './TextActions'
import { TranscriptView } from './TranscriptView'
import { VoicePlayer } from './VoicePlayer'

interface Props {
  recording: Recording
  store: RecordingStore
  translator: Translator
  onRetry: (id: string) => void
  onTranslated: (id: string, target: TargetLanguage, text: string) => void
  onRemove: (id: string) => void
}

export function RecordingCard({ recording, store, translator, onRetry, onTranslated, onRemove }: Props) {
  const { id, name, status, note, percent, text, duration, peaks } = recording
  const getUrl = useAudioUrl(store, id)
  const finished = status === 'done' || status === 'error'

  const actions = (shownText: string) => (
    <div className="actions">
      {shownText && <CopyButton text={shownText} />}
      {shownText && <ShareButton text={shownText} />}
      <button type="button" onClick={() => onRetry(id)}>
        {status === 'error' ? 'Zkusit znovu' : 'Přepsat znovu'}
      </button>
      <DeleteButton onDelete={() => onRemove(id)} />
    </div>
  )

  return (
    <article className="card" aria-busy={status === 'working'}>
      <header>
        <h2>{formatAddedAt(recording.addedAt)}</h2>
        <span className="file">{name}</span>
      </header>
      {duration > 0 && <VoicePlayer duration={duration} peaks={peaks} getUrl={getUrl} />}
      {note && (
        <p className={status === 'error' ? 'note failed' : 'note'} role="status">
          {note}
        </p>
      )}
      {percent !== null && <progress max={100} value={percent} aria-label="Stahování modelu" />}
      {status === 'working' && text && <p className="text pending">{text}</p>}
      {status === 'done' && text && (
        <TranscriptView
          recording={recording}
          translator={translator}
          onTranslated={(target, translated) => onTranslated(id, target, translated)}
        >
          {actions}
        </TranscriptView>
      )}
      {finished && !(status === 'done' && text) && actions('')}
    </article>
  )
}

import { useState } from 'react'
import type { Recording } from '../hooks/recordings'

interface Props {
  recording: Recording
  onRemove: (id: string) => void
}

export function RecordingCard({ recording, onRemove }: Props) {
  const { id, name, status, note, text } = recording
  const finished = status === 'done' || status === 'error'

  return (
    <article className={`card card-${status}`}>
      <h2>{name}</h2>
      {note && (
        <p className="note" role="status">
          {note}
          {status === 'working' && '…'}
        </p>
      )}
      {text && <p className="text">{text}</p>}
      {finished && (
        <div className="actions">
          {text && <CopyButton text={text} />}
          <button type="button" className="quiet" onClick={() => onRemove(id)}>
            Odebrat
          </button>
        </div>
      )}
    </article>
  )
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Kopírovat text')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Zkopírováno')
    } catch {
      setLabel('Kopírování se nepovedlo')
    }
    setTimeout(() => setLabel('Kopírovat text'), 2_000)
  }

  return (
    <button type="button" onClick={copy}>
      {label}
    </button>
  )
}

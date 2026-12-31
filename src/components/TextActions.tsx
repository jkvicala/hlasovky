import { useState } from 'react'

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Kopírovat')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Zkopírováno')
    } catch {
      setLabel('Nepovedlo se')
    }
    setTimeout(() => setLabel('Kopírovat'), 2_000)
  }

  return (
    <button type="button" className="primary" onClick={copy}>
      {label}
    </button>
  )
}

export function ShareButton({ text }: { text: string }) {
  if (!('share' in navigator)) return null
  // Zavření nabídky sdílení hlásí prohlížeč jako chybu, nic se tím ale nepokazilo.
  const share = () => navigator.share({ text }).catch(() => undefined)
  return (
    <button type="button" onClick={share}>
      Sdílet
    </button>
  )
}

/** Smazání až na druhé ťuknutí, text i zvuk zmizí nadobro. */
export function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [asking, setAsking] = useState(false)
  return (
    <button
      type="button"
      className={asking ? 'danger' : undefined}
      onClick={() => (asking ? onDelete() : setAsking(true))}
      onBlur={() => setAsking(false)}
    >
      {asking ? 'Opravdu smazat?' : 'Smazat'}
    </button>
  )
}

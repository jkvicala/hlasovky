import { useCallback, useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>
}

/** Tlačítko Přidat na plochu. Prohlížeč ho nabídne jen tam, kde to umí a kde appka ještě není. */
export function useInstallPrompt(): (() => void) | null {
  const [event, setEvent] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const remember = (e: Event) => {
      e.preventDefault()
      setEvent(e as InstallPromptEvent)
    }
    const forget = () => setEvent(null)
    window.addEventListener('beforeinstallprompt', remember)
    window.addEventListener('appinstalled', forget)
    return () => {
      window.removeEventListener('beforeinstallprompt', remember)
      window.removeEventListener('appinstalled', forget)
    }
  }, [])

  const install = useCallback(() => {
    void event?.prompt()
    setEvent(null)
  }, [event])

  return event ? install : null
}

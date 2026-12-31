import { useCallback, useState } from 'react'
import { TARGET_LANGUAGES } from '../config/options'
import type { Recording } from '../domain/recording'
import type { TargetLanguage, Translator } from '../domain/translation'
import { useTranslation } from '../hooks/useTranslation'

interface Props {
  recording: Recording
  translator: Translator
  onTranslated: (target: TargetLanguage, text: string) => void
  /** Tlačítka pod textem, dostanou právě zobrazený text. */
  children: (shownText: string) => React.ReactNode
}

/** Text hlasovky s přepínáním mezi přepisem a překlady. Překlad vznikne při prvním otevření. */
export function TranscriptView({ recording, translator, onTranslated, children }: Props) {
  const { text, language, translations } = recording
  const [shown, setShown] = useState<TargetLanguage | null>(null)
  const { state, translate } = useTranslation(translator, onTranslated)

  const show = useCallback(
    (target: TargetLanguage) => {
      setShown(target)
      if (!translations[target] && (state === null || state.failed)) void translate({ text, source: language, target })
    },
    [translations, state, translate, text, language],
  )

  const shownText = shown ? translations[shown] : text
  return (
    <>
      <div className="tabs" role="group" aria-label="Jazyk textu">
        <button type="button" aria-pressed={shown === null} onClick={() => setShown(null)}>
          Přepis
        </button>
        {TARGET_LANGUAGES.filter(({ value }) => value !== language).map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={shown === value}
            disabled={state !== null && !state.failed && state.target !== value && !translations[value]}
            onClick={() => show(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {shownText ? (
        <p className="text">{shownText}</p>
      ) : (
        <p className={state?.failed ? 'note failed' : 'note'} role="status">
          {state?.note}
        </p>
      )}
      {children(shownText ?? '')}
    </>
  )
}

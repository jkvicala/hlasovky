import { useCallback, useState } from 'react'
import type { TargetLanguage, TranslationProgress, TranslationRequest, Translator } from '../domain/translation'

type State = { target: TargetLanguage; note: string; failed: boolean } | null

/** Překlad jedné hlasovky. Hotový text předá dál, sám drží jen to, co se právě děje. */
export function useTranslation(translator: Translator, onDone: (target: TargetLanguage, text: string) => void) {
  const [state, setState] = useState<State>(null)

  const translate = useCallback(
    async (request: TranslationRequest) => {
      const { target } = request
      setState({ target, note: 'Připravuju překlad', failed: false })
      try {
        const text = await translator.translate(request, (progress) =>
          setState({ target, note: describe(progress), failed: false }),
        )
        onDone(target, text)
        setState(null)
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        setState({ target, note: `Překlad se nepovedl: ${reason}`, failed: true })
      }
    },
    [translator, onDone],
  )

  return { state, translate }
}

function describe({ phase, percent }: TranslationProgress): string {
  return phase === 'translating' ? `Překládám ${percent} %` : `Připravuju překlad ${percent} %`
}

import { LANGUAGES, MODELS, TASKS } from '../config/options'
import type { TranscriptionOptions } from '../domain/transcription'
import { SelectField } from './SelectField'

interface Props {
  options: TranscriptionOptions
  onChange: (change: Partial<TranscriptionOptions>) => void
}

export function OptionsPanel({ options, onChange }: Props) {
  return (
    <section className="options" aria-label="Nastavení přepisu">
      <SelectField
        label="Jazyk hlasovky"
        options={LANGUAGES}
        value={options.language}
        onChange={(language) => onChange({ language })}
      />
      <SelectField label="Co s ní" options={TASKS} value={options.task} onChange={(task) => onChange({ task })} />
      <SelectField
        label="Model"
        options={MODELS}
        value={options.modelId}
        onChange={(modelId) => onChange({ modelId })}
      />
    </section>
  )
}

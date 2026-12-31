import type { ChangeEvent } from 'react'

// Přípony navíc: některé telefony u .opus z WhatsAppu neuvedou, že jde o zvuk.
const ACCEPT = 'audio/*,.opus,.ogg,.oga,.m4a,.mp3,.aac,.wav,.amr'

interface Props {
  onPick: (files: File[]) => void
}

export function FilePicker({ onPick }: Props) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = '' // aby šla stejná hlasovka vybrat znovu
    if (files.length > 0) onPick(files)
  }

  return (
    <label className="picker">
      Vybrat hlasovku
      <input type="file" accept={ACCEPT} multiple onChange={handleChange} />
    </label>
  )
}

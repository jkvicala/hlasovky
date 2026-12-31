import type { Option } from '../config/options'

interface Props<T> {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

export function SelectField<T>({ label, options, value, onChange }: Props<T>) {
  return (
    <label className="field">
      <span>{label}</span>
      <select
        value={options.findIndex((o) => o.value === value)}
        onChange={(event) => onChange(options[Number(event.target.value)].value)}
      >
        {options.map((option, index) => (
          <option key={option.label} value={index}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

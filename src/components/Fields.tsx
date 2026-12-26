import type { ReactNode } from 'react'

type Option = readonly [string | number, string]
export function Select({ label, value, onChange, options, empty, name, required, disabled }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: readonly (Option | string)[]
  empty?: string
  name?: string
  required?: boolean
  disabled?: boolean
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select className="control" {...{ name, required, disabled, value }} onChange={e => onChange(e.target.value)}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(o => typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o[0]} value={o[0]}>{o[1]}</option>)}
      </select>
    </label>
  )
}
export function Input({ label, hint, ...rest }: { label: string; hint?: string } & React.ComponentProps<'input'>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className="control" {...rest} />
      {hint && <small>{hint}</small>}
    </label>
  )
}
export const Check = ({ children, ...rest }: { children: ReactNode } & React.ComponentProps<'input'>) => (
  <label className="check"><input type="checkbox" {...rest} /><span>{children}</span></label>
)
/** Hidden field that only bots fill in. */
export const Trap = () => <input name="website" hidden tabIndex={-1} autoComplete="off" />

import { useEffect, useId, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { isDate, lastDate, perthDate, showDate } from '../lib/format'

const pad = (n: number) => String(n).padStart(2, '0')
const toText = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toDate = (s: string) => new Date(s + 'T12:00:00')
export type DayState = 'open' | 'partial' | 'closed'

export function DatePicker({ value, onChange, notice, dayState, label = 'Event date', buttonRef }: {
  value?: string
  onChange: (v: string) => void
  notice: number
  dayState?: (d: string) => DayState
  label?: string
  buttonRef?: React.RefObject<HTMLButtonElement | null>
}) {
  const [open, setOpen] = useState(false)
  const own = useRef<HTMLButtonElement>(null)
  const button = buttonRef ?? own
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const selected = isDate(value) ? toDate(value!) : undefined
  const first = perthDate(notice)
  const close = () => { setOpen(false); button.current?.focus() }
  useEffect(() => {
    if (!open) return
    panel.current?.scrollIntoView({ block: 'nearest' })
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])
  return (
    <div className="field date" ref={box} onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); close() } }}>
      <span id={id}>{label}</span>
      <button type="button" ref={button} className="control" aria-labelledby={id + ' ' + id + 'v'} aria-expanded={open}
        aria-haspopup="dialog" onClick={() => setOpen(!open)}>
        <span id={id + 'v'} className={selected ? '' : 'empty'}>{selected ? showDate(value!) : 'Choose a date'}</span>
      </button>
      {open && (
        <div ref={panel} className="calendar" role="dialog" aria-label="Choose an event date">
          <DayPicker mode="single" weekStartsOn={1} autoFocus
            defaultMonth={selected ?? toDate(first)} selected={selected}
            startMonth={toDate(first)} endMonth={toDate(lastDate())}
            disabled={d => { const t = toText(d); return t < first || t > lastDate() || dayState?.(t) === 'closed' }}
            modifiers={dayState ? { limited: d => dayState(toText(d)) === 'partial' } : undefined}
            modifiersClassNames={{ limited: 'limited' }}
            onSelect={d => { onChange(d ? toText(d) : ''); close() }} />
          <div className="calendar-foot">
            <small>{dayState ? 'Underlined days have some times taken.' : `Bookings need ${notice} days’ notice.`}</small>
            {value && <button type="button" className="link" onClick={() => { onChange(''); close() }}>Clear date</button>}
          </div>
        </div>
      )}
    </div>
  )
}

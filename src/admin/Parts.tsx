import { useState, type ReactNode } from 'react'
import { durationLabel, guideFor, money, showDate, showTime } from '../lib/format'
import { slotsFor, TIMES } from '../lib/availability'
import { Input, Select } from '../components/Fields'
import type { Package } from '../lib/types'
import { photo } from './api'
import type { AdminCar, Run } from './types'

const TONE: Record<string, string> = {
  requested: 'act', pending: 'act', accepted: 'act', 'partly accepted': 'act', confirmed: 'good', approved: 'good',
}
const NAME: Record<string, string> = {
  requested: 'New request', accepted: 'Needs payment', 'partly accepted': 'One owner to go', pending: 'New application', changes: 'Changes requested',
}
export const Pill = ({ status }: { status: string }) => (
  <span className={'pill ' + (TONE[status] ?? '')}>{NAME[status] ?? status.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())}</span>
)
/** Asks once more in place, so nothing important happens on a single tap. */
export function Confirm({ children, ask, yes, onYes, ghost, disabled }: {
  children: ReactNode; ask: string; yes: string; onYes: () => void; ghost?: boolean; disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  if (!open) return <button type="button" disabled={disabled} className={'btn small' + (ghost ? ' ghost' : '')} onClick={() => setOpen(true)}>{children}</button>
  return (
    <div className="confirm" role="group" aria-label={ask}>
      <p>{ask}</p>
      <button type="button" autoFocus className="btn small" onClick={() => { setOpen(false); onYes() }}>{yes}</button>
      <button type="button" className="btn small ghost" onClick={() => setOpen(false)}>Go back</button>
    </div>
  )
}
export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="facts">{rows.filter(([, v]) => v != null && v !== '').map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
)
export const Photos = ({ car }: { car: AdminCar }) => (
  <div className="ad-photos">{car.photos.map((p, i) => <a key={p} href={photo(p)} target="_blank" rel="noreferrer"><img src={photo(p)} alt={`${car.name}, photo ${i + 1}`} loading="lazy" /></a>)}</div>
)

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/** Prices, weekly hours and blocked times for one car. They save together. */
export function PricesAndHours({ car, packages, run }: { car: AdminCar; packages: Package[]; run: Run }) {
  const [s, setS] = useState(car.schedule)
  const [rates, setRates] = useState(() => packages.map(p => Array.from({ length: 6 }, (_, i) => {
    const r = car.public_rates?.[p.id - 1]?.[i]
    return r == null || i === 0 ? '' : String(r / 100)
  })))
  const [block, setBlock] = useState({ date: '', from: '09:00', to: '17:00' })
  const patch = (p: Partial<typeof s>) => setS({ ...s, ...p })
  const from = TIMES.map(t => [t, showTime(t)] as const)
  const until = [...from.slice(1), ['24:00', 'Midnight'] as const]
  return (
    <form className="stack" onSubmit={e => {
      e.preventDefault()
      run('/api/admin/calendar', { action: 'schedule', carId: car.id, schedule: s, ...(rates.flat().some(r => r !== '') && { rates }) })
    }}>
      <h3>Prices</h3>
      <p className="fine">What customers pay, in dollars. A blank box shows “By quote”.</p>
      {packages.map((p, n) => {
        // Decide which boxes to show from what is saved, so none vanish while typing.
        const slots = slotsFor(car.public_rates?.[p.id - 1] ?? [])
        return (
          <fieldset key={p.id} className="ad-rates"><legend>{p.name}</legend>
            {[...new Set([...slots, 5])].sort().map(slot => (
              <Input key={slot} label={durationLabel(slot)} name={`rate-${p.id}-${slot}`} type="number" min="1" step="0.01" inputMode="decimal" placeholder="By quote" value={rates[n][slot - 1]}
                onChange={e => setRates(rates.map((r, i) => (i === n ? r.map((x, j) => (j === slot - 1 ? e.target.value : x)) : r)))} />
            ))}
          </fieldset>
        )
      })}
      <div><button type="button" className="btn small ghost" onClick={() => setRates(packages.map(p => guideFor(car.style, p.id).map(r => (r == null ? '' : String(r)))))}>Fill in our suggested prices</button></div>
      <h3>Weekly hours</h3>
      <div className="chips">{DAYS.map((d, i) => <button type="button" key={d} className="chip" aria-pressed={s.days.includes(i)} onClick={() => patch({ days: s.days.includes(i) ? s.days.filter(x => x !== i) : [...s.days, i].sort() })}>{d}</button>)}</div>
      <div className="ad-rates">
        <Select label="Opens" value={s.open} onChange={open => patch({ open })} options={from} />
        <Select label="Closes" value={s.close} onChange={close => patch({ close })} options={until} />
        <Input label="Gap between bookings (minutes)" type="number" min="0" max="240" required value={s.buffer} onChange={e => patch({ buffer: Number(e.target.value) })} />
        <Input label="Shortest booking (hours)" type="number" min="1" max="24" required value={s.minimum} onChange={e => patch({ minimum: Number(e.target.value) })} />
        <Input label="Travel limit (km, 0 for none)" type="number" min="0" max="500" required value={s.radius} onChange={e => patch({ radius: Number(e.target.value) })} />
        <Select label="Calendar shows" value={s.review} onChange={v => patch({ review: v as typeof s.review })} options={[['owner', 'Ask owner first'], ['preapproved', 'Times are open']]} />
      </div>
      <h3>Blocked times</h3>
      <div className="ad-rates">
        <Input label="Date" type="date" value={block.date} onChange={e => setBlock({ ...block, date: e.target.value })} />
        <Select label="From" value={block.from} onChange={v => setBlock({ ...block, from: v })} options={from} />
        <Select label="Until" value={block.to} onChange={to => setBlock({ ...block, to })} options={until} />
        <button type="button" className="btn small ghost" disabled={!block.date || block.to <= block.from} onClick={() => patch({ blocks: [...s.blocks, block] })}>Add block</button>
      </div>
      {s.blocks.length > 0 && <div className="chips">{s.blocks.map((b, i) => <button type="button" className="chip" key={i} onClick={() => patch({ blocks: s.blocks.filter((_, n) => n !== i) })}>{showDate(b.date)}, {showTime(b.from)} to {b.to === '24:00' ? 'midnight' : showTime(b.to)}, remove</button>)}</div>}
      <div><button className="btn">Save prices and hours</button></div>
    </form>
  )
}
export const RateTable = ({ car, packages }: { car: AdminCar; packages: Package[] }) => (
  <Facts rows={packages.map(p => [p.name, slotsFor(car.public_rates?.[p.id - 1] ?? [])
    .filter(s => car.public_rates?.[p.id - 1]?.[s - 1] != null)
    .map(s => `${durationLabel(s)} ${money(car.public_rates[p.id - 1][s - 1]!)}`).join('; ') || 'By quote'])} />
)

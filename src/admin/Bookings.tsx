import { useState } from 'react'
import { useCatalogue } from '../App'
import { Input, Select } from '../components/Fields'
import { money, OCCASIONS, perthDate, showDate, showTime } from '../lib/format'
import { OWNER_SHARE } from '../lib/legal'
import { photo } from './api'
import { Confirm, Facts, Pill } from './Parts'
import { ago, balanceDue, carPrice, carsIn, isOpenRequest, ownerPay, payBy, stamp } from './rules'
import type { AdminData, Booking, Run } from './types'

const VIEWS: Record<string, [string, (b: Booking) => boolean]> = {
  action: ['Needs action', b => isOpenRequest(b) || balanceDue(b)],
  upcoming: ['Confirmed, coming up', b => b.status === 'confirmed' && b.date >= perthDate()],
  past: ['Past events', b => b.date < perthDate()],
  all: ['All bookings', () => true],
}
export function Bookings({ db, run, open }: { db: AdminData; run: Run; open?: string }) {
  const [view, setView] = useState(open ? 'all' : 'action')
  const list = db.bookings.filter(b => !b.demo && (open && view === 'all' ? true : VIEWS[view][1](b)))
    .sort((a, b) => Number(b.id === open) - Number(a.id === open) || (view === 'past' ? b.start - a.start : a.start - b.start))
  return (
    <>
      <div className="ad-head"><h1>Bookings</h1><Select label="Show" value={view} onChange={setView} options={Object.entries(VIEWS).map(([k, [name]]) => [k, name] as const)} /></div>
      {list.length ? list.map(b => <BookingCard key={b.id} b={b} db={db} run={run} start={b.id === open} />)
        : <p className="note">{view === 'action' ? 'Nothing needs you right now.' : 'No bookings here yet.'}</p>}
    </>
  )
}
function BookingCard({ b, db, run, start }: { b: Booking; db: AdminData; run: Run; start: boolean }) {
  const [more, setMore] = useState(start)
  const { data: d } = b
  const cars = carsIn(b, db.cars)
  const act = (action: string, extra: object = {}) => run('/api/admin/calendar', { action, ref: b.id, ...extra })
  const first = d.name?.split(' ')[0] ?? 'there'
  const mail = `mailto:${d.email}?subject=${encodeURIComponent('Your Garage Club booking ' + b.id)}&body=${encodeURIComponent(`Hi ${first},\n\n`)}`
  return (
    <article className="ad-card">
      <div className="ad-row">
        {cars[0] && <img src={photo(cars[0].photos[0])} alt="" />}
        <div className="ad-main">
          <div className="ad-title"><h2>{d.name}</h2><Pill status={b.status} />{balanceDue(b) && <span className="pill act">Balance due</span>}</div>
          <p>{showDate(b.date)}, {showTime(d.time)} to {showTime(d.endTime)}, {d.suburb}</p>
          <p className="fine">{cars.map(c => c.name).join(' and ') || 'Car removed'}, {d.package}, {OCCASIONS[d.occasion] ?? d.occasion}{isOpenRequest(b) && `. Sent ${ago(b.created_at)} ago`}</p>
        </div>
        <b className="ad-price">{b.total ? money(b.total) : d.price}</b>
      </div>

      {isOpenRequest(b) && b.status !== 'accepted' && cars.map(c => b.accepted?.includes(c.id)
        ? <p key={c.id}><b>{c.name}: owner said yes.</b></p>
        : <div className="ad-actions" key={c.id}>
            <Confirm ask={`Has the owner of the ${c.name} said yes? This holds the time for up to 24 hours.`} yes="Yes, hold the time" onYes={() => act('accept', { carId: c.id })}>Owner said yes{cars.length > 1 ? `, ${c.name}` : ''}</Confirm>
            <Confirm ghost ask="Decline this request? You’ll need to tell the customer yourself." yes="Decline it" onYes={() => act('decline', { carId: c.id })}>Decline</Confirm>
          </div>)}
      {b.status === 'accepted' && <Payment b={b} onSave={x => act('confirm', x)} />}

      <div className="ad-actions">
        <a className="btn small ghost" href={'tel:' + d.mobile}>Call {first}</a>
        <a className="btn small ghost" href={mail}>Email {first}</a>
        <button type="button" className="link" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide details' : 'See details'}</button>
      </div>
      {more && <div className="stack">
        <Facts rows={[
          ['Reference', b.id], ['Address', [d.address, d.suburb, d.postcode].filter(Boolean).join(', ')], ['Mobile', d.mobile], ['Email', d.email],
          ['Notes', d.notes], ['Duration', d.duration], ['Held until', isOpenRequest(b) && b.expires ? stamp(b.expires) : null],
          ['Paid', b.paid ? `${money(b.paid)} of ${money(b.total ?? 0)}, invoice ${b.invoice}` : null],
          ['Came from', d.utm?.utm_source], ['Sent', stamp(b.created_at)],
        ]} />
        <Payout b={b} db={db} />
        {(isOpenRequest(b) || b.status === 'confirmed') && <div><Confirm ghost ask="Cancel this booking and free up the time? Send any refund separately." yes="Cancel it" onYes={() => act('cancel')}>Cancel booking</Confirm></div>}
      </div>}
    </article>
  )
}
function Payment({ b, onSave }: { b: Booking; onSave: (x: object) => void }) {
  const quoted = b.total ? b.total / 100 : Number(String(b.data.price ?? '').replace(/[$,]/g, '')) || ''
  const [f, setF] = useState({ total: String(quoted), paid: quoted ? String(quoted / 2) : '', invoice: '' })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const over = Number(f.paid) > Number(f.total)
  return (
    <form className="ad-pay" onSubmit={e => { e.preventDefault(); if (!over) onSave(f) }}>
      <h3>Record the deposit to confirm</h3>
      <div className="ad-rates">
        <Input label="Agreed total ($)" name="total" type="number" min="1" step="0.01" required value={f.total} onChange={set('total')} />
        <Input label="Payment received ($)" name="paid" type="number" min="0.01" step="0.01" required value={f.paid} onChange={set('paid')} />
        <Input label="Invoice number" name="invoice" required maxLength={100} value={f.invoice} onChange={set('invoice')} />
      </div>
      {over && <p className="error" role="alert">The payment is more than the total.</p>}
      <p className="fine">Only record money that has reached your account.</p>
      <div><button className="btn small">Record payment and confirm</button></div>
    </form>
  )
}
/** Works out the owner's share. The booking system has nowhere to store a payout yet. */
function Payout({ b, db }: { b: Booking; db: AdminData }) {
  const { packages } = useCatalogue()
  const cars = carsIn(b, db.cars)
  if (!cars.length || ['declined', 'cancelled'].includes(b.status)) return null
  const rows = cars.map(c => ({ c, price: carPrice(b, c, packages) }))
  const total = b.total || Number(String(b.data.price ?? '').replace(/[$,]/g, '')) * 100 || 0
  const owed = rows.reduce((t, r) => t + (r.price == null ? 0 : ownerPay(r.price)), 0)
  const known = rows.every(r => r.price != null)
  return (
    <section className="ad-split">
      <h3>Who gets what</h3>
      {rows.map(({ c, price }) => <p key={c.id}><span>{c.name} owner{price != null && `, ${OWNER_SHARE}% of ${money(price)}`}</span><b>{price == null ? 'Work out by hand' : money(ownerPay(price))}</b></p>)}
      {known && total > 0 && <p><span>Garage Club, before crew, fees and GST</span><b>{money(total - owed)}</b></p>}
      <p className="fine">Pay the owner by {showDate(payBy(b.date))}. Check for public holidays.</p>
    </section>
  )
}

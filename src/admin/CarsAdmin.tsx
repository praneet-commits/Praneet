import { useState } from 'react'
import { useCatalogue } from '../App'
import { Check, Input, Select } from '../components/Fields'
import { describe, money, OCCASIONS, showDate, STYLES } from '../lib/format'
import { photo } from './api'
import { Confirm, Facts, Photos, Pill, PricesAndHours, RateTable } from './Parts'
import { ago, stamp } from './rules'
import type { AdminCar, AdminData, Run, Status } from './types'

export const isApplication = (c: AdminCar) => !c.sample && ['pending', 'changes', 'declined'].includes(c.status)
const INSURANCE = [['not_checked', 'Not checked'], ['confirmed', 'Confirmed'], ['not_suitable', 'Not suitable']] as const

/** The whole listing goes back on every save, so nothing is lost when only the status changes. */
const payload = (c: AdminCar, more: object = {}) => ({
  id: c.id, name: c.name, year: Number(c.year), colour: c.colour, style: c.style, suburb: c.suburb, story: c.story ?? '',
  status: c.status, insurance: c.insurance, checked: c.checked?.slice(0, 10) || '', note: c.note || '', feedback: '',
  blocked: c.blocked ?? [], occasions: c.occasions, photos: c.photos, ...more,
})
const str = (v: unknown) => (v == null ? '' : String(v))

export function Applications({ db, run, open }: { db: AdminData; run: Run; open?: string }) {
  const list = db.cars.filter(isApplication).sort((a, b) => Number(b.id === open) - Number(a.id === open)
    || Number(a.status === 'declined') - Number(b.status === 'declined') || Date.parse(b.created_at) - Date.parse(a.created_at))
  return (
    <>
      <div className="ad-head"><h1>Applications</h1></div>
      {list.length ? list.map(c => <Application key={c.id} car={c} run={run} />) : <p className="note">No applications waiting. New ones from “Earn from your car” show up here.</p>}
    </>
  )
}
function Application({ car, run }: { car: AdminCar; run: Run }) {
  const { packages } = useCatalogue()
  const [ins, setIns] = useState(car.insurance)
  const [checked, setChecked] = useState(car.checked?.slice(0, 10) ?? '')
  const [note, setNote] = useState(car.note ?? '')
  const [feedback, setFeedback] = useState('')
  const d = car.details ?? {}
  const first = str(d.name).split(' ')[0] || 'there'
  const set = (status: Status) => run('/api/admin/car', payload(car, { status, insurance: ins, checked, note, feedback }))
  const undated = ins !== 'not_checked' && !checked
  return (
    <article className="ad-card">
      <div className="ad-title"><h2>{car.name}</h2><Pill status={car.status} /></div>
      <p className="fine">{describe(car)}. Sent {ago(car.created_at)} ago.</p>
      <Photos car={car} />
      <div className="ad-cols">
        <div><h3>Owner</h3><Facts rows={[
          ['Name', str(d.name)], ['Mobile', d.mobile ? <a className="link" href={'tel:' + d.mobile}>{str(d.mobile)}</a> : null],
          ['Email', d.email ? <a className="link" href={'mailto:' + d.email}>{str(d.email)}</a> : null], ['Suburb', car.suburb], ['Sent', stamp(car.created_at)],
        ]} /></div>
        <div><h3>Car</h3><Facts rows={[
          ['Make', str(d.make ?? car.make)], ['Model', str(d.model)], ['Year', car.year], ['Colour', car.colour], ['Style', car.style], ['Registration', str(d.registration)],
          ['Value', Number(d.value) > 0 ? money(Number(d.value)) : null], ['Suits', car.occasions.map(o => OCCASIONS[o] ?? o).join(', ')],
          ['Can’t do', car.blocked?.map(showDate).join(', ')], ['Story', car.story],
        ]} /></div>
      </div>
      <h3>Their prices</h3>
      <RateTable car={car} packages={packages} />
      <h3>Insurance</h3>
      <div className="ad-rates">
        <Select label="Covers paid bookings?" value={ins} onChange={v => setIns(v as AdminCar['insurance'])} options={INSURANCE} />
        <Input label="Date you checked" type="date" value={checked} onChange={e => setChecked(e.target.value)} />
        <Input label="Private note" value={note} onChange={e => setNote(e.target.value)} />
      </div>
      <label className="field"><span>Message to the owner (optional)</span><textarea className="control" rows={3} value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="What needs changing, or why it’s not a fit" />
        <small>Saved with your decision. Until email alerts are connected, use the email button to send it.</small></label>
      {undated && <p className="error" role="alert">Add the date you checked the insurance.</p>}
      <div className="ad-actions">
        <Confirm disabled={undated} ask={ins === 'confirmed' ? 'Put this car on the site now?' : 'You haven’t confirmed insurance for this car. Put it on the site anyway?'} yes="Approve and list it" onYes={() => set('approved')}>Approve</Confirm>
        <Confirm ghost disabled={undated} ask="Mark this as needing changes from the owner?" yes="Request changes" onYes={() => set('changes')}>Request changes</Confirm>
        {car.status !== 'declined' && <Confirm ghost disabled={undated} ask="Decline this application?" yes="Decline it" onYes={() => set('declined')}>Decline</Confirm>}
        {!!d.email && <a className="btn small ghost" href={`mailto:${d.email}?subject=${encodeURIComponent('Your Garage Club application')}&body=${encodeURIComponent(`Hi ${first},\n\n${feedback}`)}`}>Email {first}</a>}
      </div>
    </article>
  )
}

export function CarsAdmin({ db, run }: { db: AdminData; run: Run }) {
  const [id, setId] = useState('')
  const list = db.cars.filter(c => !isApplication(c))
  const car = list.find(c => c.id === id)
  if (car) return <EditCar key={car.id} car={car} run={run} back={() => setId('')} />
  return (
    <>
      <div className="ad-head"><h1>Cars</h1></div>
      {!list.length && <p className="note">No cars are listed yet. Approve an application to add one.</p>}
      {list.map(c => (
        <button type="button" className="ad-card ad-row ad-open" key={c.id} onClick={() => setId(c.id)}>
          <img src={photo(c.photos[0])} alt="" />
          <span className="ad-main"><span className="ad-title"><b>{c.name}</b><Pill status={c.status} />{c.insurance !== 'confirmed' && !c.sample && <span className="pill act">Check insurance</span>}</span><span className="fine">{describe(c)}</span></span>
          <span className="link">Prices and details</span>
        </button>
      ))}
    </>
  )
}
function EditCar({ car, run, back }: { car: AdminCar; run: Run; back: () => void }) {
  const { packages } = useCatalogue()
  const [c, setC] = useState(car)
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const set = (p: Partial<AdminCar>) => setC({ ...c, ...p })
  const text = (k: 'name' | 'colour' | 'suburb' | 'note', label: string, required = true) => <Input label={label} required={required} value={c[k] ?? ''} onChange={e => set({ [k]: e.target.value })} />
  const first = (i: number) => set({ photos: [c.photos[i], ...c.photos.filter((_, n) => n !== i)] })
  const d = car.details ?? {}
  return (
    <>
      <button type="button" className="link ad-back" onClick={back}>Back to all cars</button>
      <div className="ad-head"><h1>{car.name}</h1><Pill status={car.status} /></div>
      {!car.sample && <section className="ad-card"><PricesAndHours car={car} packages={packages} run={run} /></section>}
      <section className="ad-card">
        <form className="stack" onSubmit={e => { e.preventDefault(); run('/api/admin/car', payload(c)) }}>
          <h3>Listing</h3>
          <div className="ad-photos">{c.photos.map((p, i) => <div key={p}><img src={photo(p)} alt={`Photo ${i + 1}`} />{i === 0 ? <small>Cover photo</small> : <button type="button" className="link" onClick={() => first(i)}>Make cover</button>}</div>)}</div>
          <div className="ad-rates">
            {text('name', 'Name')}{text('colour', 'Colour')}{text('suburb', 'Suburb')}
            <Input label="Year" type="number" min="1886" required value={c.year} onChange={e => set({ year: Number(e.target.value) })} />
            <Select label="Style" value={c.style} onChange={style => set({ style })} options={STYLES} />
            <Select label="On the site?" value={c.status} onChange={v => set({ status: v as Status })} options={[['approved', 'Yes, live'], ['paused', 'Paused'], ['changes', 'Needs changes'], ['declined', 'Declined'], ['pending', 'Back to new application']]} />
            <Select label="Insurance" value={c.insurance} onChange={v => set({ insurance: v as AdminCar['insurance'] })} options={INSURANCE} />
            <Input label="Insurance checked on" type="date" required={c.insurance !== 'not_checked'} value={c.checked?.slice(0, 10) ?? ''} onChange={e => set({ checked: e.target.value })} />
            {text('note', 'Private note', false)}
          </div>
          <label className="field"><span>Story</span><textarea className="control" rows={3} maxLength={2000} value={c.story} onChange={e => set({ story: e.target.value })} /></label>
          <fieldset><legend>Suits these occasions</legend><div className="ad-rates">{Object.entries(OCCASIONS).map(([k, name]) => <Check key={k} checked={c.occasions.includes(k)} onChange={e => set({ occasions: e.target.checked ? [...c.occasions, k] : c.occasions.filter(o => o !== k) })}>{name}</Check>)}</div></fieldset>
          <Input label="Block a whole day" type="date" value="" onChange={e => { if (e.target.value) set({ blocked: [...new Set([...c.blocked, e.target.value])].sort() }) }} />
          {c.blocked.length > 0 && <div className="chips">{c.blocked.map(b => <button type="button" className="chip" key={b} onClick={() => set({ blocked: c.blocked.filter(x => x !== b) })}>{showDate(b)}, remove</button>)}</div>}
          {!c.occasions.length && <p className="error" role="alert">Choose at least one occasion.</p>}
          <div><button className="btn" disabled={!c.occasions.length}>Save listing</button></div>
        </form>
      </section>
      {!car.sample && <section className="ad-card">
        <h3>Owner</h3>
        <Facts rows={[['Name', str(d.name)], ['Mobile', str(d.mobile)], ['Email', str(d.email)], ['Registration', str(d.registration)]]} />
        <p className="fine">A private link lets the owner accept requests and manage their own times. Only send it to an owner you’ve verified.</p>
        <div className="ad-actions">
          <Confirm ask="Create a new private link? Any earlier link stops working." yes="Create link" onYes={async () => { const r = await run('/api/admin/calendar', { action: 'link', carId: car.id }); setCopied(false); setLink(r?.key ? location.origin + '/owner#' + r.key : '') }}>Create owner link</Confirm>
          <Confirm ghost ask="Stop the owner’s link from working?" yes="Turn it off" onYes={() => { setLink(''); run('/api/admin/calendar', { action: 'revoke', carId: car.id }) }}>Turn off link</Confirm>
        </div>
        {link && <><Input label="Private owner link" readOnly value={link} onFocus={e => e.target.select()} />
          <div className="ad-actions"><button type="button" className="btn small" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy link'}</button>
            {!!d.email && <a className="btn small ghost" href={`mailto:${d.email}?subject=Garage%20Club&body=${encodeURIComponent('Manage your car here. Keep this link private.\n\n' + link)}`}>Email it to the owner</a>}</div></>}
      </section>}
    </>
  )
}

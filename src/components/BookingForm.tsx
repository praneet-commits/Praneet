import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCatalogue } from '../App'
import { api, track, utm } from '../lib/api'
import { isOpen, nearbyDates, packageFrom, offeredSlot, ratesFor, slotsFor, TIMES, withinRadius } from '../lib/availability'
import { DURATIONS, durationLabel, isDate, lastDate, MAX_HOURS, OCCASIONS, perthDate, price, showDate, showRange, SLOT_HOURS } from '../lib/format'
import { firstIssue, requestSchema } from '../lib/schemas'
import type { Car } from '../lib/types'
import { DatePicker, type DayState } from './DatePicker'
import { Check, Input, Select, Trap } from './Fields'

type Receipt = { reference: string; price?: string; duration?: string; travelRequest?: string; outside?: boolean; time: string }
const PARTS = [['Morning', '06:00', '12:00'], ['Afternoon', '12:00', '17:00'], ['Evening', '17:00', '24:00'], ['Overnight', '00:00', '06:00']] as const

export function BookingForm({ car }: { car: Car }) {
  const { cars, packages, settings } = useCatalogue()
  const [params] = useSearchParams()
  const get = (k: string) => params.get(k) || ''
  const maxHours = Math.max(MAX_HOURS, car.schedule?.minimum ?? 1)
  const [date, setDate] = useState(isDate(get('date')) ? get('date') : '')
  // Keep the chosen duration if it has a price, otherwise open on the first one that does.
  const pricedSlot = (id: number, wanted: number, keep = false) => {
    const r = ratesFor(car, packages.find(p => p.id === id) ?? packages[0])
    const current = offeredSlot(wanted, r)
    const first = r.findIndex((x, i) => x != null && i >= current - 1)
    return keep || r[current - 1] != null || first < 0 ? current : first + 1
  }
  const [packageId, setPackageId] = useState(Number(get('package')) || 1)
  const [slot, setSlot] = useState(() => pricedSlot(packageId, DURATIONS[Number(get('slot'))] ? Number(get('slot')) : 2, !!get('slot') && !get('flexible')))
  const [extra, setExtra] = useState(String(Math.min(maxHours, Math.max(4, Number(get('hours')) || 4))))
  const [time, setTime] = useState(get('time'))
  const [occasion, setOccasion] = useState(car.occasions.includes(get('occasion')) ? get('occasion') : '')
  const [minor, setMinor] = useState(false)
  const [postcode, setPostcode] = useState('')
  const [details, setDetails] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<Receipt>()
  const dateButton = useRef<HTMLButtonElement>(null)
  const detailsTop = useRef<HTMLHeadingElement>(null)
  const done = useRef<HTMLElement>(null)

  const pkg = packages.find(p => p.id === packageId) ?? packages[0]
  const rates = ratesFor(car, pkg)
  const total = rates[slot - 1]
  const shoot = packages.find(p => p.id === 2)
  const carOnly = ratesFor(car, packages[0])[slot - 1]
  const withShoot = shoot && ratesFor(car, shoot)[slot - 1]
  const choose = (id: number) => { setPackageId(id); setSlot(s => pricedSlot(id, s)) }
  const guide = total == null ? packageFrom(pkg, [car]) : null
  const hours = slot === 4 ? Number(extra) : SLOT_HOURS[slot]
  const secondCars = (d: string, t: string) => cars.filter(c => c.id !== car.id && withinRadius(c, get('suburb'))
    && (!occasion || c.occasions.includes(occasion)) && isOpen(c, d, t, hours))
  const open = (d: string, t?: string): boolean => t
    ? isOpen(car, d, t, hours) && (pkg.cars === 1 || secondCars(d, t).length > 0)
    : TIMES.some(x => open(d, x))
  const dayState = (d: string): DayState => {
    if (car.blocked.includes(d)) return 'closed'
    const n = TIMES.filter(t => open(d, t)).length
    return n === 0 ? 'closed' : n === TIMES.length ? 'open' : 'partial'
  }
  const inRange = !!date && date >= perthDate(settings.notice) && date <= lastDate()
  const times = inRange ? TIMES.filter(t => open(date, t)) : []
  const timeOk = times.includes(time)
  const suggestions = date && (!times.length || (time && !timeOk)) ? nearbyDates(date, d => d >= perthDate(settings.notice) && open(d, time || undefined)) : []
  const outside = /^\d{4}$/.test(postcode) && (Number(postcode) < settings.minPost || Number(postcode) > settings.maxPost)
  const needsPair = pkg.cars === 2 && cars.length < 2
  const forMinor = minor || occasion === 'school-balls'

  useEffect(() => { if (details) detailsTop.current?.focus() }, [details])
  useEffect(() => { done.current?.focus() }, [receipt])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (needsPair) return setError('Full Production is booked by enquiry. Send us a message from the contact page, or choose another package.')
    if (!times.length) { dateButton.current?.focus(); return setError(date ? 'That date is not available. Choose another.' : 'Choose your event date.') }
    if (!timeOk) { e.currentTarget.querySelector<HTMLElement>('[name=time]')?.focus(); return setError('Choose a start time.') }
    if (!details) { track('date checked', { id: car.id }); return setDetails(true) }
    try {
      const body = requestSchema.parse({ ...Object.fromEntries(new FormData(e.currentTarget)), id: car.id, date, utm })
      setBusy(true)
      setReceipt({ ...(await api<Omit<Receipt, 'time'>>('/api/requests', body)), time: body.time })
    } catch (x) { setError(firstIssue(x)) } finally { setBusy(false) }
  }

  if (receipt) return (
    <section className="panel" role="status" tabIndex={-1} ref={done}>
      <h2>{receipt.outside ? 'Enquiry sent' : 'Booking request sent'}</h2>
      <p>Your reference is <b>{receipt.reference}</b>.</p>
      <dl className="facts">
        <div><dt>Car</dt><dd>{car.name}, {pkg.name}</dd></div>
        <div><dt>When</dt><dd>{showDate(date)}, {showRange(receipt.time, hours)}</dd></div>
        <div><dt>Total</dt><dd>{receipt.price ?? price(total)}</dd></div>
        {receipt.travelRequest && <div><dt>Passengers</dt><dd>{receipt.travelRequest}</dd></div>}
      </dl>
      <p>We’ll contact you about availability and payment. Your date is not reserved yet and no payment has been taken.</p>
      <Link className="btn ghost" to="/">Back to home</Link>
    </section>
  )
  return (
    <form className="panel" onSubmit={submit}>
      <Trap />
      <div className="panel-top"><b>{guide == null ? price(total) : `From ${price(guide)}`}</b><span>{total == null ? 'We’ll send an exact price' : `total for ${hours} ${hours === 1 ? 'hour' : 'hours'}`}</span></div>
      <div className="joined">
        <DatePicker value={date} onChange={setDate} notice={settings.notice} dayState={dayState} buttonRef={dateButton} />
        <label className="field">
          <span>Start time</span>
          <select className="control" name="time" value={timeOk ? time : ''} onChange={e => setTime(e.target.value)} disabled={!times.length}>
            <option value="">{!date ? 'Date first' : times.length ? 'Choose a time' : 'No times left'}</option>
            {PARTS.map(([name, a, b]) => {
              const some = times.filter(t => t >= a && t < b)
              return some.length > 0 && <optgroup key={name} label={name}>{some.map(t => <option key={t} value={t}>{showRange(t, hours)}</option>)}</optgroup>
            })}
          </select>
        </label>
      </div>
      <input type="hidden" name="packageId" value={pkg.id} />
      {suggestions.length > 0 && <div className="nearby"><p>Open dates nearby</p><div className="chips">{suggestions.map(d => <button type="button" className="chip" key={d} onClick={() => setDate(d)}>{showDate(d)}</button>)}</div></div>}
      <fieldset className="durations">
        <legend>How long</legend>
        {slotsFor(rates).map(s => (
          <label key={s}><input type="radio" name="slotId" value={s} checked={slot === s} onChange={() => setSlot(s)} /><span>{durationLabel(s)}</span><b>{price(rates[s - 1])}</b></label>
        ))}
      </fieldset>
      {slot === 4 && <Input label="Number of hours" name="requestedHours" type="number" min="4" max={maxHours} step="1" required value={extra} hint={`Up to ${maxHours} hours. For longer, choose Full day and tell us in your notes.`} onChange={e => setExtra(e.target.value)} />}

      {pkg.id === 3
        ? <p className="addon">{pkg.name}. {pkg.description} <button type="button" className="link" onClick={() => choose(1)}>Book the car only</button></p>
        : shoot && <label className="addon check">
            <input type="checkbox" checked={pkg.id === 2} onChange={e => choose(e.target.checked ? 2 : 1)} />
            <span><b>Add a photographer</b><small>20 edited photos and 1 reel</small></span>
            <b>{carOnly != null && withShoot != null && withShoot > carOnly ? '+' + price(withShoot - carOnly) : 'By quote'}</b>
          </label>}

      {details && (
        <div className="stack details">
          <h2 ref={detailsTop} tabIndex={-1}>Your event</h2>
          <Select label="Occasion" name="occasion" required value={occasion} onChange={setOccasion} empty="Choose an occasion" options={car.occasions.map(o => [o, OCCASIONS[o] ?? o] as const)} />
          {pkg.cars === 2 && <label className="field"><span>Second car</span><select className="control" name="second"><option value="auto">Garage Club picks</option>{secondCars(date, time).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
          <Input label="Street address" name="address" required autoComplete="street-address" />
          <div className="two">
            <Input label="Suburb" name="suburb" required defaultValue={get('suburb')} autoComplete="address-level2" />
            <Input label="Postcode" name="postcode" required inputMode="numeric" pattern="\d{4}" title="Four digits" autoComplete="postal-code" value={postcode} onChange={e => setPostcode(e.target.value)} />
          </div>
          <label className="field"><span>Notes (optional)</span><textarea className="control" name="notes" rows={3} maxLength={3000} placeholder="Timings, access, or the route and number of guests if you’d like a ride" /></label>
          <Check name="guestTravel" defaultChecked={get('travel') === '1'}>Ask the owner about taking passengers</Check>
          <h2>Your details</h2>
          <Input label="Full name" name="name" required autoComplete="name" />
          <Input label="Email" name="email" type="email" required autoComplete="email" />
          <Input label="Mobile" name="mobile" type="tel" required placeholder="0412345678" pattern="(\+61|0)4\d{8}" title="Australian mobile with no spaces, like 0412345678" autoComplete="tel" />
          <Check name="minor" checked={forMinor} disabled={occasion === 'school-balls'} onChange={e => setMinor(e.target.checked)}>This is mainly for someone under 18</Check>
          {occasion === 'school-balls' && <input type="hidden" name="minor" value="on" />}
          {forMinor && <Check name="guardian" required>I am a parent or guardian and will attend</Check>}
          <h2>Before you send</h2>
          <Check name="adult" required>I’m 18 or older</Check>
          <Check name="permission" required>I have permission to use this location</Check>
          <Check name="ownerDiscretion" required>Only the owner drives, and passengers are up to them</Check>
          <Check name="terms" required>This is a request, not a confirmed booking, and you can contact me about it</Check>
          <Link className="link" to="/terms" target={__PREVIEW__ ? undefined : '_blank'}>Read the terms</Link>
          {outside && <p className="note">That postcode is outside our usual area. Send it anyway and we’ll check.</p>}
        </div>
      )}
      <p className="error" role="alert">{error}</p>
      <button className="btn wide" disabled={busy}>
        {busy ? 'Sending' : details ? (outside ? 'Send enquiry' : 'Send booking request') : !date ? 'Choose a date' : !timeOk ? 'Choose a start time' : 'Continue'}
      </button>
      <p className="fine centre">Nothing to pay now. We confirm the date with the owner first.</p>
    </form>
  )
}

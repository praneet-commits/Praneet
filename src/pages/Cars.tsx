import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCatalogue } from '../App'
import { CarGrid } from '../components/CarCard'
import { DatePicker } from '../components/DatePicker'
import { Check, Input, Select } from '../components/Fields'
import { Enquiry } from '../components/Sections'
import { nearbyDates, offeredSlot, pooledRates, search, slotsFor, SUBURBS, TIMES } from '../lib/availability'
import { durationLabel, DURATIONS, isDate, MAX_HOURS, OCCASIONS, showDate, showTime, STYLES, toQuery } from '../lib/format'
import type { Filters } from '../lib/types'

const EXTRA = ['time', 'suburb', 'radius', 'budget', 'style', 'make', 'colour', 'review', 'travel', 'sort'] as const
const unique = (x: string[]) => [...new Set(x)].sort()

export function Cars() {
  const { cars, packages, settings } = useCatalogue()
  const [params, setParams] = useSearchParams()
  const raw: Filters = Object.fromEntries(params)
  if (!isDate(raw.date)) delete raw.date
  const pooled = pooledRates(cars, packages.find(p => p.id === Number(raw.package)) ?? packages[0])
  const slots = slotsFor(pooled)
  const f: Filters = {
    ...raw,
    package: packages.some(p => p.id === Number(raw.package)) ? raw.package : '1',
    slot: DURATIONS[Number(raw.slot)] ? String(offeredSlot(Number(raw.slot), pooled)) : '',
  }
  const active = EXTRA.filter(k => f[k]).length
  const [more, setMore] = useState(active > 0)
  const change = (patch: Filters) => {
    const next = { ...f, ...patch }
    if (next.slot !== '4') delete next.hours
    if (!next.suburb) delete next.radius
    setParams(toQuery(next), { replace: true })
  }
  const set = (k: keyof Filters) => (v: string) => change({ [k]: v })
  const find = (x: Filters) => search(cars, packages, x, settings)
  const found = find(f)
  const near = (t: string) => Math.abs(TIMES.indexOf(t) - TIMES.indexOf(f.time!))
  const otherTimes = !found.length && f.date && f.time
    ? TIMES.filter(t => find({ ...f, time: t }).length).sort((a, b) => near(a) - near(b)).slice(0, 3) : []
  const otherDates = !found.length && f.date ? nearbyDates(f.date, d => find({ ...f, date: d }).length > 0) : []
  const needsPair = f.package === '3' && cars.length < 2

  return (
    <div className="wrap page">
      <h1 className="big">{needsPair ? 'Full Production' : !found.length ? 'No cars found' : `${found.length} ${found.length === 1 ? 'car' : 'cars'}${f.date ? ` for ${showDate(f.date)}` : ' to book'}`}</h1>
      <div className="filters">
        <Select label="Occasion" value={f.occasion ?? ''} onChange={set('occasion')} empty="Any occasion" options={Object.entries(OCCASIONS)} />
        <DatePicker value={f.date} onChange={set('date')} notice={settings.notice} />
        <Select label="Package" value={f.package!} onChange={set('package')} options={packages.map(p => [p.id, p.name] as const)} />
        <Select label="Duration" value={f.slot ?? ''} onChange={set('slot')} empty="Any duration" options={slots.map(s => [s, durationLabel(s)] as const)} />
        <button type="button" className="more" aria-expanded={more} aria-controls="more" onClick={() => setMore(!more)}>
          {more ? 'Fewer filters' : 'More filters'}{active ? ` (${active})` : ''}
        </button>
      </div>
      <div className="filters extra" id="more" hidden={!more}>
        {f.slot === '4' && <Select label="Hours" value={f.hours ?? '4'} onChange={set('hours')} options={Array.from({ length: MAX_HOURS - 3 }, (_, i) => String(i + 4))} />}
        <Select label="Start time" value={f.time ?? ''} onChange={set('time')} empty="Any time" options={TIMES.map(t => [t, showTime(t)] as const)} />
        <Input label="Event suburb" list="suburbs" placeholder="Fremantle" value={f.suburb ?? ''} onChange={e => set('suburb')(e.target.value)} />
        <datalist id="suburbs">{SUBURBS.map(s => <option key={s} value={s} />)}</datalist>
        {f.suburb && <Select label="Distance" value={f.radius ?? ''} onChange={set('radius')} empty="Any distance" options={[5, 10, 20, 30, 50, 100].map(n => [n, `Within ${n} km`] as const)} />}
        <Input label="Most you’ll pay ($)" type="number" min="0" inputMode="numeric" placeholder="Any" value={f.budget ?? ''} onChange={e => set('budget')(e.target.value)} />
        <Select label="Style" value={f.style ?? ''} onChange={set('style')} empty="All styles" options={STYLES} />
        <Select label="Make" value={f.make ?? ''} onChange={set('make')} empty="All makes" options={unique(cars.map(c => c.make))} />
        <Select label="Colour" value={f.colour ?? ''} onChange={set('colour')} empty="All colours" options={unique(cars.map(c => c.colour))} />
        <Select label="Availability" value={f.review ?? ''} onChange={set('review')} empty="All cars" options={[['preapproved', 'Owner has set times'], ['owner', 'Owner confirms each date']]} />
        <Select label="Sort by" value={f.sort ?? 'price'} onChange={v => set('sort')(v === 'price' ? '' : v)} options={[['price', 'Lowest price'], ['distance', 'Nearest to event']]} />
        <Check checked={!!f.travel} onChange={e => set('travel')(e.target.checked ? '1' : '')}>Owner considers passengers</Check>
        <button type="button" className="link" onClick={() => setParams({}, { replace: true })}>Clear all filters</button>
        {f.suburb && <p className="fine">Distances are approximate, measured between suburb centres. <a href="https://github.com/matthewproctor/australianpostcodes">Suburb data by Matthew Proctor</a></p>}
      </div>

      <div aria-live="polite">
        {found.length > 0 ? <CarGrid cars={found} filters={f} /> : (
          <div className="empty-state">
            <div>
              <h2>{needsPair ? 'Full Production is booked by enquiry' : 'No cars match those details'}</h2>
              {otherTimes.length > 0 && <><p>Other start times on {showDate(f.date!)}</p><div className="chips">{otherTimes.map(t => <button key={t} className="chip" onClick={() => change({ time: t })}>{showTime(t)}</button>)}</div></>}
              {otherDates.length > 0 && <><p>Open dates nearby</p><div className="chips">{otherDates.map(d => <button key={d} className="chip" onClick={() => change({ date: d })}>{showDate(d)}</button>)}</div></>}
              {needsPair
                ? <><p>Tell us your date and what you want to capture, and we’ll plan it with you. Or book a car and photographer now.</p><button className="btn ghost" onClick={() => change({ package: '2' })}>Switch to Arrive and Shoot</button></>
                : !otherTimes.length && !otherDates.length && <><p>Try another package, time or budget. Or tell us what you’re after.</p><button className="btn ghost" onClick={() => setParams({}, { replace: true })}>Clear all filters</button></>}
            </div>
            <div><h2>Tell us what you want</h2><Enquiry /></div>
          </div>
        )}
      </div>
      <p className="fine">Prices are the full booking total in AUD. All times are Perth time. Only the owner drives.</p>
    </div>
  )
}

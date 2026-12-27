import { delMany, getMany, setMany } from 'idb-keyval'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogue } from '../App'
import { Check, Input, Select, Trap } from '../components/Fields'
import { rateWarning } from '../lib/availability'
import { PREVIEW_MESSAGE, utm } from '../lib/api'
import { DURATIONS, guideFor, money, OCCASIONS, perthDate, showDate, SLOT_HOURS, STYLES } from '../lib/format'
import { OWNER_SHARE, PAYOUT_DAYS } from '../lib/legal'
import { preparePhoto } from '../lib/photos'
import { firstIssue, listingSteps } from '../lib/schemas'

const KEYS = ['owner', 'ownerPhotos'] // same keys as the previous site, so saved drafts still open
const STEPS = ['Your details', 'Your car', 'Photos', 'Dates and rates', 'Confirm']
type Draft = { step: number; files: File[]; blocked: string[]; occasions: string[]; publicRates?: string[][]; [k: string]: any }
const fresh = (): Draft => ({ step: 0, files: [], blocked: [], occasions: [] })
const noRates = () => Array.from({ length: 3 }, () => Array(6).fill('') as string[])
const AGREE = {
  authority: 'I own this car or have authority to list it',
  registered: 'The car is registered and roadworthy',
  insurance: 'I understand insurance must be confirmed for this use',
  contact: 'You can contact me about this listing',
}

export function ListYourCar() {
  const { packages } = useCatalogue()
  const [d, setD] = useState<Draft>()
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [sent, setSent] = useState(false)
  const [clearing, setClearing] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const files = d?.files
  const thumbs = useMemo(() => files?.map(f => URL.createObjectURL(f)) ?? [], [files])
  useEffect(() => () => thumbs.forEach(u => URL.revokeObjectURL(u)), [thumbs])
  useEffect(() => {
    getMany(KEYS).then(([a, b]) => setD({ ...fresh(), ...a, files: a?.files ?? b ?? [] })).catch(() => setD(fresh()))
  }, [])

  if (sent) return <div className="wrap page status"><h1 className="big">Application sent</h1><p>We’ll review your car and email you about getting it ready to earn.</p></div>
  if (!d) return null
  const step = d.step
  const save = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch } as Draft
    setD(next)
    const { files: f, ...rest } = next
    setMany([[KEYS[0], rest], [KEYS[1], f]]).catch(() => setError('Progress could not be saved on this device. You can still finish now.'))
  }
  const goTo = (n: number) => { setError(''); save({ step: n }); requestAnimationFrame(() => { scrollTo(0, 0); heading.current?.focus() }) }
  const text = (k: string, label: string, more: React.ComponentProps<'input'> & { hint?: string } = {}) =>
    <Input key={k} name={k} label={label} required value={d[k] ?? ''} onChange={e => save({ [k]: e.target.value })} {...more} />
  // Older drafts can hold 1 hour and 4+ hours rates, which are no longer offered.
  const rates = (d.publicRates ?? noRates()).map(r => r.map((x, i) => (i === 0 || i === 3 ? '' : x)))

  function addFiles(list: FileList | null) {
    const all = [...d!.files, ...Array.from(list ?? [])]
    if (all.length > 12) return setError('Keep it to 12 photos.')
    if (all.some(f => f.size > 8388608)) return setError('Each photo must be under 8 MB.')
    if (all.some(f => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type))) return setError('Use JPEG, PNG or WebP photos.')
    setError('')
    save({ files: all })
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (progress !== null) return
    setError('')
    const website = (e.currentTarget.elements.namedItem('website') as HTMLInputElement).value
    const { files: photos, fee: _, ...rest } = d! // older drafts can hold a preferred payout
    const data = { ...rest, publicRates: rates, count: photos.length, utm, website }
    try {
      listingSteps[step].parse(data)
      if (step < 4) return goTo(step + 1)
      for (const s of listingSteps) s.parse(data)
      if (__PREVIEW__) throw new Error(PREVIEW_MESSAGE)
      setProgress(0)
      const body = new FormData()
      body.append('data', JSON.stringify(data))
      for (const f of photos) body.append('photos', await preparePhoto(f))
      await new Promise<void>((ok, fail) => {
        const x = new XMLHttpRequest()
        x.open('POST', '/api/application')
        x.responseType = 'json'
        x.timeout = 120_000
        x.upload.onprogress = p => setProgress(Math.floor((100 * p.loaded) / p.total))
        x.onload = () => (x.response?.ok ? ok() : fail(new Error(x.response?.error || 'The upload did not finish. Check your photos and try again.')))
        x.onerror = x.ontimeout = () => fail(new Error('The upload did not finish. Check your connection and try again.'))
        x.send(body)
      })
      await delMany(KEYS).catch(() => {})
      setSent(true)
      scrollTo(0, 0)
    } catch (x) { setError(firstIssue(x)) } finally { setProgress(null) }
  }

  return (
    <div className="wrap page listing">
      <div className="listing-side">
        <h1 className="big">Put your car to work</h1>
        {step === 0 && <>
        <p>You already pay for the rego, insurance and servicing. Let your car bring some of that back.</p>
        <ul className="owner-points">
          <li><b>You keep {OWNER_SHARE}%.</b> That’s your share of the car price, paid within {PAYOUT_DAYS} business days after each event.</li>
          <li><b>You set the price.</b> Charge what your car and your time are worth.</li>
          <li><b>You choose the dates.</b> Block any day you want it for yourself.</li>
          <li><b>You keep the keys.</b> Customers never drive it.</li>
        </ul>
        <p className="fine">Income depends on bookings, which aren’t guaranteed.</p>
        </>}
        <ol className="progress">{STEPS.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} className={i < step ? 'past' : ''}>{s}</li>)}</ol>
      </div>
      <form className="stack" onSubmit={submit} key={step}>
        <Trap />
        <h2 ref={heading} tabIndex={-1}>{STEPS[step]}</h2>
        {step === 0 && <>
          {text('name', 'Full name', { autoComplete: 'name' })}
          {text('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {text('mobile', 'Mobile', { type: 'tel', placeholder: '0412345678', autoComplete: 'tel' })}
          {text('suburb', 'Suburb', { hint: 'Customers see the suburb, never your address.' })}
        </>}
        {step === 1 && <>
          <div className="two">{text('make', 'Make')}{text('model', 'Model')}</div>
          <div className="two">{text('year', 'Year', { type: 'number', inputMode: 'numeric' })}{text('colour', 'Colour')}</div>
          <Select label="Style" name="style" required value={d.style ?? ''} onChange={v => save({ style: v })} empty="Choose a style" options={STYLES} />
          <div className="two">
            {text('registration', 'Registration', { hint: 'Private. Only we see this.' })}
            {text('value', 'Approximate value ($)', { type: 'number', min: 0, inputMode: 'numeric', hint: 'Private. Used for insurance checks.' })}
          </div>
        </>}
        {step === 2 && <>
          <p>Add 4 to 12 photos. Cover number plates and leave out people’s faces. Your first photo is the cover.</p>
          <label className="upload"><input type="file" multiple accept="image/jpeg,image/webp,image/png" onChange={e => { addFiles(e.target.files); e.target.value = '' }} /><b>Add photos</b><span>JPEG, PNG or WebP, up to 8 MB each</span></label>
          <ul className="uploads">{d.files.map((f, i) => (
            <li key={thumbs[i]}><img src={thumbs[i]} alt={f.name} /><button type="button" className="link" aria-label={`Remove ${f.name}`} onClick={() => save({ files: d.files.filter((_, n) => n !== i) })}>Remove</button></li>
          ))}</ul>
        </>}
        {step === 3 && <>
          <fieldset className="stack"><legend>Suits these occasions</legend>
            <div className="two">{Object.entries(OCCASIONS).map(([k, label]) => <Check key={k} checked={d.occasions.includes(k)} onChange={e => save({ occasions: e.target.checked ? [...d.occasions, k] : d.occasions.filter(o => o !== k) })}>{label}</Check>)}</div>
          </fieldset>
          <Input label="Block a date you can’t do (optional)" type="date" min={perthDate()} value="" onChange={e => { if (e.target.value) save({ blocked: [...new Set([...d.blocked, e.target.value])].sort() }) }} />
          {d.blocked.length > 0 && <div className="chips">{d.blocked.map(b => <button type="button" key={b} className="chip" aria-label={`Unblock ${showDate(b)}`} onClick={() => save({ blocked: d.blocked.filter(x => x !== b) })}>{showDate(b)}, remove</button>)}</div>}
          <h3>Set your prices</h3>
          <p>This is what customers pay. You keep {OWNER_SHARE}% of the car price, paid within {PAYOUT_DAYS} business days after the event. Enter totals in AUD, including tax and everything in the package. Leave a box blank to quote it by hand. Bookings start at 2 hours. You need at least one rate.</p>
          <button type="button" className="btn ghost small" onClick={() => save({ publicRates: [1, 2, 3].map(id => guideFor(d.style, id).map(r => (r == null ? '' : String(r)))) })}>Fill in our suggested prices</button>
          <p className="fine">Suggested for {d.style === '4WD' || d.style === 'JDM' ? d.style : String(d.style).toLowerCase()} cars. Change any of them.</p>
          {packages.map(p => { const w = rateWarning((rates[p.id - 1] ?? []).map(r => Math.round(Number(r) * 100) || null)); return (
            <details key={p.id} className="rate-group" open={p.id === 1}>
              <summary>{p.name}</summary><p>{p.description}</p>
              <div className="two">{DURATIONS.slice(1).map((label, i) => (i === 0 || i === 3 ? null :
                <Input key={label} name={`rate-${p.id}-${i + 1}`} label={`${label}${i >= 4 ? ` (${SLOT_HOURS[i + 1]} hours)` : ''}`} type="number" min="1" step="0.01" inputMode="decimal" placeholder="By quote" value={rates[p.id - 1]?.[i] ?? ''}
                  onChange={e => { const r = rates.map(x => [...x]); r[p.id - 1][i] = e.target.value; save({ publicRates: r }) }} />
              ))}</div>
              {w && <p className="error" role="status">{DURATIONS[w.slot]} at {money(w.rate)} costs more than shorter bookings back to back ({money(w.shorter)}). Lower it so longer bookings are better value.</p>}
            </details>
          )})}
        </>}
        {step === 4 && <>
          <p>You decide whether guests may ride as passengers. Only agree if you can do so legally and your insurance covers it.</p>
          {Object.entries(AGREE).map(([k, label]) => <Check key={k} required checked={!!d[k]} onChange={e => save({ [k]: e.target.checked })}>{label}</Check>)}
          <p>Sending this means you agree to our <Link className="link" to="/terms#owners" target={__PREVIEW__ ? undefined : '_blank'}>owner terms</Link>, including the {OWNER_SHARE}/{100 - OWNER_SHARE} split and payouts.</p>
        </>}
        <p className="error" role="alert">{error}</p>
        {progress !== null && <div role="status">{progress === 0 ? 'Preparing your photos' : progress >= 100 ? 'Saving your application' : `Uploading, ${progress}%`}<progress max={100} value={progress > 0 && progress < 100 ? progress : undefined} /></div>}
        <div className="actions">
          <button className="btn" disabled={progress !== null}>{progress !== null ? 'Sending' : step === 4 ? 'Send application' : 'Continue'}</button>
          {step > 0 && <button type="button" className="btn ghost" disabled={progress !== null} onClick={() => goTo(step - 1)}>Back</button>}
        </div>
        <p className="fine">Your progress saves on this device. {clearing
          ? <>Delete everything you’ve entered? <button type="button" className="link" onClick={() => { delMany(KEYS).catch(() => {}); setD(fresh()); setClearing(false); setError('') }}>Delete it</button> <button type="button" className="link" onClick={() => setClearing(false)}>Keep it</button></>
          : <button type="button" className="link" disabled={progress !== null} onClick={() => setClearing(true)}>Clear and start again</button>}</p>
      </form>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo-dark.webp'
import { useCatalogue } from '../App'
import { Input } from '../components/Fields'
import { isOpen, TIMES } from '../lib/availability'
import { money, OCCASIONS, perthDate, showDate, showTime } from '../lib/format'
import { admin, AdminError, loadAdmin } from './api'
import './admin.css'
import { Bookings } from './Bookings'
import { Applications, CarsAdmin } from './CarsAdmin'
import { Pill } from './Parts'
import { ago, balanceDue, carPrice, carsIn, isOpenRequest, ownerPay, payBy, stamp } from './rules'
import type { AdminData, Entry, Run } from './types'

const TABS = ['Overview', 'Bookings', 'Calendar', 'Applications', 'Cars', 'Enquiries', 'Settings', 'Activity'] as const
type Tab = typeof TABS[number]
type Go = (tab: Tab, id?: string) => void

export default function Admin({ reload }: { reload: () => void }) {
  const [db, setDb] = useState<AdminData>()
  const [tab, setTab] = useState<Tab>('Overview')
  const [open, setOpen] = useState<string>()
  const [status, setStatus] = useState<{ text: string; bad?: boolean }>()
  const [denied, setDenied] = useState<AdminError>()
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)

  const load = useCallback(() => loadAdmin().then(d => { if (!saving.current) setDb(d); setDenied(undefined) }).catch(e => setDenied(e)), [])
  useEffect(() => {
    load()
    const t = setInterval(() => { if (!saving.current && !document.hidden) load() }, 30_000)
    return () => clearInterval(t)
  }, [load])
  useEffect(() => { if (status && !status.bad) { const t = setTimeout(() => setStatus(undefined), 4000); return () => clearTimeout(t) } }, [status])

  const run: Run = async (path, body) => {
    if (saving.current) return
    saving.current = true
    setBusy(true)
    setStatus({ text: 'Saving' })
    try {
      const reply = await admin(path, body)
      setDb(await loadAdmin())
      reload()
      setStatus({ text: 'Saved' })
      return reply
    } catch (e) {
      if ((e as AdminError).status === 401) setDenied(e as AdminError)
      setStatus({ text: (e as Error).message, bad: true })
    } finally { saving.current = false; setBusy(false) }
  }
  const go: Go = (t, id) => { setTab(t); setOpen(id); setStatus(undefined); scrollTo(0, 0) }

  if (denied && (!db || [401, 403].includes(denied.status))) return (
    <main className="wrap page status">
      <h1 className="big">Admin</h1>
      {[401, 403].includes(denied.status)
        ? <><p>Only the Garage Club site owner can see bookings and applications.</p><a className="btn" href="/signin-with-chatgpt?returnTo=%2Fadmin" target="_top">Sign in with ChatGPT</a></>
        : <><p>{denied.message}</p><button className="btn" onClick={load}>Try again</button></>}
      <Link className="link" to="/">Back to the site</Link>
    </main>
  )
  if (!db) return <main className="wrap page status"><p role="status">Opening admin</p></main>
  const counts: Partial<Record<Tab, number>> = {
    Bookings: db.bookings.filter(b => !b.demo && (isOpenRequest(b) || balanceDue(b))).length,
    Applications: db.cars.filter(c => !c.sample && c.status === 'pending').length,
  }
  return (
    <div className="ad">
      <header className="ad-side">
        <Link to="/"><img src={logo} width="160" height="31" alt="Garage Club home" /></Link>
        <nav aria-label="Admin">{TABS.map(t => <button key={t} aria-current={t === tab ? 'page' : undefined} onClick={() => go(t)}>{t}{!!counts[t] && <i>{counts[t]}</i>}</button>)}</nav>
        {!__PREVIEW__ && <a className="link" href="/signout-with-chatgpt" target="_top">Sign out</a>}
      </header>
      <main id="main" tabIndex={-1}>
        {__PREVIEW__ && <p className="note">Design preview with made-up people and bookings. Try anything, nothing is saved or sent.</p>}
        {denied && <p className="error" role="alert">This page can’t refresh right now. What you see may be out of date.</p>}
        <fieldset className="ad-body" disabled={busy} key={tab + open}>
          {tab === 'Overview' && <Overview db={db} go={go} />}
          {tab === 'Bookings' && <Bookings db={db} run={run} open={open} />}
          {tab === 'Calendar' && <Calendar db={db} go={go} />}
          {tab === 'Applications' && <Applications db={db} run={run} open={open} />}
          {tab === 'Cars' && <CarsAdmin db={db} run={run} />}
          {tab === 'Enquiries' && <Enquiries db={db} />}
          {tab === 'Settings' && <Settings db={db} run={run} />}
          {tab === 'Activity' && <Activity db={db} />}
        </fieldset>
      </main>
      <p className={'ad-toast' + (status?.bad ? ' bad' : '')} role={status?.bad ? 'alert' : 'status'} hidden={!status}>{status?.text}{status?.bad && <button className="link" onClick={() => setStatus(undefined)}>Close</button>}</p>
    </div>
  )
}

function Overview({ db, go }: { db: AdminData; go: Go }) {
  const { packages } = useCatalogue()
  const bookings = db.bookings.filter(b => !b.demo)
  const paid = bookings.filter(b => b.status === 'confirmed' && (b.paid ?? 0) > 0)
  const sum = (k: 'total' | 'paid') => paid.reduce((t, b) => t + (b[k] ?? 0), 0)
  const todo = [
    ...bookings.filter(b => isOpenRequest(b) || balanceDue(b)).map(b => ({ id: b.id, tab: 'Bookings' as Tab, name: b.data.name, status: b.status, at: b.created_at, what: `${showDate(b.date)}, ${carsIn(b, db.cars)[0]?.name ?? 'car removed'}`, due: balanceDue(b) })),
    ...db.cars.filter(c => !c.sample && c.status === 'pending').map(c => ({ id: c.id, tab: 'Applications' as Tab, name: c.name, status: c.status, at: c.created_at, what: `${c.details?.name ?? 'Owner'}, ${c.suburb}`, due: false })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const payouts = paid.filter(b => b.date < perthDate() && b.date >= perthDate(-14))
  const count = (pick: (d: Record<string, any>) => string) => Object.entries(bookings.reduce<Record<string, number>>((t, b) => { const k = pick(b.data); t[k] = (t[k] ?? 0) + 1; return t }, {})).sort((a, b) => b[1] - a[1])
  const spend = db.settings.adSpend ?? 0
  return (
    <>
      <div className="ad-head"><h1>{todo.length ? `${todo.length} ${todo.length === 1 ? 'thing needs' : 'things need'} you` : 'All caught up'}</h1></div>
      {!db.email_log?.some(e => e.status === 'sent') && <p className="note">Alerts aren’t connected, so nobody gets told about new bookings. Check this page morning and night.</p>}
      {todo.length > 0 && <ul className="ad-list">{todo.map(t => (
        <li key={t.id}><button onClick={() => go(t.tab, t.id)}><span className="ad-main"><b>{t.name}</b><span className="fine">{t.what}</span></span>{t.due ? <span className="pill act">Balance due</span> : <Pill status={t.status} />}{!t.due && <span className="ad-wait">{ago(t.at)}</span>}</button></li>
      ))}</ul>}
      {payouts.length > 0 && <section><h2>Owner payouts to check</h2><ul className="ad-list">{payouts.map(b => {
        const prices = carsIn(b, db.cars).map(c => carPrice(b, c, packages))
        return <li key={b.id}><button onClick={() => go('Bookings', b.id)}><span className="ad-main"><b>{carsIn(b, db.cars).map(c => c.name).join(' and ')}</b><span className="fine">Event {showDate(b.date)}, pay by {showDate(payBy(b.date))}</span></span><b>{prices.length && prices.every(p => p != null) ? money(prices.reduce<number>((t, p) => t + ownerPay(p!), 0)) : 'Work out by hand'}</b></button></li>
      })}</ul><p className="fine">Events from the last 14 days. Paid ones stay here, because the booking system doesn’t record payouts yet.</p></section>}
      <section><h2>So far</h2>
        <dl className="ad-stats">{([
          ['Booking requests', bookings.length], ['Paid bookings', paid.length], ['Requests that paid', bookings.length ? Math.round((100 * paid.length) / bookings.length) + '%' : 'None yet'],
          ['Confirmed sales', money(sum('total'))], ['Still owed to you', money(sum('total') - sum('paid'))], ['Ad cost per paid booking', paid.length && spend ? money(Math.round(spend / paid.length)) : 'Not set'],
        ] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      {bookings.length > 0 && <section className="ad-cols">
        <div><h2>Where requests come from</h2><Facts2 rows={count(d => d.utm?.utm_source || 'Direct')} /></div>
        <div><h2>What they’re for</h2><Facts2 rows={count(d => OCCASIONS[d.occasion] ?? 'Other')} /></div>
      </section>}
    </>
  )
}
const Facts2 = ({ rows }: { rows: [string, number][] }) => <dl className="facts">{rows.map(([k, n]) => <div key={k}><dt>{k.replace(/^./, c => c.toUpperCase())}</dt><dd>{n}</dd></div>)}</dl>

const STATES = { booked: 'Booked', held: 'Held', asked: 'Requested', gap: 'Travel gap', shut: 'Blocked', free: 'Open' }
function Calendar({ db, go }: { db: AdminData; go: Go }) {
  const [day, setDay] = useState(perthDate())
  const cars = db.cars.filter(c => !c.sample && c.status === 'approved')
  const move = (n: number) => setDay(new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10))
  const today = db.bookings.filter(b => !b.demo && b.date === day && (isOpenRequest(b) || b.status === 'confirmed')).sort((a, b) => a.start - b.start)
  const base = Date.parse(day + 'T00:00:00Z') / 6e4
  return (
    <>
      <div className="ad-head"><h1>{showDate(day)}</h1><div className="ad-actions">
        <button type="button" className="btn small ghost" onClick={() => move(-1)}>Day before</button>
        <button type="button" className="btn small ghost" onClick={() => move(1)}>Day after</button>
        <Input label="Go to" type="date" value={day} onChange={e => { if (e.target.value) setDay(e.target.value) }} />
      </div></div>
      {cars.length ? <section className="ad-card">
        <div className="ad-hours" aria-hidden="true">{[0, 6, 12, 18].map(h => <span key={h}>{showTime(String(h).padStart(2, '0') + ':00')}</span>)}</div>
        {cars.map(c => {
          const slots = TIMES.map((t, i): keyof typeof STATES => {
            const [from, to] = [base + i * 30, base + i * 30 + 30]
            const b = db.bookings.find(x => [x.data.id, x.data.second].includes(c.id) && x.start < to && from < x.end && (isOpenRequest(x) || x.status === 'confirmed'))
            if (b) return b.status === 'confirmed' ? 'booked' : b.accepted?.includes(c.id) ? 'held' : 'asked'
            if (c.busy?.some(x => x.start < to && from < x.end)) return 'booked'
            if (c.busy?.some(x => x.start - x.buffer < to && from < x.end + x.buffer)) return 'gap'
            return isOpen({ ...c, busy: [], schedule: { ...c.schedule, minimum: .5 } }, day, t, .5) ? 'free' : 'shut'
          })
          const spans = slots.flatMap((s, i) => (i && slots[i - 1] === s ? [] : [`${STATES[s]} from ${showTime(TIMES[i])}`]))
          return <div className="ad-day" key={c.id}><b>{c.name}</b><div role="img" aria-label={`${c.name}: ${spans.join(', ')}`}>{slots.map((s, i) => <i key={i} data-s={s} />)}</div></div>
        })}
        <p className="ad-key">{Object.entries(STATES).map(([k, v]) => <span key={k}><i data-s={k} />{v}</span>)}</p>
      </section> : <p className="note">Approve a car to see its calendar.</p>}
      {today.length ? <ul className="ad-list">{today.map(b => <li key={b.id}><button onClick={() => go('Bookings', b.id)}><span className="ad-main"><b>{b.data.name}</b><span className="fine">{showTime(b.data.time)} to {showTime(b.data.endTime)}, {b.data.suburb}</span></span><Pill status={b.status} /></button></li>)}</ul>
        : <p className="note">Nothing booked for this day.</p>}
      <p className="fine">To block time or change weekly hours, open the car under Cars.</p>
    </>
  )
}
function Enquiries({ db }: { db: AdminData }) {
  // Booking requests are copied into enquiries. Show those only when there is no booking, such as an outside postcode.
  const list = db.enquiries.filter(e => !db.bookings.some(b => b.id === e.data?.reference)).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  return (
    <>
      <div className="ad-head"><h1>Enquiries</h1></div>
      {!list.length && <p className="note">No messages yet. The contact form lands here.</p>}
      {list.map((e, i) => {
        const d = e.data ?? {}
        return <article className="ad-card" key={e.id ?? i}>
          <div className="ad-title"><h2>{d.name}</h2>{d.reference && <span className="pill act">Outside your area</span>}</div>
          <p className="fine">Sent {stamp(e.created_at)}</p>
          {(d.message || d.notes) && <p className="ad-said">{d.message || d.notes}</p>}
          {d.reference && <p>{[d.car, d.date && showDate(d.date), d.address, d.suburb, d.postcode].filter(Boolean).join(', ')}</p>}
          <div className="ad-actions">{d.mobile && <a className="btn small" href={'tel:' + d.mobile}>Call</a>}<a className="btn small" href={`mailto:${d.email}?subject=${encodeURIComponent('Your Garage Club enquiry')}&body=${encodeURIComponent(`Hi ${d.name?.split(' ')[0] ?? 'there'},\n\n`)}`}>Reply by email</a></div>
        </article>
      })}
    </>
  )
}
const FIELDS = [
  ['business', 'Legal business name'], ['abn', 'ABN'], ['email', 'Contact email', 'email'], ['phone', 'Contact phone', 'tel'],
  ['minPost', 'Lowest postcode', 'number'], ['maxPost', 'Highest postcode', 'number'], ['notice', 'Days of notice needed', 'number'], ['adSpend', 'Ad spend so far ($)', 'number'],
  ['analytics', 'Google Analytics ID'], ['pixel', 'Meta Pixel ID'],
] as const
const CHECKS = ['Business details added', 'Terms reviewed', 'Refund policy set', 'WA rules checked', 'Insurance confirmed for each car', 'Email sending tested', 'Deposit process tested', 'Sample cars hidden']
function Settings({ db, run }: { db: AdminData; run: Run }) {
  const { packages } = useCatalogue()
  const s = db.settings as Record<string, any>
  return (
    <>
      <div className="ad-head"><h1>Settings</h1></div>
      <form className="ad-card stack" onSubmit={e => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const data = Object.fromEntries([...FIELDS.map(x => x[0]), 'terms', 'privacy', 'refunds'].map(k => [k, String(f.get(k) ?? '')]))
        run('/api/admin/save', { kind: 'settings', data: { ...data, live_bookings_enabled: !!s.live_bookings_enabled, checks: CHECKS.map((_, i) => f.has('check' + i)) } })
      }}>
        <h3>Business details</h3>
        <p className="fine">Your name, ABN, email and phone show in the footer and terms.</p>
        <div className="ad-rates">{FIELDS.map(([k, label, type = 'text']) => <Input key={k} name={k} label={label} type={type} step={k === 'adSpend' ? '0.01' : undefined} min={type === 'number' ? 0 : undefined} required={type === 'number'} defaultValue={k === 'adSpend' ? (s[k] ?? 0) / 100 : s[k] ?? ''} />)}</div>
        <h3>Before you launch</h3>
        <div className="ad-rates">{CHECKS.map((c, i) => <label className="check" key={c}><input type="checkbox" name={'check' + i} defaultChecked={!!s.checks?.[i]} /><span>{c}</span></label>)}</div>
        <h3>Replace the policies</h3>
        <p className="fine">Leave these blank to use the terms and refund rules already on the site. Anything here replaces that whole page.</p>
        {(['terms', 'privacy', 'refunds'] as const).map(k => <label className="field" key={k}><span>{k[0].toUpperCase() + k.slice(1)}</span><textarea className="control" name={k} rows={3} maxLength={25000} defaultValue={s[k] ?? ''} /></label>)}
        <div><button className="btn">Save settings</button></div>
      </form>
      <section><h2>Package names and sample prices</h2><p className="fine">These prices only apply to sample cars. Each real car uses its own prices, set under Cars.</p></section>
      {packages.map(p => <form key={p.id} className="ad-card stack" onSubmit={e => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        run('/api/admin/save', { kind: 'package', id: p.id, data: { id: p.id, name: f.get('name'), description: f.get('description'), rates: f.getAll('rate') } })
      }}>
        <h3>{p.name}</h3>
        <Input label="Name" name="name" required defaultValue={p.name} />
        <Input label="Description" name="description" required defaultValue={p.description} />
        <div className="ad-rates">{['1 hour (leave blank)', '2 hours', '3 hours', 'Other 4+ hours', 'Half day, 4 hrs', 'Full day, 8 hrs'].map((l, i) => <Input key={l} label={l} name="rate" type="number" min="1" step="0.01" placeholder="By quote" defaultValue={p.rates[i] == null ? '' : p.rates[i]! / 100} />)}</div>
        <div><button className="btn">Save {p.name}</button></div>
      </form>)}
    </>
  )
}
function Activity({ db }: { db: AdminData }) {
  const list = [...(db.activity ?? []), ...(db.booking_events ?? []), ...(db.email_log ?? [])].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 200)
  const about = (e: Entry) => [e.channel, e.status, e.booking_id, ...Object.values(e.data ?? {})].filter(v => typeof v === 'string' && v && v !== e.event).slice(0, 4).join(', ')
  return (
    <>
      <div className="ad-head"><h1>Activity</h1></div>
      {!list.length && <p className="note">Nothing has happened yet.</p>}
      <ul className="ad-list">{list.map((e, i) => <li key={i}><div><span className="ad-main"><b>{String(e.subject || e.event || e.action || e.status || 'Update').replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())}</b><span className="fine">{about(e)}</span></span><span className="fine">{stamp(e.created_at)}</span></div></li>)}</ul>
    </>
  )
}

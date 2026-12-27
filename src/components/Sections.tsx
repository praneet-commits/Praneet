import { useState } from 'react'
import { Link } from 'react-router-dom'
import fastback from '../assets/fastback.webp'
import { api, utm } from '../lib/api'
import { OCCASION_COPY, QUESTIONS, STEPS } from '../lib/content'
import { enquirySchema, firstIssue } from '../lib/schemas'
import { Input, Trap } from './Fields'

export const Occasions = () => (
  <section className="occasions">
    <div className="wrap">
      <h2>What are you celebrating?</h2>
      <ul>
        {Object.entries(OCCASION_COPY).map(([k, o]) => <li key={k}><Link to={'/occasions/' + k}><b>{o.plural}</b><span>{o.title}</span></Link></li>)}
      </ul>
    </div>
  </section>
)
export const Steps = ({ page = false }) => {
  const H = page ? 'h1' : 'h2'
  return (
    <section className="wrap section steps">
      <H className="big">{page ? 'How it works' : 'Three steps, nothing to pay today'}</H>
      <ol>{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
    </section>
  )
}
export const OwnerCall = () => (
  <section className="owner">
    <img src={fastback} alt="" loading="lazy" />
    <div className="wrap">
      <h2 className="big">Put your car to work</h2>
      <p>It costs you money sitting in the garage. Turn it into a source of income. You set the price, choose the dates and do the driving.</p>
      <Link className="btn white" to="/list-your-car">List your car</Link>
    </div>
  </section>
)
export function Faq({ occasion, page = false }: { occasion?: string; page?: boolean }) {
  const H = page ? 'h1' : 'h2'
  const items = [
    ...(occasion ? [[`How do I plan my ${occasion.toLowerCase()} photos?`, 'Allow time for setup and check the parking space and access with your venue. Include your shot list and timings in your notes.'] as const] : []),
    ...QUESTIONS,
  ]
  return (
    <section className="wrap section faq">
      <H className="big">{page ? 'Questions' : 'Good to know'}</H>
      <div>{items.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
    </section>
  )
}
export function Enquiry() {
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle')
  const [error, setError] = useState('')
  if (state === 'sent') return <p className="done" role="status">Enquiry sent. We’ll reply by email.</p>
  return (
    <form className="stack" onSubmit={async e => {
      e.preventDefault()
      setError('')
      try {
        const body = enquirySchema.parse({ ...Object.fromEntries(new FormData(e.currentTarget)), utm })
        setState('busy')
        await api('/api/enquiries', body)
        setState('sent')
      } catch (x) { setError(firstIssue(x)); setState('idle') }
    }}>
      <Trap />
      <Input label="Name" name="name" required minLength={2} autoComplete="name" />
      <Input label="Email" name="email" type="email" required autoComplete="email" />
      <label className="field"><span>Message</span><textarea className="control" name="message" required minLength={5} rows={5} placeholder="Your date, suburb and the kind of car you have in mind" /></label>
      <p className="error" role="alert">{error}</p>
      <button className="btn" disabled={state === 'busy'}>{state === 'busy' ? 'Sending' : 'Send enquiry'}</button>
    </form>
  )
}

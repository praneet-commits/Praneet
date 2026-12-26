import { Link } from 'react-router-dom'
import { useCatalogue } from '../App'
import { Packages } from '../components/Packages'
import { Enquiry, Faq, Steps } from '../components/Sections'

export const HowItWorks = () => <><Steps page /><Packages /></>
export const Questions = () => (
  <><Faq page /><div className="wrap ask"><p>Still not sure?</p><Link className="btn ghost" to="/contact">Contact us</Link></div></>
)
export function Contact() {
  const { settings: s } = useCatalogue()
  return (
    <div className="wrap page split">
      <div>
        <h1 className="big">Contact us</h1>
        <p className="lede">Ask about a date, a venue outside Perth, or a car you’d love to see listed.</p>
        {s.email && <p><a className="link" href={'mailto:' + s.email}>{s.email}</a></p>}
        {s.phone && <p><a className="link" href={'tel:' + s.phone.replace(/\s/g, '')}>{s.phone}</a></p>}
      </div>
      <Enquiry />
    </div>
  )
}
export function Policy({ name }: { name: 'terms' | 'privacy' | 'refunds' }) {
  const { settings } = useCatalogue()
  const full = settings[name]
  return (
    <div className="wrap page narrow policy">
      <h1 className="big">{name[0].toUpperCase() + name.slice(1)}</h1>
      {name === 'privacy'
        ? <p>Garage Club stores the details you submit to review your request or car listing and contact you. Approved listing details, customer rates and photos become public. Owner contact details, registration and preferred payout remain private. Use the <Link className="link" to="/contact">contact form</Link> to request correction or removal. Do not submit payment details.</p>
        : !settings.live_bookings_enabled && <p>This site takes booking requests only. No payment is taken here, and no booking is confirmed until we contact you.</p>}
      {full ? full.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <p className="note">This is a draft. The full {name === 'refunds' ? 'refund policy' : name === 'terms' ? 'terms are' : 'privacy policy'}{name === 'terms' ? '' : ' is'} still being reviewed.</p>}
    </div>
  )
}
export const NotFound = () => (
  <div className="wrap page status"><h1 className="big">This page is not here</h1><p>The car may have been taken off the site, or the link is old.</p><Link className="btn" to="/cars">See all cars</Link></div>
)

import { Link } from 'react-router-dom'
import logo from '../assets/logo-light.webp'
import { useCatalogue } from '../App'
import { OCCASION_COPY } from '../lib/content'

export function Footer() {
  const { settings: s } = useCatalogue()
  const contact = [s.business, s.abn && `ABN ${s.abn}`].filter(Boolean)
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <img src={logo} width="216" height="42" alt="Garage Club" />
            <p>Perth, Western Australia</p>
            {contact.map(c => <p key={c as string}>{c}</p>)}
            {s.email && <p><a href={'mailto:' + s.email}>{s.email}</a></p>}
            {s.phone && <p><a href={'tel:' + s.phone.replace(/\s/g, '')}>{s.phone}</a></p>}
          </div>
          <nav aria-label="Book">
            <h2>Book</h2>
            <Link to="/cars">Cars</Link><Link to="/#packages">Packages</Link>
            <Link to="/how-it-works">How it works</Link><Link to="/questions">Questions</Link>
          </nav>
          <nav aria-label="Occasions">
            <h2>Occasions</h2>
            {Object.entries(OCCASION_COPY).map(([k, o]) => <Link key={k} to={'/occasions/' + k}>{o.plural}</Link>)}
          </nav>
          <nav aria-label="Garage Club">
            <h2>Garage Club</h2>
            <Link to="/list-your-car">Earn from your car</Link><Link to="/contact">Contact</Link>
            {!__PREVIEW__ && <a href="/admin">Admin</a>}
          </nav>
        </div>
        <div className="foot-end">
          <Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/refunds">Refunds</Link>
        </div>
      </div>
    </footer>
  )
}

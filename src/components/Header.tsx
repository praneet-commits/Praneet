import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo-dark.webp'
import { OCCASION_COPY } from '../lib/content'

export function Header() {
  const [menu, setMenu] = useState(false)
  const [drop, setDrop] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { pathname, hash } = useLocation()
  useEffect(() => { setMenu(false); setDrop(false) }, [pathname, hash])
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setDrop(false) }
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [])
  return (
    <header className="site-header" onKeyDown={e => { if (e.key === 'Escape') { setMenu(false); setDrop(false) } }}>
      <div className="wrap bar">
        <Link to="/" className="brand"><img src={logo} width="180" height="35" alt="Garage Club home" /></Link>
        <button className="menu-button" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>
          {menu ? 'Close' : 'Menu'}
        </button>
        <nav id="nav" className={menu ? 'open' : ''} aria-label="Main">
          <NavLink to="/cars">Cars</NavLink>
          <div className="drop" ref={box} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setDrop(false) }}>
            <button aria-expanded={drop} onClick={() => setDrop(!drop)}>Occasions<Chevron /></button>
            <div className="drop-panel" hidden={!drop}>
              {Object.entries(OCCASION_COPY).map(([k, o]) => <Link key={k} to={'/occasions/' + k} onClick={() => setDrop(false)}>{o.plural}</Link>)}
            </div>
          </div>
          <NavLink to="/how-it-works">How it works</NavLink>
          <Link to="/#packages">Packages</Link>
          <NavLink to="/questions">Questions</NavLink>
          <Link to="/list-your-car" className="btn small">Earn from your car</Link>
        </nav>
      </div>
    </header>
  )
}
export const Chevron = () => (
  <svg className="chev" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

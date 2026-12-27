import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { CookieChoice } from './components/CookieChoice'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { loadCatalogue } from './lib/api'
import { OCCASION_COPY } from './lib/content'
import type { Catalogue } from './lib/types'
import { CarPage } from './pages/Car'
import { Cars } from './pages/Cars'
import { Home } from './pages/Home'
import { ListYourCar } from './pages/ListYourCar'
import { Occasion } from './pages/Occasion'
import { Contact, HowItWorks, NotFound, Policy, Questions } from './pages/Simple'

const Admin = lazy(() => import('./admin/Admin'))
const TITLES: Record<string, string> = {
  admin: 'Admin', '': 'Cool cars for big moments', cars: 'Cars to book', 'how-it-works': 'How it works', questions: 'Questions',
  contact: 'Contact', 'list-your-car': 'Earn from your car', terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds',
}
const Context = createContext<Catalogue>(null!)
export const useCatalogue = () => useContext(Context)

export function App() {
  const [data, setData] = useState<Catalogue>()
  const [error, setError] = useState('')
  const { pathname, hash } = useLocation()

  const load = useCallback(() => {
    loadCatalogue().then(d => { setData(d); setError('') }).catch(e => setError(e.message))
  }, [])
  useEffect(() => {
    load()
    const refresh = () => { if (!document.hidden) load() }
    addEventListener('focus', refresh)
    const timer = setInterval(refresh, 60_000)
    return () => { removeEventListener('focus', refresh); clearInterval(timer) }
  }, [load])

  const ready = !!data
  useEffect(() => {
    const [, area, id] = pathname.split('/')
    const name = area === 'cars' && id
      ? data?.cars.find(c => c.id === id)?.name
      : area === 'occasions' ? OCCASION_COPY[id] && `Cars for ${OCCASION_COPY[id].plural.toLowerCase()}` : TITLES[area]
    document.title = `${name ?? 'Page not found'} | Garage Club Perth`
  }, [pathname, data])
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else scrollTo(0, 0)
  }, [pathname, hash, ready])

  if (!data) return (
    <main className="wrap page status">
      {error
        ? <><h1>Garage Club did not load</h1><p>{error}</p><button className="btn" onClick={load}>Try again</button></>
        : <p role="status">Opening Garage Club</p>}
    </main>
  )
  if (/^\/admin\/?$/.test(pathname)) return (
    <Context value={data}><Suspense fallback={<main className="wrap page status"><p role="status">Opening admin</p></main>}><Admin reload={load} /></Suspense></Context>
  )
  return (
    <Context value={data}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/cars/:id" element={<CarPage key={pathname} />} />
          <Route path="/occasions/:slug" element={<Occasion />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/questions" element={<Questions />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/list-your-car" element={<ListYourCar />} />
          {(['terms', 'privacy', 'refunds'] as const).map(p =>
            <Route key={p} path={'/' + p} element={<Policy name={p} />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <CookieChoice />
    </Context>
  )
}

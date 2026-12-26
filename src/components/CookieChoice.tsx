import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCatalogue } from '../App'

const read = () => { try { return localStorage.tracking as string | undefined } catch { return undefined } }
const loadScript = (src: string) => {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

/** Google Analytics and Meta Pixel load only after the visitor accepts. */
export function CookieChoice() {
  const { settings: s } = useCatalogue()
  const [choice, setChoice] = useState(read)
  const { pathname } = useLocation()
  useEffect(() => {
    if (choice !== 'yes' || __PREVIEW__) return
    if (s.analytics && !window.gtag) {
      window.dataLayer = window.dataLayer || []
      window.gtag = function () { window.dataLayer!.push(arguments) }
      window.gtag('js', new Date())
      window.gtag('config', s.analytics, { send_page_view: false })
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + s.analytics)
    }
    if (s.pixel && !window.fbq) {
      const q: any = (...a: unknown[]) => (q.callMethod ? q.callMethod(...a) : q.queue.push(a))
      Object.assign(q, { queue: [], version: '2.0', loaded: true, push: q })
      window.fbq = window._fbq = q
      q('init', s.pixel)
      loadScript('https://connect.facebook.net/en_US/fbevents.js')
    }
    window.gtag?.('event', 'page_view')
    window.fbq?.('track', 'PageView')
  }, [choice, pathname, s.analytics, s.pixel])
  if (choice || (!s.analytics && !s.pixel)) return null
  const pick = (v: string) => { try { localStorage.tracking = v } catch { /* storage blocked */ } setChoice(v) }
  return (
    <aside className="cookies" aria-label="Cookies">
      <p>Allow analytics and advertising cookies?</p>
      <button className="btn small" onClick={() => pick('yes')}>Allow</button>
      <button className="btn small ghost" onClick={() => pick('no')}>Decline</button>
    </aside>
  )
}

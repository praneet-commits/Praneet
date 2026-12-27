import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useCatalogue } from '../App'
import { BookingForm } from '../components/BookingForm'
import { track } from '../lib/api'
import { lowestPrice } from '../lib/availability'
import { describe, OCCASIONS, price } from '../lib/format'
import { NotFound } from './Simple'

export function CarPage() {
  const { id } = useParams()
  const { cars, packages } = useCatalogue()
  const [params] = useSearchParams()
  const car = cars.find(c => c.id === id)
  const strip = useRef<HTMLDivElement>(null)
  const [shot, setShot] = useState(0)
  const booking = useRef<HTMLDivElement>(null)
  const [bar, setBar] = useState(false)
  const known = !!car
  useEffect(() => {
    if (!booking.current) return
    const seen = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top > 0))
    seen.observe(booking.current)
    return () => seen.disconnect()
  }, [known])
  useEffect(() => { if (known) track('car viewed', { id }) }, [id, known])
  if (!car) return <NotFound />
  const from = lowestPrice(packages, [car])
  const back = new URLSearchParams(params)
  if (back.get('flexible')) for (const k of ['flexible', 'hours', 'slot']) back.delete(k)
  const show = (i: number) => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const list = car.occasions.map(o => OCCASIONS[o]?.toLowerCase()).filter(Boolean)
  return (
    <div className="wrap page car-page">
      <Link className="link back" to={'/cars?' + back}>All cars</Link>
      <div className="car-columns">
        <div>
          <div className="gallery">
            <div className="strip" ref={strip} tabIndex={0} role="group" aria-label={`${car.name} photos`}
              onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(shot + (e.key === 'ArrowRight' ? 1 : -1)) } }}
              onScroll={e => setShot(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
              {car.photos.map((p, i) => <img key={p} src={p} alt={`${car.name}, photo ${i + 1} of ${car.photos.length}`} />)}
            </div>
            {car.photos.length > 1 && (
              <div className="thumbs">
                {car.photos.map((p, i) => <button key={p} aria-label={`Show photo ${i + 1}`} aria-pressed={i === shot} onClick={() => show(i)}><img src={p} alt="" /></button>)}
              </div>
            )}
          </div>
          <h1 className="big">{car.name}</h1>
          <p className="lede">{describe(car)}.</p>
          {car.story.trim().length > 20 && <p className="story">{car.story}</p>}
          <dl className="facts">
            <div><dt>Style</dt><dd>{car.style}</dd></div>
            <div><dt>Good for</dt><dd>{list.join(', ').replace(/^./, c => c.toUpperCase())}</dd></div>
            <div><dt>Who drives</dt><dd>Only the owner. They bring the car to you and stay with it.</dd></div>
            <div><dt>Passengers</dt><dd>At the owner’s discretion. Ask in your request.</dd></div>
            <div><dt>Payment</dt><dd>Nothing now. We arrange it with you once the date is confirmed.</dd></div>
          </dl>
        </div>
        <div className="booking" ref={booking}><BookingForm car={car} /></div>
      </div>
      {bar && (
        <div className="book-bar">
          <span>{from == null ? <b>By quote</b> : <>From <b>{price(from)}</b></>}</span>
          <button className="btn small" onClick={() => booking.current?.scrollIntoView({ block: 'start' })}>Check dates</button>
        </div>
      )}
    </div>
  )
}

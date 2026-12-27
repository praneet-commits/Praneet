import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCatalogue } from '../App'
import { CarGrid } from '../components/CarCard'
import { DatePicker } from '../components/DatePicker'
import { Select } from '../components/Fields'
import { Garage } from '../components/Garage'
import { Packages } from '../components/Packages'
import { Faq, Occasions, OwnerCall, Steps } from '../components/Sections'
import { lowestPrice, pooledRates, ratesFor, slotsFor } from '../lib/availability'
import { describe, durationLabel, OCCASIONS, price, toQuery } from '../lib/format'
import type { Filters } from '../lib/types'

export function Home() {
  const { cars, packages, settings } = useCatalogue()
  const go = useNavigate()
  const [f, setF] = useState<Filters>({})
  const set = (k: keyof Filters) => (v: string) => setF(x => ({ ...x, [k]: v }))
  const slots = slotsFor(pooledRates(cars, packages[0]))
  const from = lowestPrice(packages, cars)
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Cool cars for big moments.</h1>
          <p>Book a standout car in Perth and the owner drives it to you.{from != null && ` From ${price(from)}.`}</p>
        </div>
        <Garage />
        <form className="finder" onSubmit={e => { e.preventDefault(); go('/cars?' + toQuery({ ...f, package: '1' })) }}>
          <Select label="Occasion" value={f.occasion ?? ''} onChange={set('occasion')} empty="Any occasion" options={Object.entries(OCCASIONS)} />
          <DatePicker value={f.date} onChange={set('date')} notice={settings.notice} />
          <Select label="Duration" value={f.slot ?? ''} onChange={set('slot')} empty="Any duration" options={slots.map(s => [s, durationLabel(s)] as const)} />
          <button className="btn">Find cars</button>
        </form>
      </section>

      {cars.length === 1 ? <Feature /> : (
        <section className="wrap section">
          <div className="between"><h2 className="big">In the garage</h2><Link className="btn ghost small" to="/cars">See all cars</Link></div>
          <CarGrid cars={cars.slice(0, 6)} />
        </section>
      )}
      <Occasions />
      <Steps />
      <Packages />
      <OwnerCall />
      <Faq />
    </>
  )
}

/** With a single car on the books, it gets the whole stage instead of one tile in an empty grid. */
function Feature() {
  const { cars: [car], packages } = useCatalogue()
  const rates = ratesFor(car, packages[0]).map((r, i) => [i + 1, r] as const).filter(([, r]) => r != null)
  return (
    <section className="feature">
      <img src={car.photos[0]} alt={`${car.colour} ${car.name} from the side`} loading="lazy" />
      <div className="wrap feature-body">
        <div>
          <h2 className="big">{car.name}</h2>
          <p>{describe(car)}.</p>
          <Link className="btn" to={'/cars/' + car.id}>Check dates</Link>
        </div>
        <ul className="rates">
          {rates.map(([slot, r]) => <li key={slot}><Link to={`/cars/${car.id}?slot=${slot}`}><b>{price(r)}</b><span>{durationLabel(slot)}</span></Link></li>)}
        </ul>
      </div>
    </section>
  )
}

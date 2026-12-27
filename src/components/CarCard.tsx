import { Link } from 'react-router-dom'
import { useCatalogue } from '../App'
import { distance, hoursFor, lowestPrice, openTimes, packageFrom, quote, withDuration } from '../lib/availability'
import { describe, price, showTime, toQuery } from '../lib/format'
import type { Car, Filters } from '../lib/types'

/** One car gets the full width. More cars share a grid. The parent sets which. */
export function CarCard({ car, filters }: { car: Car; filters?: Filters }) {
  const { cars, packages, settings } = useCatalogue()
  const f = withDuration(car, filters ?? {})
  const cost = filters ? quote(car, packages, filters) : lowestPrice(packages, [car])
  const pack = packages.find(p => p.id === Number(filters?.package || 1)) ?? packages[0]
  const guide = cost == null ? packageFrom(pack, [car]) : null
  const km = filters?.suburb ? distance(car.suburb, filters.suburb) : null
  const times = filters?.date && !filters.time ? openTimes(car, cars, filters, settings) : []
  const query = filters ? toQuery(filters.slot ? filters : { ...f, flexible: '1' }) : ''
  const hours = hoursFor(f)
  return (
    <Link to={`/cars/${car.id}${query && '?' + query}`} className="car-card">
      <img src={car.photos[0]} alt={`${car.year} ${car.name}, ${car.colour.toLowerCase()}`} loading="lazy" />
      <div className="car-info">
        <h3>{car.name}</h3>
        <p>{describe(car)}{km == null ? '' : `, about ${km} km from your event`}</p>
        <p className="car-price">
          {filters
            ? guide != null
              ? <>{pack.name} from <b>{price(guide)}</b></>
              : <><b>{price(cost)}</b> {cost == null ? 'for this package' : `for ${hours} ${hours === 1 ? 'hour' : 'hours'}`}</>
            : cost == null ? <b>By quote</b> : <>From <b>{price(cost)}</b></>}
        </p>
        {times.length > 0 && <p>{times.length} start times, {showTime(times[0])} to {showTime(times.at(-1)!)}</p>}
        {filters?.date && <p>{car.schedule.review === 'preapproved' ? 'Open on the owner’s calendar' : 'We confirm the date with the owner'}</p>}
      </div>
    </Link>
  )
}
export const CarGrid = ({ cars, filters }: { cars: Car[]; filters?: Filters }) => (
  <div className={'car-grid' + (cars.length === 1 ? ' solo' : cars.length === 2 ? ' duo' : '')}>
    {cars.map(c => <CarCard key={c.id} car={c} filters={filters} />)}
  </div>
)

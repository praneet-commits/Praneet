import { Link } from 'react-router-dom'
import { useCatalogue } from '../App'
import { lowestPrice } from '../lib/availability'
import { INCLUDED } from '../lib/content'
import { price } from '../lib/format'

export function Packages({ only, occasion = '' }: { only?: number; occasion?: string }) {
  const { packages, cars } = useCatalogue()
  const list = only ? packages.filter(p => p.id === only) : packages
  const rows: [string, (id: number) => string][] = [
    ['Cars', id => String(packages.find(p => p.id === id)?.cars ?? 1)],
    ['Crew', id => INCLUDED[id]?.crew ?? ''],
    ['Photos', id => INCLUDED[id]?.photos ?? ''],
    ['Reels', id => INCLUDED[id]?.reels ?? ''],
  ]
  return (
    <section className="wrap section" id="packages">
      <h2 className="big">{only ? 'The package we suggest' : 'Just the car, or the whole shoot'}</h2>
      <div className={'packs' + (only ? ' one' : '')}>
        {list.map(p => {
          const from = lowestPrice([p], cars)
          const short = p.cars > cars.length
          return (
            <article key={p.id} className={p.id === 2 && !only ? 'pick' : ''}>
              <h3>{p.name}</h3>
              <p className="pack-price">{from == null ? 'By quote' : 'From ' + price(from)}</p>
              <p className="pack-note">{short ? 'Needs a second car. Ask us what is coming.' : p.id === 2 ? 'Best for most occasions' : p.id === 1 ? 'The car and its owner' : 'Two cars, full crew'}</p>
              <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v(p.id) === 'None' ? 'none' : ''}>{v(p.id)}</dd></div>)}</dl>
              {short
                ? <Link className="btn ghost" to="/contact">Ask about {p.name}</Link>
                : <Link className="btn" to={`/cars?package=${p.id}${occasion && '&occasion=' + occasion}`}>Choose {p.name}</Link>}
            </article>
          )
        })}
      </div>
    </section>
  )
}

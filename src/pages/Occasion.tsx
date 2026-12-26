import { Link, useParams } from 'react-router-dom'
import { useCatalogue } from '../App'
import { CarGrid } from '../components/CarCard'
import { Packages } from '../components/Packages'
import { Enquiry, Faq } from '../components/Sections'
import { OCCASION_COPY } from '../lib/content'
import { OCCASIONS } from '../lib/format'
import { NotFound } from './Simple'

export function Occasion() {
  const { slug = '' } = useParams()
  const { cars } = useCatalogue()
  const o = OCCASION_COPY[slug]
  if (!o) return <NotFound />
  const some = cars.filter(c => c.occasions.includes(slug))
  return (
    <>
      <section className="occasion-top">
        <div className="wrap">
          <h1>{o.title}</h1>
          <p>The owner brings the car to you and stays with it. Only the owner drives.</p>
          <Link className="btn white" to={'/cars?occasion=' + slug}>Check your date</Link>
        </div>
      </section>
      <section className="wrap section">
        <h2 className="big">Cars for {o.plural.toLowerCase()}</h2>
        {some.length ? <CarGrid cars={some} filters={{ occasion: slug }} /> : <div className="narrow"><p>No cars are listed for this yet. Tell us what you want and we’ll look.</p><Enquiry /></div>}
      </section>
      <Packages only={o.pack} occasion={slug} />
      <Faq occasion={OCCASIONS[slug]} />
    </>
  )
}

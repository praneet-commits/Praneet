// Saved copy of the live catalogue, used only by `npm run build:preview`. Number plates are masked.
import snapshot from './snapshot.json'
import p0 from './listing-0.webp'
import p1 from './listing-1.webp'
import p2 from './listing-2.webp'
import p3 from './listing-3.webp'
import p4 from './listing-4.webp'
import { guideFor } from '../lib/format'
import type { Catalogue } from '../lib/types'

const photos = [p3, p4, p1, p0, p2]
export const catalogue = {
  ...snapshot,
  // Sample rates from the guide prices, until the same prices are set in admin.
  cars: snapshot.cars.map(c => ({
    ...c,
    photos,
    public_rates: [1, 2, 3].map(id => guideFor(c.style, id).map(r => (r == null ? null : r * 100))),
  })),
} as unknown as Catalogue

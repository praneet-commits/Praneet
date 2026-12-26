// Saved copy of the live catalogue, used only by `npm run build:preview`. Number plates are masked.
import snapshot from './snapshot.json'
import p0 from './listing-0.webp'
import p1 from './listing-1.webp'
import p2 from './listing-2.webp'
import p3 from './listing-3.webp'
import p4 from './listing-4.webp'
import type { Catalogue } from '../lib/types'

const photos = [p3, p4, p1, p0, p2]
export const catalogue = {
  ...snapshot,
  cars: snapshot.cars.map(c => ({ ...c, photos })),
} as unknown as Catalogue

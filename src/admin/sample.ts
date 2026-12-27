// Made up people and bookings for the design preview. Changes last until the page reloads.
import mustang from '../assets/fastback.webp'
import { catalogue } from '../data/preview'
import { guideFor, perthDate } from '../lib/format'
import type { AdminCar, AdminData, Booking } from './types'

const minutes = (d: string, h: number) => Date.parse(d + 'T00:00:00Z') / 6e4 + h * 60
const before = (hours: number) => new Date(Date.now() - hours * 36e5).toISOString()
const rates = (style: string) => [1, 2, 3].map(id => guideFor(style, id).map(r => (r == null ? null : r * 100)))
const maserati = catalogue.cars[0]
const person = (name: string, n: string) => ({ name, email: name.split(' ')[0].toLowerCase() + '@example.com', mobile: '0491570' + n })
const listed: AdminCar = {
  ...maserati, status: 'approved', insurance: 'confirmed', checked: perthDate(-20), note: 'Sample note: policy seen', created_at: before(700),
  details: { ...person('Sample Owner', '006'), suburb: maserati.suburb, make: 'Maserati', model: 'Quattroporte', year: 2006, registration: 'SAMPLE1', value: 4500000 },
}
const applied: AdminCar = {
  ...maserati, id: 'sample-mustang', name: 'Ford Mustang Fastback', make: 'Ford', year: 1967, colour: 'Black', style: 'Muscle', suburb: 'Fremantle',
  story: 'Fully restored, used for weekend shows.', occasions: ['weddings', 'content-shoots', 'brand-shoots'], photos: [mustang], public_rates: rates('Muscle'),
  blocked: [perthDate(12)], busy: [], status: 'pending', insurance: 'not_checked', checked: null, note: '', created_at: before(19),
  details: { ...person('Jordan Example', '156'), suburb: 'Fremantle', make: 'Ford', model: 'Mustang Fastback', year: 1967, registration: 'SAMPLE2', value: 14000000 },
}
const booking = (id: string, status: string, day: number, from: number, hours: number, age: number, data: object, more: Partial<Booking> = {}): Booking => {
  const date = perthDate(day)
  const t = (h: number) => String(h).padStart(2, '0') + ':00'
  return {
    id, status, date, start: minutes(date, from), end: minutes(date, from + hours), accepted: [], paid: 0, total: 0, created_at: before(age), ...more,
    data: { id: maserati.id, time: t(from), endTime: t(from + hours), duration: hours === 4 ? 'Half day' : hours === 8 ? 'Full day' : hours + ' hours', package: 'Arrive', packageId: 1, notes: '', utm: {}, ...data },
  }
}
const db: AdminData = {
  settings: { ...catalogue.settings, adSpend: 0, checks: Array(8).fill(false) },
  cars: [listed, applied],
  bookings: [
    booking('GC-SAMPLE1', 'requested', 16, 10, 4, 5, { ...person('Alex Example', '157'), occasion: 'content-shoots', address: '1 Sample Street', suburb: 'Northbridge', postcode: '6003', price: '$790', notes: 'Two models and our own camera crew. Undercover parking if it rains.', utm: { utm_source: 'instagram' } }),
    booking('GC-SAMPLE2', 'accepted', 24, 14, 3, 30, { ...person('Sam Example', '158'), occasion: 'weddings', address: '2 Sample Road', suburb: 'Swan View', postcode: '6056', price: '$1,490', package: 'Arrive and Shoot', packageId: 2, notes: 'Photos from 2 pm, before the ceremony.', utm: { utm_source: 'google' } }, { accepted: [maserati.id], expires: before(-18) }),
    booking('GC-SAMPLE3', 'confirmed', 5, 15, 2, 260, { ...person('Taylor Example', '159'), occasion: 'birthdays', address: '3 Sample Way', suburb: 'Scarborough', postcode: '6019', price: '$550' }, { accepted: [maserati.id], total: 55000, paid: 27500, invoice: 'INV-SAMPLE-1' }),
    booking('GC-SAMPLE4', 'confirmed', -1, 9, 4, 500, { ...person('Casey Example', '110'), occasion: 'brand-shoots', address: '4 Sample Lane', suburb: 'Perth', postcode: '6000', price: '$790', utm: { utm_source: 'instagram' } }, { accepted: [maserati.id], total: 79000, paid: 79000, invoice: 'INV-SAMPLE-2' }),
  ],
  enquiries: [{ id: 'e1', created_at: before(8), data: { name: 'Morgan Example', email: 'morgan@example.com', message: 'Do you have anything from the 60s for a shoot in Margaret River?' } }],
  activity: [{ id: 'a1', created_at: before(19), event: 'Application received', data: { car: 'Ford Mustang Fastback' } }],
  booking_events: [{ id: 'b1', created_at: before(5), event: 'Booking requested', data: { reference: 'GC-SAMPLE1' } }],
  email_log: [],
}
const log = (event: string, about: string) => db.activity!.unshift({ id: String(Math.random()), created_at: new Date().toISOString(), event, data: { about } })

export function sample(path: string, body?: any) {
  if (path === '/api/admin/car') {
    db.cars = db.cars.map(c => (c.id === body.id ? { ...c, ...body } : c))
    log('Listing saved', body.name)
  }
  if (path === '/api/admin/save' && body.kind === 'settings') Object.assign(db.settings, body.data, { adSpend: Number(body.data.adSpend) * 100 })
  if (path === '/api/admin/calendar') {
    const b = db.bookings.find(x => x.id === body.ref)
    if (body.action === 'link') return { key: 'sample-link-not-real' }
    if (body.action === 'schedule') db.cars = db.cars.map(c => c.id !== body.carId ? c : {
      ...c, schedule: body.schedule, ...(body.rates && { public_rates: body.rates.map((r: string[]) => r.map(x => (x === '' ? null : Math.round(Number(x) * 100)))) }),
    })
    if (b && body.action === 'accept') Object.assign(b, { status: 'accepted', accepted: [body.carId], expires: before(-24) })
    if (b && body.action === 'decline') b.status = 'declined'
    if (b && body.action === 'cancel') b.status = 'cancelled'
    if (b && body.action === 'confirm') Object.assign(b, { status: 'confirmed', total: Math.round(body.total * 100), paid: Math.round(body.paid * 100), invoice: body.invoice })
    if (b) log('Booking ' + b.status, b.id)
  }
  return structuredClone(path === '/api/admin' ? db : { ok: true })
}

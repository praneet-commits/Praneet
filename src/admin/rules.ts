import { OWNER_SHARE, PAYOUT_DAYS } from '../lib/legal'
import { perthDate } from '../lib/format'
import type { Package } from '../lib/types'
import type { AdminCar, Booking } from './types'

export const isOpenRequest = (b: Booking) => ['requested', 'partly accepted', 'accepted'].includes(b.status)
export const balanceDue = (b: Booking) =>
  b.status === 'confirmed' && (b.paid ?? 0) < (b.total ?? 0) && b.date <= perthDate(7)
export const carsIn = (b: Booking, cars: AdminCar[]) =>
  [b.data.id, b.data.second].map(id => cars.find(c => c.id === id)).filter((c): c is AdminCar => !!c)

const cents = (s: unknown) => {
  const n = Number(String(s ?? '').replace(/[$,\s]/g, ''))
  return n > 0 ? Math.round(n * 100) : null
}
/** The owner's own price for the time booked, before any crew. Null when there is no rate to go by. */
export function carPrice(b: Booking, car: AdminCar, packages: Package[]) {
  const pack = Number(b.data.packageId) || packages.find(p => p.name === b.data.package)?.id || 1
  if (pack === 1 && (b.total || cents(b.data.price))) return b.total || cents(b.data.price)
  const r = car.public_rates?.[0] ?? []
  const hours = (b.end - b.start) / 60
  return (hours === 2 ? r[1] : hours === 3 ? r[2] : hours === 4 ? r[4] ?? r[3] : hours === 8 ? r[5] : null) ?? null
}
export const ownerPay = (price: number) => Math.round((price * OWNER_SHARE) / 100)
/** Business days after the event. Public holidays are not counted for you. */
export function payBy(date: string, days = PAYOUT_DAYS) {
  const d = new Date(date + 'T00:00:00Z')
  for (let left = days; left > 0;) {
    d.setUTCDate(d.getUTCDate() + 1)
    if (d.getUTCDay() % 6) left--
  }
  return d.toISOString().slice(0, 10)
}
export function ago(created: string, now = Date.now()) {
  const m = Math.max(0, Math.round((now - Date.parse(created)) / 6e4))
  if (!Number.isFinite(m)) return ''
  const [n, unit] = m < 60 ? [m, 'minute'] : m < 2880 ? [Math.round(m / 60), 'hour'] : [Math.round(m / 1440), 'day']
  return `${n} ${unit}${n === 1 ? '' : 's'}`
}
export const stamp = (s: string) =>
  new Date(s).toLocaleString('en-AU', { timeZone: 'Australia/Perth', dateStyle: 'medium', timeStyle: 'short' })

import suburbs from '../data/suburbs.json'
import { MIN_HOURS, PACKAGE_FROM, SLOT_HOURS, isDate, lastDate, perthDate } from './format'
import type { Car, Filters, Package, Rates, Schedule, Settings } from './types'

// These rules match the booking API, so a time shown as open here is accepted there.

const COORDS = suburbs as unknown as Record<string, [number, number]>
export const SUBURBS = Object.keys(COORDS).map(s => s.replace(/\b\w/g, c => c.toUpperCase()))
export const TIMES = Array.from({ length: 48 }, (_, i) =>
  String(Math.floor(i / 2)).padStart(2, '0') + (i % 2 ? ':30' : ':00'))
const DEFAULT_SCHEDULE: Schedule = {
  minimum: 1, buffer: 0, radius: 0, passengers: false, review: 'owner',
  blocks: [], open: '00:00', close: '24:00', days: [0, 1, 2, 3, 4, 5, 6],
}

export function distance(a = '', b = '') {
  const x = COORDS[a.trim().toLowerCase()]
  const y = COORDS[b.trim().toLowerCase()]
  return x && y ? Math.round(Math.hypot((x[0] - y[0]) * 111.2, (x[1] - y[1]) * 94.3)) : null
}
const minutes = (date: string, time = '00:00') =>
  Date.parse(date + 'T00:00:00Z') / 6e4 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const addDays = (date: string, n: number) =>
  new Date((minutes(date) + n * 1440) * 6e4).toISOString().slice(0, 10)
const overlaps = (a: number, b: number, c: number, d: number) => c < b && a < d

export const hoursFor = (f: Filters) =>
  Number(f.slot) === 4 ? Number(f.hours || 4) : SLOT_HOURS[Number(f.slot) || 1]

export function isOpen(car: Car, date: string | undefined, time: string | undefined, hours: number): boolean {
  const s = car.schedule || DEFAULT_SCHEDULE
  if (hours < s.minimum || !Number.isInteger(hours * 2) || hours > 24) return false
  const allDay = s.open === '00:00' && s.close === '24:00'
  if (!date) {
    const D = '2020-01-01'
    return s.days.length > 0
      && hours * 60 <= minutes(D, s.close) - minutes(D, s.open)
      && (!time || (time >= s.open && (allDay || minutes(D, time) + hours * 60 <= minutes(D, s.close))))
  }
  if (!time) return TIMES.some(t => isOpen(car, date, t, hours))
  const start = minutes(date, time)
  const end = start + hours * 60
  if (!Number.isFinite(end)) return false
  const day = new Date(date + 'T00:00Z').getUTCDay()
  if (!s.days.includes(day) || time < s.open || car.blocked.includes(date)) return false
  if (end > minutes(date, s.close)) {
    const next = s.close === '24:00' && s.open === '00:00'
      && s.days.includes((day + 1) % 7) && !car.blocked.includes(addDays(date, 1))
    if (!next) return false
  }
  if (s.blocks.some(b => overlaps(start, end, minutes(b.date, b.from), minutes(b.date, b.to)))) return false
  return !(car.busy || []).some(b => overlaps(start, end, b.start - b.buffer, b.end + b.buffer))
}

export function withinRadius(car: Car, suburb?: string) {
  const d = distance(car.suburb, suburb)
  return !car.schedule?.radius || d == null || d <= car.schedule.radius
}
/** One hour bookings are not offered, so any one hour rate is ignored. */
export const ratesFor = (car: Car, pkg: Package): Rates =>
  (car.sample ? pkg.rates : car.public_rates?.[pkg.id - 1] ?? Array(6).fill(null)).map((r, i) => (i === 0 ? null : r))

/** Durations to offer. "4+ hours" and "Half day" overlap, so show Half day unless only 4+ hours has a price. */
export const slotsFor = (rates: Rates) => {
  const four = rates[3] != null
  return [2, 3, 4, 5, 6].filter(s => (s === 4 ? four : s === 5 ? !four || rates[4] != null : true))
}
/** Moves a duration that is no longer offered to the nearest one that is. */
export const offeredSlot = (slot: number, rates: Rates) => {
  const slots = slotsFor(rates)
  return slots.includes(slot) ? slot : slot === 4 ? 5 : slot === 5 ? 4 : 2
}
/** Which durations any car has priced, for the search filters. */
export const pooledRates = (cars: Car[], pkg: Package): Rates =>
  cars.map(c => ratesFor(c, pkg)).reduce<Rates>((all, r) => all.map((x, i) => x ?? r[i]), Array(6).fill(null))

/** With no duration chosen, fall back to the car's own minimum. */
export function withDuration(car: Car, f: Filters): Filters {
  if (f.slot) return f
  const n = Math.max(MIN_HOURS, car.schedule?.minimum || 1)
  const r = car.public_rates?.[Number(f.package || 1) - 1]
  if (n === 4 && r?.[3] == null) return { ...f, slot: '5' }
  return { ...f, slot: String(Math.min(4, n)), hours: n >= 4 ? String(n) : undefined }
}
export function quote(car: Car, packages: Package[], f: Filters) {
  const g = withDuration(car, f)
  const p = packages.find(x => x.id === Number(g.package || 1)) || packages[0]
  return ratesFor(car, p)[Number(g.slot || 1) - 1] ?? null
}
export function lowestPrice(packages: Package[], cars: Car[]) {
  const all = cars.flatMap(c => packages.flatMap(p => ratesFor(c, p))).filter((x): x is number => x != null)
  return all.length ? Math.min(...all) : null
}
/** Lowest owner rate for a package. Falls back to our guide price, then the package rate in admin. */
export const packageFrom = (p: Package, cars: Car[]) =>
  lowestPrice([p], cars) ?? PACKAGE_FROM[p.id] ?? p.rates.slice(1).reduce<number | null>((a, b) => (b == null ? a : a == null ? b : Math.min(a, b)), null)
/** First duration that costs more than booking shorter slots back to back, such as 3 hours at $950 against 3 x $300. */
export function rateWarning(rates: (number | null)[]) {
  const best: number[] = [0]
  const priced = rates.map((r, i) => ({ slot: i + 1, hours: SLOT_HOURS[i + 1], rate: r }))
    .filter((x): x is { slot: number; hours: number; rate: number } => x.rate != null && x.rate > 0)
  for (let h = 1; h <= 8; h++) {
    const shorter = Math.min(Infinity, ...priced.filter(p => p.hours < h).map(p => p.rate + best[h - p.hours]))
    for (const p of priced) if (p.hours === h && p.rate > shorter) return { slot: p.slot, rate: p.rate, shorter }
    best[h] = Math.min(shorter, ...priced.filter(p => p.hours === h).map(p => p.rate))
  }
  return null
}

function matches(car: Car, f: Filters, s: Settings) {
  const g = withDuration(car, f)
  const c = car.schedule || DEFAULT_SCHEDULE
  return (!g.occasion || car.occasions.includes(g.occasion))
    && (!g.travel || c.passengers)
    && withinRadius(car, g.suburb)
    && (!g.date || (g.date >= perthDate(s.notice) && g.date <= lastDate()))
    && isOpen(car, g.date, g.time, hoursFor(g))
}
export function openTimes(car: Car, cars: Car[], f: Filters, s: Settings) {
  const g = withDuration(car, f)
  return TIMES.filter(t => isOpen(car, g.date, t, hoursFor(g))
    && (Number(g.package) !== 3 || cars.some(o => o.id !== car.id && matches(o, { ...g, time: t }, s))))
}
export function search(cars: Car[], packages: Package[], f: Filters, s: Settings) {
  const pool = cars.filter(c => matches(c, f, s))
  const pair = Number(f.package) === 3
  if (pair && pool.length < 2) return []
  const far = (c: Car) => distance(c.suburb, f.suburb) ?? Infinity
  const cost = (c: Car) => quote(c, packages, f) ?? Infinity
  return pool
    .filter(c => {
      const q = quote(c, packages, f)
      return (!pair || (f.time && f.slot) || openTimes(c, pool, f, s).some(t => !f.time || t === f.time))
        && (!f.style || c.style === f.style)
        && (!f.make || c.make === f.make)
        && (!f.colour || c.colour === f.colour)
        && (!f.budget || (q != null && q <= Number(f.budget) * 100))
        && (!f.radius || far(c) <= Number(f.radius))
        && (!f.review || c.schedule.review === f.review)
    })
    .sort((a, b) => {
      const [x, y] = f.sort === 'distance' ? [far(a), far(b)] : [cost(a), cost(b)]
      return x === y ? 0 : x - y
    })
}
/** Up to three open dates in the month after the one asked for. */
export function nearbyDates(date: string, open: (d: string) => boolean) {
  const found: string[] = []
  if (!isDate(date)) return found
  for (let i = 1; i <= 31 && found.length < 3; i++) {
    const d = addDays(date, i)
    if (d > lastDate()) break
    if (d >= perthDate() && open(d)) found.push(d)
  }
  return found
}

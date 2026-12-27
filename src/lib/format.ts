export const OCCASIONS: Record<string, string> = {
  weddings: 'Wedding',
  'school-balls': 'School ball',
  birthdays: 'Birthday',
  proposals: 'Proposal',
  'content-shoots': 'Content shoot',
  'brand-shoots': 'Brand shoot',
}
export const STYLES = ['Classic', 'Muscle', 'Supercar', 'Luxury', 'JDM', '4WD']
export const MIN_HOURS = 2
export const MAX_HOURS = 8 // longer than a full day is quoted by hand
/** Index is the slot id used by the API. Index 0 is unused. */
export const DURATIONS = ['', '1 hour', '2 hours', '3 hours', '4+ hours', 'Half day', 'Full day']
export const SLOT_HOURS = [0, 1, 2, 3, 4, 4, 8]

/** Suggested car prices in dollars by slot. Owners can change them. Adding a photographer is a flat amount on top. */
const guide = (two: number, three: number, half: number, full: number) => [null, two, three, null, half, full]
const everyday = guide(550, 690, 790, 1390)
const collector = guide(690, 890, 1050, 1790)
export const GUIDE_RATES: Record<string, (number | null)[]> = {
  Luxury: everyday, JDM: everyday, '4WD': everyday,
  Classic: collector, Muscle: collector,
  Supercar: guide(990, 1250, 1490, 2490),
}
export const PHOTOGRAPHER = 800
/** From prices in cents for packages no owner has priced yet. These replace the sample package rates in admin. */
export const PACKAGE_FROM: Record<number, number> = { 2: 135000, 3: 390000 }
/** The photographer price covers up to a half day. A full day with a photographer is quoted by hand. */
export const guideFor = (style: string, packageId: number) =>
  (GUIDE_RATES[style] ?? everyday).map((r, i) => (r == null || packageId > 2 || (packageId === 2 && i === 5) ? null : r + (packageId === 2 ? PHOTOGRAPHER : 0)))

export const durationLabel = (slot: number) =>
  slot >= 5 ? `${DURATIONS[slot]}, ${SLOT_HOURS[slot]} hrs` : DURATIONS[slot]

export const money = (cents: number) =>
  new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100)
export const describe = (c: { colour: string; year: number; suburb: string }) =>
  `${c.colour[0].toUpperCase()}${c.colour.slice(1).toLowerCase()} ${c.year} model, based in ${c.suburb}`
export const price = (cents: number | null | undefined) => (cents == null ? 'By quote' : money(cents))

/** Dates are Perth dates (UTC+8, no daylight saving) as YYYY-MM-DD strings. */
export const perthDate = (addDays = 0) => new Date(Date.now() + 288e5 + 864e5 * addDays).toISOString().slice(0, 10)
export const lastDate = () => {
  const d = new Date(perthDate())
  d.setUTCFullYear(d.getUTCFullYear() + 1)
  return d.toISOString().slice(0, 10)
}
export const isDate = (s = '') => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
export const showDate = (s: string) =>
  new Date(s + 'T00:00:00Z').toLocaleDateString('en-AU', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
  })
export function showTime(t: string) {
  const h = Number(t.slice(0, 2))
  return `${h % 12 || 12}${t.slice(3, 5) === '00' ? '' : ':' + t.slice(3, 5)} ${h < 12 ? 'am' : 'pm'}`
}
export function endTime(start: string, hours: number) {
  const minutes = Number(start.slice(0, 2)) * 60 + Number(start.slice(3, 5)) + hours * 60
  const p = (n: number) => String(n).padStart(2, '0')
  return {
    time: `${p(Math.floor(minutes / 60) % 24)}:${p(minutes % 60)}`,
    nextDay: minutes >= 1440,
  }
}
export const showRange = (start: string, hours: number) => {
  const e = endTime(start, hours)
  return `${showTime(start)} to ${showTime(e.time)}${e.nextDay ? ' next day' : ''}`
}
export const toQuery = (f: object) =>
  new URLSearchParams(Object.entries(f).filter(([, v]) => !!v).map(([k, v]) => [k, String(v)])).toString()

export type Block = { date: string; from: string; to: string }
export type Schedule = {
  minimum: number
  buffer: number
  radius: number
  passengers: boolean
  review: 'owner' | 'preapproved'
  blocks: Block[]
  open: string
  close: string
  days: number[]
}
export type Rates = (number | null)[]
export type Car = {
  id: string
  name: string
  make: string
  year: number
  colour: string
  suburb: string
  style: string
  story: string
  occasions: string[]
  sample: boolean
  schedule: Schedule
  busy: { start: number; end: number; buffer: number }[]
  blocked: string[]
  public_rates: Rates[]
  photos: string[]
}
export type Package = { id: number; name: string; description: string; cars: number; rates: Rates }
export type Settings = {
  abn: string
  email: string
  phone: string
  pixel: string
  analytics: string
  notice: number
  minPost: number
  maxPost: number
  business: string
  live_bookings_enabled: boolean
  terms?: string
  privacy?: string
  refunds?: string
}
export type Catalogue = { settings: Settings; cars: Car[]; packages: Package[] }
export type Filters = Partial<
  Record<
    | 'occasion' | 'date' | 'time' | 'package' | 'slot' | 'hours' | 'suburb' | 'radius'
    | 'budget' | 'style' | 'make' | 'colour' | 'review' | 'sort' | 'travel',
    string
  >
>

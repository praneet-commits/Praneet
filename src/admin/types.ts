import type { Car, Rates, Settings } from '../lib/types'

export type Status = 'pending' | 'changes' | 'approved' | 'paused' | 'declined'
export type AdminCar = Car & {
  status: Status
  insurance: 'not_checked' | 'confirmed' | 'not_suitable'
  checked?: string | null
  note?: string | null
  details?: Record<string, unknown> | null
  created_at: string
}
export type Booking = {
  id: string
  status: string
  date: string
  start: number
  end: number
  total?: number | null
  paid?: number | null
  invoice?: string | null
  expires?: string | null
  accepted?: string[] | null
  demo?: boolean
  created_at: string
  data: Record<string, any>
}
export type Entry = { id?: string; created_at: string; data?: Record<string, any>; [k: string]: any }
export type AdminData = {
  bookings: Booking[]
  cars: AdminCar[]
  enquiries: Entry[]
  activity?: Entry[]
  booking_events?: Entry[]
  email_log?: Entry[]
  settings: Settings & { adSpend?: number; checks?: boolean[] }
}
/** Saves something, then reloads. Resolves with the server's reply, or undefined if it failed. */
export type Run = (path: string, body: object) => Promise<any>
export type { Rates }

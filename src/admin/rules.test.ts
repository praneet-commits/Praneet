import { describe, expect, it } from 'vitest'
import snapshot from '../data/snapshot.json'
import type { Package } from '../lib/types'
import { ago, carPrice, ownerPay, payBy } from './rules'
import type { AdminCar, Booking } from './types'

const packages = snapshot.packages as unknown as Package[]
const car = { public_rates: [[null, 55000, 69000, null, 79000, 139000], [], []] } as unknown as AdminCar
const booking = (hours: number, data: object, total?: number) => ({ start: 0, end: hours * 60, data, total }) as unknown as Booking

describe('owner payouts', () => {
  it('pays 70% of a car only booking, using the agreed total', () => {
    expect(ownerPay(carPrice(booking(4, { package: 'Arrive', price: '$790' }), car, packages)!)).toBe(55300)
    expect(carPrice(booking(4, { package: 'Arrive', price: '$790' }, 75000), car, packages)).toBe(75000)
  })
  it('leaves the photographer out of the owner share', () => {
    expect(carPrice(booking(4, { package: 'Arrive and Shoot', price: '$1,590' }, 159000), car, packages)).toBe(79000)
    expect(carPrice(booking(8, { packageId: 2 }, 250000), car, packages)).toBe(139000)
  })
  it('admits when there is no rate to go by', () => {
    expect(carPrice(booking(6, { packageId: 2 }, 159000), car, packages)).toBeNull()
  })
  it('skips weekends when working out the pay date', () => {
    expect(payBy('2027-03-13')).toBe('2027-03-17') // Saturday event, paid by Wednesday
    expect(payBy('2027-03-10')).toBe('2027-03-15') // Wednesday event, paid by Monday
  })
  it('describes waiting time', () => {
    expect(ago('2027-01-01T00:00:00Z', Date.parse('2027-01-01T01:00:00Z'))).toBe('1 hour')
    expect(ago('2027-01-01T00:00:00Z', Date.parse('2027-01-04T00:00:00Z'))).toBe('3 days')
  })
})

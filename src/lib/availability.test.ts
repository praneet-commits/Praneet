import { describe, expect, it } from 'vitest'
import snapshot from '../data/snapshot.json'
import { distance, isOpen, lowestPrice, nearbyDates, offeredSlot, openTimes, packageFrom, rateWarning, quote, search, slotsFor } from './availability'
import { guideFor, perthDate, showRange, STYLES } from './format'
import { requestSchema } from './schemas'
import type { Catalogue } from './types'

const { cars, packages, settings } = snapshot as unknown as Catalogue
const car = { ...cars[0], blocked: ['2027-03-10'] }
const with_ = (s: Partial<typeof car.schedule>, more = {}) => ({ ...car, ...more, schedule: { ...car.schedule, ...s } })
const T = (d: string, h: number) => Date.parse(d + 'T00:00:00Z') / 6e4 + h * 60

describe('availability', () => {
  it('closes blocked dates, and late bookings that run into one', () => {
    expect(isOpen(car, '2027-03-10', '12:00', 1)).toBe(false)
    expect(isOpen(car, '2027-03-09', '23:00', 1)).toBe(true)
    expect(isOpen(car, '2027-03-09', '23:30', 1)).toBe(false)
  })
  it('respects weekly hours, minimum hours and days', () => {
    const c = with_({ open: '09:00', close: '17:00', minimum: 2, days: [6] })
    expect(isOpen(c, '2027-03-13', '15:00', 2)).toBe(true)
    expect(isOpen(c, '2027-03-13', '15:30', 2)).toBe(false)
    expect(isOpen(c, '2027-03-13', '08:30', 2)).toBe(false)
    expect(isOpen(c, '2027-03-13', '10:00', 1)).toBe(false)
    expect(isOpen(c, '2027-03-12', '10:00', 2)).toBe(false)
  })
  it('keeps the travel buffer around existing bookings', () => {
    const c = { ...car, busy: [{ start: T('2027-03-13', 12), end: T('2027-03-13', 14), buffer: 60 }] }
    expect(isOpen(c, '2027-03-13', '10:00', 1)).toBe(true)
    expect(isOpen(c, '2027-03-13', '10:30', 1)).toBe(false)
    expect(isOpen(c, '2027-03-13', '15:00', 1)).toBe(true)
  })
})
describe('search and pricing', () => {
  it('reads owner rates, not sample package rates', () => {
    expect(quote(car, packages, { slot: '2' })).toBe(55000)
    expect(quote(car, packages, { package: '2', slot: '2' })).toBeNull()
    expect(quote(car, packages, { slot: '1' })).toBeNull()
    expect(quote(car, packages, {})).toBe(55000)
    expect(lowestPrice(packages, cars)).toBe(55000)
  })
  it('uses the guide rate only when no owner has priced the package', () => {
    expect(packages.map(p => packageFrom(p, cars))).toEqual([55000, 135000, 390000])
    const priced = { ...car, public_rates: [car.public_rates[0], [null, 90000, null, null, null, null], car.public_rates[2]] }
    expect(packageFrom(packages[1], [priced])).toBe(90000)
  })
  it('offers half day in place of 4+ hours unless only 4+ hours has a price', () => {
    expect(slotsFor([null, 1, 1, null, 1, 1])).toEqual([2, 3, 5, 6])
    expect(slotsFor([null, 1, 1, 1, null, null])).toEqual([2, 3, 4, 6])
    expect(slotsFor([null, null, null, null, null, null])).toEqual([2, 3, 5, 6])
    expect(offeredSlot(1, [null, 1, 1, null, 1, 1])).toBe(2)
    expect(offeredSlot(4, [null, 1, 1, null, 1, 1])).toBe(5)
  })
  it('suggests prices where longer bookings are better value', () => {
    for (const s of STYLES) for (const id of [1, 2]) expect(rateWarning(guideFor(s, id))).toBeNull()
    expect(guideFor('Luxury', 1)).toEqual([null, 550, 690, null, 790, 1390])
    expect(guideFor('Muscle', 2)).toEqual([null, 1490, 1690, null, 1850, null])
  })
  it('flags rates that punish longer bookings', () => {
    expect(rateWarning([300, 550, 950, 1500, null, null])).toEqual({ slot: 3, rate: 950, shorter: 850 })
    expect(rateWarning([300, 550, 780, 980, null, 1680])).toBeNull()
    expect(rateWarning([null, 500, null, 900, null, null])).toBeNull()
    expect(rateWarning([null, null, null, null, null, null])).toBeNull()
  })
  it('applies budget, notice and the two car rule', () => {
    expect(search([car], packages, { budget: '550' }, settings)).toHaveLength(1)
    expect(search([car], packages, { budget: '549' }, settings)).toHaveLength(0)
    expect(search([car], packages, { date: perthDate(1) }, settings)).toHaveLength(0)
    expect(search([car], packages, { package: '3' }, settings)).toHaveLength(0)
    expect(search([car, { ...car, id: 'b' }], packages, { package: '3' }, settings)).toHaveLength(2)
  })
  it('finds times, dates and distance', () => {
    expect(openTimes(with_({ open: '09:00', close: '11:00' }), [car], { date: '2027-03-13', slot: '1' }, settings))
      .toEqual(['09:00', '09:30', '10:00'])
    expect(nearbyDates('2027-03-09', d => isOpen(car, d, undefined, 1))[0]).toBe('2027-03-11')
    expect(distance('Hammond Park', 'Fremantle')).toBeGreaterThan(10)
  })
  it('labels bookings that cross midnight', () => {
    expect(showRange('23:30', 1)).toBe('11:30 pm to 12:30 am next day')
  })
})
describe('booking request', () => {
  const ok = {
    id: 'x', date: '2027-03-13', time: '14:00', occasion: 'weddings', packageId: '1', slotId: '1',
    address: '1 Test St', suburb: 'Perth', postcode: '6000', name: 'Test', email: 'a@b.co', mobile: '0412345678',
    notes: '', adult: 'on', permission: 'on', ownerDiscretion: 'on', terms: 'on', utm: {}, website: '',
  }
  it('requires a guardian for school balls and hours for 4+', () => {
    expect(requestSchema.safeParse(ok).success).toBe(true)
    expect(requestSchema.safeParse({ ...ok, occasion: 'school-balls' }).success).toBe(false)
    expect(requestSchema.safeParse({ ...ok, occasion: 'school-balls', guardian: 'on' }).success).toBe(true)
    expect(requestSchema.safeParse({ ...ok, slotId: '4' }).success).toBe(false)
    expect(requestSchema.safeParse({ ...ok, mobile: '0412 345 678' }).success).toBe(false)
  })
})

import { z } from 'zod'
import { OCCASIONS, STYLES } from './format'

const occasionKeys = Object.keys(OCCASIONS) as [string, ...string[]]
const text = z.string().trim().min(1).max(180)
const email = z.email('Enter a full email address, like name@example.com')
const mobile = z.string().regex(/^(?:\+61|0)4\d{8}$/, 'Enter an Australian mobile with no spaces, like 0412345678')
const on = z.literal('on')
const utm = z.record(z.string(), z.string())
const website = z.literal('')
const dollars = z.coerce.number().nonnegative().max(1e7).transform(n => Math.round(n * 100))
const rate = z.union([z.literal('').transform(() => null), dollars.pipe(z.number().min(100))])

export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  message: z.string().trim().min(5, 'Add a little more detail to your message').max(3000),
  utm,
  website,
})
export const requestSchema = z.object({
  id: text,
  second: z.string().optional(),
  date: z.iso.date(),
  time: z.iso.time(),
  occasion: z.enum(occasionKeys),
  packageId: z.coerce.number().int().min(1).max(3),
  slotId: z.coerce.number().int().min(1).max(6),
  address: text,
  suburb: text,
  postcode: z.string().regex(/^\d{4}$/, 'Enter a four digit postcode'),
  name: text,
  email,
  mobile,
  notes: z.string().max(3000),
  adult: on,
  permission: on,
  ownerDiscretion: on,
  guestTravel: on.optional(),
  requestedHours: z.coerce.number().int().min(4).max(24).optional(),
  terms: on,
  minor: z.string().optional(),
  guardian: z.string().optional(),
  utm,
  website,
})
  .refine(r => (r.slotId === 4 ? r.requestedHours !== undefined : r.requestedHours === undefined),
    'Choose how many hours you need')
  .refine(r => !(r.minor || r.occasion === 'school-balls') || r.guardian === 'on',
    'A parent or guardian must book and attend')

const agreed = z.literal(true)
export const listingSteps = [
  z.object({ name: text, email, mobile, suburb: text }),
  z.object({
    make: text, model: text, colour: text, registration: text, value: dollars,
    year: z.coerce.number().int().min(1886, 'Enter the full year, like 1967').max(new Date().getFullYear() + 1),
    style: z.enum(STYLES as [string, ...string[]]),
  }),
  z.object({ count: z.number().int().min(4, 'Add at least 4 photos').max(12, 'Keep it to 12 photos') }),
  z.object({
    occasions: z.array(z.enum(occasionKeys)).min(1, 'Choose at least one occasion'),
    blocked: z.array(z.iso.date()).max(365),
    fee: dollars.optional(),
    publicRates: z.array(z.array(rate).length(6)).length(3)
      .refine(r => r.flat().some(x => x != null), 'Enter at least one rate of $1 or more'),
  }),
  z.object({ authority: agreed, registered: agreed, insurance: agreed, contact: agreed, website, utm }),
] as const

export const firstIssue = (e: unknown) =>
  e instanceof z.ZodError ? e.issues[0]?.message ?? 'Check your details' : (e as Error).message

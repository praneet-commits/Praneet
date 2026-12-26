export const STEPS = [
  ['Choose your car', 'Pick a car and package, then check your event date.'],
  ['Request your date', 'Send your event details. We check with the owner, then contact you to confirm and arrange payment.'],
  ['Enjoy the moment', 'The owner brings the car to you. Guests may ride as passengers if the owner agrees. Only the owner drives.'],
] as const

export const QUESTIONS = [
  ['Can I drive the car?', 'No. Only the owner drives and keeps the keys.'],
  ['Can guests travel in the car?', 'Guests may travel as passengers at the owner’s discretion. Include your request when booking. Travel depends on the owner’s approval, insurance and local requirements.'],
  ['Where is Garage Club available?', 'We cover Perth and surrounding suburbs. Send us your venue details for locations further away.'],
  ['How much is due today?', 'Nothing. Send your request for free. We’ll contact you directly about payment once we’ve checked availability.'],
  ['Can I include a photographer?', 'Yes. Choose Arrive and Shoot or Full Production for photography and edited reels. Choose Arrive for the car alone, for any duration.'],
  ['Who can book a school ball?', 'Bookings must be made by an adult. For occasions mainly for someone under 18, a parent or guardian must book and attend.'],
] as const

export const OCCASION_COPY: Record<string, { title: string; plural: string; pack: number }> = {
  weddings: { title: 'A classic backdrop for your wedding.', plural: 'Weddings', pack: 2 },
  'school-balls': { title: 'A school ball photo to remember.', plural: 'School balls', pack: 2 },
  birthdays: { title: 'Make a milestone birthday yours.', plural: 'Birthdays', pack: 2 },
  proposals: { title: 'Set the scene for the question.', plural: 'Proposals', pack: 1 },
  'content-shoots': { title: 'Give your next shoot a new look.', plural: 'Content shoots', pack: 2 },
  'brand-shoots': { title: 'Frame your next campaign.', plural: 'Brand shoots', pack: 3 },
}

/** What each package includes, keyed by package id. Mirrors the package descriptions in admin. */
export const INCLUDED: Record<number, { crew: string; photos: string; reels: string }> = {
  1: { crew: 'None', photos: 'None', reels: 'None' },
  2: { crew: 'Photographer', photos: '20 edited', reels: '1' },
  3: { crew: 'Photographer and videographer', photos: '40 edited', reels: '2' },
}

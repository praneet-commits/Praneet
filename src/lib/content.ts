export const STEPS = [
  ['Choose your car', 'Pick a car and package, then check your event date.'],
  ['Request your date', 'Send your event details. We check with the owner, then contact you to confirm and arrange payment.'],
  ['Enjoy the moment', 'The owner brings the car to you, ready for photos. Only the owner drives.'],
] as const

export const QUESTIONS = [
  ['Can I drive the car?', 'No. Only the owner drives and keeps the keys.'],
  ['Can we ride in the car?', 'No. The car comes to you for photos and display. You’ll need separate transport for you and your guests.'],
  ['How long can I book for?', 'Bookings start at 2 hours. A half day is 4 hours and a full day is 8. Need longer? Send us an enquiry.'],
  ['Where is Garage Club available?', 'We cover Perth and surrounding suburbs. Send us your venue details for locations further away.'],
  ['How much is due today?', 'Nothing. Send your request for free. We’ll contact you directly about payment once we’ve checked availability.'],
  ['Can I include a photographer?', 'Yes. Tick “Add a photographer” when you book and you’ll get 20 edited photos and 1 reel. Already have a team? Book the car alone and bring them.'],
  ['Who can book a school ball?', 'Bookings must be made by an adult. For occasions mainly for someone under 18, a parent or guardian must book and attend.'],
] as const

export const OCCASION_COPY: Record<string, { title: string; intro: string; plural: string; pack: number }> = {
  weddings: { title: 'The car they’ll ask about for years.',
    intro: 'You’ve chosen the venue, the flowers and the outfits. Now choose the car that pulls the photos together.',
    plural: 'Weddings', pack: 2 },
  'school-balls': { title: 'Win the pre-\u2060ball photos.',
    intro: 'They’ve spent months planning the outfit. Give them a car that does it justice in the photos.',
    plural: 'School balls', pack: 2 },
  birthdays: { title: 'Better than anything you can wrap.',
    intro: 'Skip another dinner voucher. Park their dream car out the front and watch their face when they see it.',
    plural: 'Birthdays', pack: 2 },
  proposals: { title: 'Make the yes unforgettable.',
    intro: 'You bring the ring and the nerves. We’ll bring the car that makes it feel like a scene from a film.',
    plural: 'Proposals', pack: 1 },
  'content-shoots': { title: 'Stop the scroll.',
    intro: 'Your audience has seen the same car park and the same car. Book a half day, bring your crew and shoot something new.',
    plural: 'Content shoots', pack: 1 },
  'brand-shoots': { title: 'Look like the bigger brand.',
    intro: 'The right car says who you are before anyone reads the caption. Pick one that fits your brand and build the shoot around it.',
    plural: 'Brand shoots', pack: 1 },
}

/** What each package includes, keyed by package id. Mirrors the package descriptions in admin. */
export const INCLUDED: Record<number, { crew: string; photos: string; reels: string }> = {
  1: { crew: 'None', photos: 'None', reels: 'None' },
  2: { crew: 'Photographer', photos: '20 edited', reels: '1' },
  3: { crew: 'Photographer and videographer', photos: '40 edited', reels: '2' },
}

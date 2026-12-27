// Terms and refund policy. Text saved in admin settings replaces the matching page.
export const UPDATED = '27 December 2026'
export const OWNER_SHARE = 70
export const PAYOUT_DAYS = 3
export const DEPOSIT = 50

type Section = { id: string; title: string; points: string[] }

export const CANCELLING: Section = {
  id: 'cancelling',
  title: 'Changing or cancelling a booking',
  points: [
    'If you cancel 30 days or more before the event, we refund everything you’ve paid.',
    `If you cancel 7 to 29 days before, we keep the ${DEPOSIT}% deposit and refund anything paid above it.`,
    'If you cancel less than 7 days before, we don’t refund the booking. If someone else books that time, we refund you everything except costs we can’t recover.',
    'You can move your date once at no charge if you tell us 14 days or more before the event and the car is free on the new date. A different duration or day may change the price.',
    'If the owner cancels, the car breaks down or we can’t deliver your booking, we offer you a similar car. If you don’t want it, we refund everything you’ve paid.',
    'If the weather or road makes driving unsafe, we find a new time with you. If we can’t agree on one, we refund you.',
    'We send refunds within 5 business days, to the payment method you used.',
    'You also have rights under the Australian Consumer Law. Nothing here limits them.',
  ],
}

export const TERMS: Section[] = [
  {
    id: 'booking',
    title: 'Booking a car',
    points: [
      'You must be 18 or older to book. For someone under 18, a parent or guardian must book and attend.',
      'Sending a request is free and doesn’t reserve your date. We check with the owner and contact you.',
      `Your booking is confirmed once we confirm it in writing and you’ve paid the ${DEPOSIT}% deposit. Paying the deposit means you agree to these terms.`,
      'The rest is due 7 days before the event. If you book later than that, the full price is due when you book.',
      'Prices are the full total in Australian dollars, including GST where it applies and the owner’s travel in our usual area. We agree on any extra travel cost with you before you pay.',
    ],
  },
  {
    id: 'event',
    title: 'On the day',
    points: [
      'Only the owner drives, and the owner stays with the car.',
      'Passengers can only ride if the owner agrees and it’s legal, safe and insured. A booking doesn’t guarantee a ride.',
      'You need permission to use the location, and there must be safe, legal space to park.',
      'Your time starts at the booked start time. Extra time depends on the owner, and we agree on the price with you first.',
      'No smoking, food or drink in or on the car unless the owner says yes.',
      'You’re responsible for damage that you or your guests cause to the car, apart from normal wear.',
      'The owner can stop a booking if someone is unsafe, abusive or damaging the car.',
    ],
  },
  {
    id: 'photos',
    title: 'Photos and video',
    points: [
      'If your booking includes a photographer, we confirm what you’ll get and when before you pay.',
      'You can use the finished photos and reels for yourself or your business.',
      'We ask you before we use photos of you or your guests in our marketing.',
    ],
  },
  CANCELLING,
  {
    id: 'owners',
    title: 'For car owners: what you earn',
    points: [
      `You keep ${OWNER_SHARE}% of the car price on every completed booking. Garage Club keeps ${100 - OWNER_SHARE}%.`,
      'The car price is what the customer pays for your car. It doesn’t include photography, video or other extras we arrange. For packages, it’s the price you set for your car alone for that duration.',
      'For example, if a customer pays $790 for your car and $800 for a photographer, you get $553. That’s 70% of $790.',
      'Card fees and advertising come out of our share, not yours.',
      'You set your car’s price. We won’t accept a booking at a lower price without asking you.',
    ],
  },
  {
    id: 'payouts',
    title: 'For car owners: when you’re paid',
    points: [
      `We pay you within ${PAYOUT_DAYS} business days after the event, by transfer to your Australian bank account.`,
      'If there’s a dispute about your part of the booking, we can hold the amount in dispute while we sort it out. We tell you why and pay the rest on time.',
      `If a customer cancels late and we keep money for your car, you get ${OWNER_SHARE}% of that amount within ${PAYOUT_DAYS} business days after the original event date.`,
      'If you cancel, there’s no payout for that booking.',
      `Your ${OWNER_SHARE}% includes any GST you have to pay. You look after your own tax. If you’re registered for GST, tell us before your first booking.`,
      'Bookings and income aren’t guaranteed.',
    ],
  },
  {
    id: 'owner-duties',
    title: 'For car owners: what we need from you',
    points: [
      'You own the car or have authority to list it, and your listing is accurate.',
      'The car is registered, roadworthy and clean, and you hold a current licence for it.',
      'Your insurance covers paid bookings like these. Many private policies don’t, so check with your insurer before your first booking.',
      'You only carry passengers if you hold any authorisation that paid passenger travel needs in Western Australia.',
      'You never drive for a booking after drinking alcohol or using drugs.',
      'You arrive on time, stay with the car and tell us straight away if you can’t make it.',
      'You work for yourself. You’re not an employee of Garage Club.',
      'You can take your car off the site at any time. Please still complete bookings you’ve already accepted.',
    ],
  },
  {
    id: 'general',
    title: 'Everything else',
    points: [
      'If something goes wrong, contact us first and we’ll try to fix it.',
      'We can update these terms. The version in place when a booking is confirmed applies to that booking.',
      'The law of Western Australia applies.',
      'Nothing in these terms limits your rights under the Australian Consumer Law.',
    ],
  },
]

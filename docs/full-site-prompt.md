# Garage Club Perth: full site prompt

Paste everything below the line into the ChatGPT project that built the original site, and attach `garage-club-assets.zip`. It replaces the launch and alerts prompts in `chatgpt-prompts.md`.

---

Rebuild the whole Garage Club Perth website, public pages and admin, to this spec. Read all of it before you start. It is the final word on copy, prices, layout, motion and rules. Use the copy exactly as written. Do not add sections, claims, reviews, badges, statistics or features that are not here. If something is missing or conflicts, ask me.

## 1. Ground rules

- If you can open https://github.com/praneet-commits/Praneet, branch claude/confident-faraday-a83dr4, it holds a finished, tested front end for all of this except sections 11 and 12. Use that code and build only what is missing. Ignore its hosting folder. If you cannot open it, tell me, then build from this spec.
- This project already has a live database. Keep all data, uploaded photos, booking references, owner links, /owner, /booking/:token, and ChatGPT sign in and sign out. Add to the database, never wipe or recreate it.
- Private preview first. Do not publish until I say so.
- Australian English everywhere. Never use an em dash. Sentence case for headings and buttons. No middle dots, arrows or all caps labels as decoration.
- Never fake it. If something cannot be done on this host, stop and say so.

## 2. The business

Garage Club lets people in Perth book a standout car for a big moment or a shoot. The car's owner brings it, stays with it and is the only one who drives. **The car never carries customers or guests.** There is no passenger option anywhere, not even at the owner's discretion. Remove it from forms, admin, /owner, emails and the database options.

- Customers pay the full price to Garage Club. The owner keeps 70% of the car price. Garage Club keeps 30%, plus the photographer money, and pays the photographer from that.
- Bookings start at 2 hours. Half day is 4 hours, full day is 8. Never offer 1 hour.
- Sending a request is free and holds nothing. We check with the owner, then contact the customer about payment. No online payments for now.
- Service area is postcodes 6000 to 6214. Anything outside becomes an enquiry.
- Notice needed is 5 days, and bookings open up to 1 year ahead. Postcodes and notice are editable in admin.
- All dates and times are Perth time, UTC+8, no daylight saving.

## 3. Prices

AUD, full booking total. These are suggested prices. Owners set their own.

| Car style | 2 hours | 3 hours | Half day, 4 hrs | Full day, 8 hrs |
|---|---|---|---|---|
| Luxury, JDM, 4WD | $550 | $690 | $790 | $1,390 |
| Classic, Muscle | $690 | $890 | $1,050 | $1,790 |
| Supercar | $990 | $1,250 | $1,490 | $2,490 |

Photographer: add $800 to the car price, for 2 hours up to a half day. A full day with a photographer is by quote. Full Production is from $3,900 and booked by enquiry.

| Package | Cars | Crew | Photos | Reels | Shown price |
|---|---|---|---|---|---|
| Arrive | 1 | None | None | None | From the cheapest real car, now $550 |
| Arrive and Shoot | 1 | Photographer | 20 edited | 1 | From $1,350 |
| Full Production | 2 | Photographer and videographer | 40 edited | 2 | From $3,900 |

Any price that is not set reads "By quote". A car's own prices always beat the suggested ones. The Arrive and Shoot and Full Production from prices are fallbacks for when no owner has set one.

Set the live Maserati Quattroporte to Arrive 550, 690, 790, 1390 and Arrive and Shoot 1350, 1490, 1590, by quote. Clear its 1 hour and 4+ hours prices.

## 4. Look

The feel is Apple, Nike, Airbnb and Uber: one idea per screen, large confident type, real photos, lots of space, very few colours.

- **Colours:** black #000, white #FFF, oxblood #7B1126 (the red in the logo), concrete #F1F1F0, line #CFCFCD, grey text #5C5C5A. Pure black and white. No gradients, no cream, no other accents.
- **Type:** Figtree Variable only, self-hosted. Body 17px, line height 1.5. Home headline 48 to 96px, weight 800, letter spacing -0.05em, line height 0.94. Section headlines 34 to 60px, weight 750, letter spacing -0.035em, line height 1.03. Keep lines under 75 characters.
- **Layout:** content up to 1280px wide, left aligned. Sections have 72 to 136px above and below.
- **Buttons:** pill shaped, at least 54px high, black with white text, oxblood on hover. Secondary is white with a 2px black outline that fills black on hover. On dark areas use white with black text.
- **Fields:** at least 52px high, 10px corners, label always visible. The home finder, car filters and date and time fields each share one outline with thin dividers, label inside at the top.
- **Corners:** 14px for fields and groups, 20px for photos and the booking panel, 24px for the packages block. Shadows only on things that float: calendar, menus, booking panel, mobile bar.
- **Photos:** real cars only. Never use stock or AI generated photos as a listed car.

Assets in the zip: logo-dark.webp (light backgrounds), logo-light.webp (dark backgrounds), hero-garage.webp (home hero), fastback.webp (owner section, decoration only), icon.svg, apple-touch-icon.png, share.jpg.

## 5. Motion

One big moment, and everything else answers the person's action. No scroll fade-ins, parallax, carousels that move by themselves, counters or bouncing.

1. **The garage door, home hero.** The logo's house shape drawn large as an SVG with a thick black outline. A white door carries the logo's details: two long black bars, one short bar and two oxblood lights. After 0.7 seconds it rolls straight up over 1.5 seconds, easing cubic-bezier(.7, 0, .2, 1), and reveals the hero photo inside the house. Once per visit. After that the photo just shows.
2. **Buttons:** background changes over 0.15 seconds.
3. **Occasions list:** hovering one fades the others to 45% over 0.15 seconds. Mouse only.
4. **Car photos:** swipe with snap. Thumbnails and the left and right arrow keys scroll smoothly.
5. **Questions:** the plus becomes a minus when open.
6. **Menus:** the small arrow turns over when open.
7. **Car cards:** the name underlines on hover. The photo does not zoom.
8. **Mobile booking bar:** appears only while the booking panel is still below the screen.
9. **Photo upload:** a real progress bar with the real percentage.

If the person's device asks for reduced motion, the door is already open, scrolling is instant and there are no transitions.

SVG for the hero, 640 by 630:

```
House outline and clip: M30 246 L320 40 L610 246 V600 H30 Z, black stroke 44, round joins
Door: white rect y -60, 640 x 670
Long bars: M172 290H468 and M172 372H468, black stroke 38, round caps
Short bar: M288 490H352, black stroke 28, round caps
Lights: circles at 200,490 and 440,490, radius 50, #7B1126
Roll: translateY(0) to translateY(-640px)
```

## 6. Header, footer and shared parts

**Header**, white and fixed to the top while scrolling: logo, Cars, Occasions (menu: Weddings, School balls, Birthdays, Proposals, Content shoots, Brand shoots), How it works, Packages, Questions, and a small button "Earn from your car". At 900px and below it is a text button, "Menu" and "Close", opening a full screen list in large type.

**Footer**, black: white logo, "Perth, Western Australia", then business name, ABN, email and phone if set. Columns: Book (Cars, Packages, How it works, Questions), Occasions (all six), Garage Club (Earn from your car, Contact, Admin). Bottom row: Terms, Privacy, Refunds.

**Cookies:** only if an analytics or Meta Pixel ID is set in admin, and load nothing until accepted. "Allow analytics and advertising cookies?" with "Allow" and "Decline".

**Page titles:** "[name] | Garage Club Perth", where home is "Cool cars for big moments". Search description: "Book a standout car for your wedding, school ball, birthday, proposal or shoot in Perth. The owner drives it to you." Share text: "Cool cars for big moments. The owner drives it to you." Share image: share.jpg.

**Loading:** "Opening Garage Club". **Failed:** "Garage Club did not load", the reason, and "Try again". **Missing page:** "This page is not here", "The car may have been taken off the site, or the link is old.", button "See all cars".

## 7. Public pages

### Home, in this order

1. **Hero.** Copy and finder on the left, garage on the right. On phones: headline, garage, finder.
   - Headline: "Cool cars for big moments."
   - Text: "Book a standout car in Perth and the owner drives it to you. From $550." The price is the real lowest price.
   - Finder: Occasion ("Any occasion"), Date, Duration ("Any duration"), button "Find cars". Opens the cars page with those choices.
2. **The car.** With one car listed, give it the full width: a large photo, its name, "Blue 2006 model, based in Hammond Park.", a "Check dates" button, and a tile per price that opens the car page on that duration. With two or more, use the headline "In the garage", a "See all cars" button and up to six cars.
3. **Occasions**, full width oxblood. Small heading "What are you celebrating?" then six very large links, each with its headline from section 8 beside it.
4. **Steps.** "Three steps, nothing to pay today"
   1. **Choose your car.** Pick a car and package, then check your event date.
   2. **Request your date.** Send your event details. We check with the owner, then contact you to confirm and arrange payment.
   3. **Enjoy the moment.** The owner brings the car to you, ready for photos. Only the owner drives.
5. **Packages.** "Just the car, or the whole shoot". Three columns in one concrete block, with Arrive and Shoot in black and slightly taller. Each has name, from price, note, the table rows from section 3, and a button "Choose [package]".
   - Arrive: "Bring your own crew, or just enjoy it"
   - Arrive and Shoot: "Best for most occasions"
   - Full Production: "The full crew, photo and video". While fewer than two cars are listed the button is "Ask about Full Production" and goes to Contact. Never say it needs two cars.
6. **Owners**, black with fastback.webp behind. "Put your car to work". "It costs you money sitting in the garage. Turn it into a source of income. You set the price, do the driving and keep 70%." Button "List your car".
7. **Questions.** "Good to know", using the list in section 9.

### Cars

- Headline: "[number] cars to book", or "[number] cars for [date]". Use "1 car" for one. If none, "No cars found".
- Filters: Occasion, Date, Package, Duration, then "More filters" and "Fewer filters": Start time, Event suburb, Distance (5, 10, 20, 30, 50, 100 km, once a suburb is entered, with "Distances are approximate, measured between suburb centres. Suburb data by Matthew Proctor" linking to https://github.com/matthewproctor/australianpostcodes), "Most you'll pay ($)", Style, Make, Colour, Availability ("Owner has set times", "Owner confirms each date"), Sort by ("Lowest price", "Nearest to event"), "Clear all filters". Keep choices in the web address so searches can be shared.
- Card: photo, name, "Blue 2006 model, based in Hammond Park", distance if known, price, and with a date chosen either "Open on the owner's calendar" or "We confirm the date with the owner". One result fills the width, two sit side by side, three or more use three columns.
- No results: "No cars match those details", then up to three other start times and three open dates nearby as buttons. If there are none: "Try another package, time or budget. Or tell us what you're after." Beside it, "Tell us what you want" with the enquiry form.
- Full Production with fewer than two cars: headline "Full Production", then "Full Production is booked by enquiry", "Tell us your date and what you want to capture, and we'll plan it with you. Or book a car and photographer now.", and button "Switch to Arrive and Shoot".
- Foot: "Prices are the full booking total in AUD. All times are Perth time."

### Car page

Photos and details on the left, booking panel on the right that stays in view. "All cars" link at the top. Gallery with thumbnails, name, short description, the owner's story if it is over 20 characters, then:

- Style
- Good for: the occasions
- Who drives: "Only the owner. They bring the car to you and stay with it."
- Passengers: "None. The car is for photos and display."
- Payment: "Nothing now. We arrange it with you once the date is confirmed."

On phones a bar at the bottom shows the from price and "Check dates".

### Booking panel

1. Large price with "total for 4 hours". If by quote, show "From $X" when there is a from price and "We'll send an exact price".
2. Date and start time in one box. The calendar strikes out closed days and underlines partly booked ones, with the note "Underlined days have some times taken." On other pages the note is "Bookings need 5 days' notice." Times are grouped Morning, Afternoon, Evening, Overnight and shown as ranges, such as "10 am to 2 pm".
3. "How long": one row per duration with its price, the selected one black. Open on the first duration that has a price.
4. Tick box "Add a photographer", "20 edited photos and 1 reel", showing "+$800" worked out from the car's own prices, or "By quote". Someone who arrives on Full Production sees its description and "Book the car only" instead.
5. The main button always says the next step: "Choose a date", "Choose a start time", "Continue", then "Send booking request", or "Send enquiry" outside the area. Under it: "Nothing to pay now. We confirm the date with the owner first."
6. After Continue, the same panel opens:
   - "Your event": Occasion, Street address, Suburb, Postcode, "Notes (optional)" with the hint "Timings, parking, access or the shots you want".
   - "Your details": Full name, Email, Mobile (Australian, no spaces, like 0412345678).
   - "This is mainly for someone under 18". Ticked and locked for school balls. When ticked, require "I am a parent or guardian and will attend".
   - "Before you send", all required: "I'm 18 or older", "I have permission to use this location", "Only the owner drives, and the car doesn't carry passengers", "This is a request, not a confirmed booking, and you can contact me about it". Link: "Read the terms".
   - Outside the area: "That postcode is outside our usual area. Send it anyway and we'll check."
7. Sent: "Booking request sent" or "Enquiry sent", the reference, car, time and total, then "We'll contact you about availability and payment. Your date is not reserved yet and no payment has been taken."

If the date or time does not work, show "Open dates nearby" with up to three buttons.

### How it works, Questions, Contact

- How it works: headline "How it works", the three steps, then packages.
- Questions: headline "Questions", the list, then "Still not sure?" and "Contact us".
- Contact: "Contact us". "Ask about a date, a venue outside Perth, or a car you'd love to see listed." Email and phone if set. Form: Name, Email, Message with the hint "Your date, suburb and the kind of car you have in mind", button "Send enquiry". Sent: "Enquiry sent. We'll reply by email."

### Earn from your car (/list-your-car)

Headline "Put your car to work". On step 1 only: "You already pay for the rego, insurance and servicing. Let your car bring some of that back."

- **You keep 70%.** That's your share of the car price, paid within 3 business days after each event.
- **You set the price.** Charge what your car and your time are worth.
- **You choose the dates.** Block any day you want it for yourself.
- **You keep the keys.** Customers never drive it.

Small print: "Income depends on bookings, which aren't guaranteed."

Five steps, with progress shown and everything saved on the person's device:

1. **Your details:** Full name, Email, Mobile, Suburb ("Customers see the suburb, never your address.").
2. **Your car:** Make, Model, Year, Colour, Style (Classic, Muscle, Supercar, Luxury, JDM, 4WD), Registration ("Private. Only we see this."), Approximate value ("Private. Used for insurance checks.").
3. **Photos:** "Add 4 to 12 photos. Cover number plates and leave out people's faces. Your first photo is the cover." JPEG, PNG or WebP up to 8 MB each, 12 at most. Shrink to 1920px and remove location data before upload.
4. **Dates and rates:** "Suits these occasions", blocked dates, then "Set your prices": "This is what customers pay. You keep 70% of the car price, paid within 3 business days after the event. Enter totals in AUD, including tax and everything in the package. Leave a box blank to quote it by hand. Bookings start at 2 hours. You need at least one rate." Button "Fill in our suggested prices" uses section 3 for their style. Warn, without blocking, when a longer booking costs more than shorter ones back to back. Never ask for a preferred payout.
5. **Confirm:** "Your car is booked for photos and display. You don't carry customers or their guests." Tick all: "I own this car or have authority to list it", "The car is registered and roadworthy", "I understand insurance must be confirmed for this use", "You can contact me about this listing". Then "Sending this means you agree to our owner terms, including the 70/30 split and payouts." with a link to that part of the terms.

Button "Send application". Sent: "Application sent", "We'll review your car and email you about getting it ready to earn." Offer "Clear and start again", then "Delete everything you've entered?" with "Delete it" and "Keep it".

### Messages when something needs fixing

Say what is wrong and how to fix it, beside the button. Never just "Error".

- Date: "Choose your event date." or "That date is not available. Choose another."
- Time: "Choose a start time."
- Email: "Enter a full email address, like name@example.com"
- Mobile: "Enter an Australian mobile with no spaces, like 0412345678"
- Postcode: "Enter a four digit postcode"
- Under 18: "A parent or guardian must book and attend"
- Full Production: "Full Production is booked by enquiry. Send us a message from the contact page, or choose another package."
- Photos: "Add at least 4 photos", "Keep it to 12 photos.", "Each photo must be under 8 MB.", "Use JPEG, PNG or WebP photos."
- Upload: "Preparing your photos", "Uploading, 40%", "Saving your application". If it fails: "The upload did not finish. Check your connection and try again." Keep everything they entered.
- Site not responding: "Garage Club is not responding. Try again in a minute."

## 8. Occasion pages

Full width oxblood top with the headline, intro and "Check your date". Then "Cars for [occasion]", "The package we suggest", and the questions. Do not repeat the owner-drives line in the intro. If no cars suit: "No cars are listed for this yet. Tell us what you want and we'll look." with the enquiry form.

**Weddings** (/occasions/weddings), suggest Arrive and Shoot
- Headline: "The car they’ll ask about for years."
- Intro: "You’ve chosen the venue, the flowers and the outfits. Now choose the car that pulls the photos together."

**School balls** (/occasions/school-balls), suggest Arrive and Shoot
- Headline: "Win the pre-ball photos."
- Intro: "They’ve spent months planning the outfit. Give them a car that does it justice in the photos."

**Birthdays** (/occasions/birthdays), suggest Arrive and Shoot
- Headline: "Better than anything you can wrap."
- Intro: "Skip another dinner voucher. Park their dream car out the front and watch their face when they see it."

**Proposals** (/occasions/proposals), suggest Arrive
- Headline: "Make the yes unforgettable."
- Intro: "You bring the ring and the nerves. We’ll bring the car that makes it feel like a scene from a film."

**Content shoots** (/occasions/content-shoots), suggest Arrive
- Headline: "Stop the scroll."
- Intro: "Your audience has seen the same car park and the same car. Book a half day, bring your crew and shoot something new."

**Brand shoots** (/occasions/brand-shoots), suggest Arrive
- Headline: "Look like the bigger brand."
- Intro: "The right car says who you are before anyone reads the caption. Pick one that fits your brand and build the shoot around it."

Keep "pre-ball" on one line.

Each page adds this question first: "How do I plan my [occasion] photos?" "Allow time for setup and check the parking space and access with your venue. Include your shot list and timings in your notes."

## 9. Questions

**Can I drive the car?**
No. Only the owner drives and keeps the keys.

**Can we ride in the car?**
No. The car comes to you for photos and display. You’ll need separate transport for you and your guests.

**How long can I book for?**
Bookings start at 2 hours. A half day is 4 hours and a full day is 8. Need longer? Send us an enquiry.

**Where is Garage Club available?**
We cover Perth and surrounding suburbs. Send us your venue details for locations further away.

**How much is due today?**
Nothing. Send your request for free. We’ll contact you directly about payment once we’ve checked availability.

**Can I include a photographer?**
Yes. Tick “Add a photographer” when you book and you’ll get 20 edited photos and 1 reel. Already have a team? Book the car alone and bring them.

**Who can book a school ball?**
Bookings must be made by an adult. For occasions mainly for someone under 18, a parent or guardian must book and attend.

## 10. Terms, refunds and privacy

Text saved in admin settings replaces the matching page. While it is blank, show this.

**Terms opens with:** "This site takes booking requests only. No payment is taken here, and no booking is confirmed until we contact you." Then "These terms are between you and [business name], ABN [ABN]." and a link "Listing a car? Skip to what you earn".

**Refunds** shows only "Changing or cancelling a booking", then "These rules are part of our terms."

**Privacy:** "Garage Club stores the details you submit to review your request or car listing and contact you. Approved listing details, customer rates and photos become public. Owner contact details, registration and payment details remain private. Use the contact form to request correction or removal. Do not submit payment details." Then "This is a draft. The full privacy policy is still being reviewed."

Terms and refunds end with "Last updated 27 December 2026."

### Booking a car

- You must be 18 or older to book. For someone under 18, a parent or guardian must book and attend.
- Sending a request is free and doesn’t reserve your date. We check with the owner and contact you.
- Your booking is confirmed once we confirm it in writing and you’ve paid the 50% deposit. Paying the deposit means you agree to these terms.
- The rest is due 7 days before the event. If you book later than that, the full price is due when you book.
- Prices are the full total in Australian dollars, including GST where it applies and the owner’s travel in our usual area. We agree on any extra travel cost with you before you pay.

### On the day

- Only the owner drives, and the owner stays with the car.
- The car is booked for photos and display. It doesn’t carry you or your guests, so please arrange separate transport.
- You need permission to use the location, and there must be safe, legal space to park.
- Your time starts at the booked start time. Extra time depends on the owner, and we agree on the price with you first.
- No smoking, food or drink in or on the car unless the owner says yes.
- You’re responsible for damage that you or your guests cause to the car, apart from normal wear.
- The owner can stop a booking if someone is unsafe, abusive or damaging the car.

### Photos and video

- If your booking includes a photographer, we confirm what you’ll get and when before you pay.
- You can use the finished photos and reels for yourself or your business.
- We ask you before we use photos of you or your guests in our marketing.

### Changing or cancelling a booking

- If you cancel 30 days or more before the event, we refund everything you’ve paid.
- If you cancel 7 to 29 days before, we keep the 50% deposit and refund anything paid above it.
- If you cancel less than 7 days before, we don’t refund the booking. If someone else books that time, we refund you everything except costs we can’t recover.
- You can move your date once at no charge if you tell us 14 days or more before the event and the car is free on the new date. A different duration or day may change the price.
- If the owner cancels, the car breaks down or we can’t deliver your booking, we offer you a similar car. If you don’t want it, we refund everything you’ve paid.
- If the weather or road makes driving unsafe, we find a new time with you. If we can’t agree on one, we refund you.
- We send refunds within 5 business days, to the payment method you used.
- You also have rights under the Australian Consumer Law. Nothing here limits them.

### For car owners: what you earn

- You keep 70% of the car price on every completed booking. Garage Club keeps 30%.
- The car price is what the customer pays for your car. It doesn’t include photography, video or other extras we arrange. For packages, it’s the price you set for your car alone for that duration.
- For example, if a customer pays $790 for your car and $800 for a photographer, you get $553. That’s 70% of $790.
- Card fees and advertising come out of our share, not yours.
- You set your car’s price. We won’t accept a booking at a lower price without asking you.

### For car owners: when you’re paid

- We pay you within 3 business days after the event, by transfer to your Australian bank account.
- If there’s a dispute about your part of the booking, we can hold the amount in dispute while we sort it out. We tell you why and pay the rest on time.
- If a customer cancels late and we keep money for your car, you get 70% of that amount within 3 business days after the original event date.
- If you cancel, there’s no payout for that booking.
- Your 70% includes any GST you have to pay. You look after your own tax. If you’re registered for GST, tell us before your first booking.
- Bookings and income aren’t guaranteed.

### For car owners: what we need from you

- You own the car or have authority to list it, and your listing is accurate.
- The car is registered, roadworthy and clean, and you hold a current licence for it.
- Your insurance covers paid bookings like these. Many private policies don’t, so check with your insurer before your first booking.
- You don’t carry customers or their guests in the car, even if they ask.
- You never drive for a booking after drinking alcohol or using drugs.
- You arrive on time, stay with the car and tell us straight away if you can’t make it.
- You work for yourself. You’re not an employee of Garage Club.
- You can take your car off the site at any time. Please still complete bookings you’ve already accepted.

### Everything else

- If something goes wrong, contact us first and we’ll try to fix it.
- We can update these terms. The version in place when a booking is confirmed applies to that booking.
- The law of Western Australia applies.
- Nothing in these terms limits your rights under the Australian Consumer Law.

## 11. Admin (/admin)

Only the site owner, signed in with ChatGPT. **Check this on the server for every /api/admin route, including photos.** Hiding the page is not security. Signed out screen: "Only the Garage Club site owner can see bookings and applications." with "Sign in with ChatGPT".

Same look as the site: concrete background, white cards, black menu on the left with oxblood counts, scrolling tabs on phones. Refresh every 30 seconds without losing anything being typed. Anything important asks once more in place before it happens. Show "Saved" or the real reason it failed.

1. **Overview:** headline "4 things need you" or "All caught up". List everything waiting, oldest first, with how long it has waited. Then owner payouts to make, then booking requests, paid bookings, requests that paid, confirmed sales, still owed to you, ad cost per paid booking, where requests come from and what they are for. Warn if alerts are not connected or the last one failed.
2. **Bookings:** filter by needs action, coming up, past, all. Each shows car photo, name, status, date, time, suburb, package, occasion and price, with Call and Email buttons. Steps: "Owner said yes" holds the time for 24 hours, or "Decline". Then record the deposit (agreed total, amount received, invoice number) to confirm it. Details show address, notes, where they came from and "Who gets what".
3. **Calendar:** one day at a time, a row per car, showing booked, held, requested, travel gap, blocked and open.
4. **Applications:** photos, owner, car, registration, value and prices, all readable. Record insurance (not checked, confirmed, not suitable), the date checked and a private note. Approve, request changes or decline, with a message to the owner. Warn before approving without confirmed insurance.
5. **Cars:** prices with "Fill in our suggested prices", weekly hours, gap between bookings, travel limit, blocked times, details, cover photo, live or paused, insurance, and the owner's private link (create, copy, turn off).
6. **Enquiries:** message, call and reply by email. Mark requests from outside the area.
7. **Settings:** business name, ABN, email, phone, postcodes, notice, ad spend, analytics and pixel IDs, replacement policies, package names, and a launch checklist.
8. **Activity:** every change, booking event and email.

**Who gets what:** owner share is 70% of the car price only, never of the photographer. If a customer pays $1,590 for a half day with a photographer and the car alone is $790, the owner gets $553. If the agreed total was changed by hand and the car price is unclear, show "Work out by hand" and let me enter the car price. Do not guess. Pay-by date is 3 business days after the event, skipping weekends and Western Australian public holidays.

**New, and not in the GitHub code. Add the server side, the database fields and the buttons:**

- **Record another payment.** A booking can have several payments, each with amount, date and invoice number. Paid is their sum. When it reaches the total, "Balance due" clears.
- **Record a refund**, with amount, date and reason.
- **Record an owner payout** per car per booking: amount, date and bank reference, then show "Owner paid". Overview lists only unpaid ones. Block a second payout for the same car and booking.

Keep existing bookings and carry their current paid amount over as the first payment.

## 12. Email alerts

Use Resend. Read RESEND_API_KEY, ALERT_EMAIL and FROM_EMAIL from server secrets. Tell me where to enter them. Never ask me to paste a key into chat.

To me, only at ALERT_EMAIL, after the record is saved:

1. "New booking: [car], [date], [price]" with reference, customer, contact details, occasion, package, time, suburb and notes. Start with "Outside area:" when it is.
2. "New enquiry from [name]" with the message.
3. "New car: [year] [make] [model]" with owner name, contact and suburb. Leave out registration and value.

Reply-to is the sender. Include a tap-to-call link and a link to /admin.

Build these too, but keep them switched off until I verify my own domain: customer request received, customer booking confirmed, owner application received, owner decision with my message.

A failed email never loses a booking or shows the customer an error. Save first, then send, retry up to 3 times, and never send the same alert twice. Log every attempt as sent or failed in Activity. Only log sent when Resend accepted it.

## 13. Rules the server must enforce

Never trust the browser. Work these out again on the server:

- Price, package, duration, opening hours, minimum hours, blocked times, travel gap, notice and 1 year limit.
- No double bookings. Two requests can ask for the same time, but only one can be held or confirmed, even if two are accepted at the same moment.
- Holds end after 24 hours without a deposit.
- Adult and guardian rules, Australian mobile format, 4 digit postcode, text lengths, photo type, size and count.
- A hidden "website" field catches bots. Limit repeated submissions.
- The public data never includes owner names, contact details, registration, value, private notes, insurance notes or customer details.
- Store money in cents. Save campaign tags (utm) with each request.
- Clean all form text before showing or emailing it.

## 14. Quality

- Works from 340px wide up, with no sideways scrolling. Tap targets at least 44px.
- Everything works by keyboard with a clear focus outline. Labels on every field, alt text on every photo, errors announced to screen readers. Text contrast at least 4.5 to 1.
- Photos load only when needed. The hero loads fast on a phone.

## 15. Prove it works

On the private preview, test and show me the result of each:

1. A booking with and without a photographer, one outside the area, and one school ball.
2. A car application with 4 photos, then approve it and see it on the site.
3. An enquiry.
4. Two requests for the same time. Accept one, and show the other cannot be accepted.
5. A deposit, the balance, then the owner payout on a $1,590 booking. The owner should get $553.
6. Signed out, /api/admin and its photos are refused.
7. A broken email key still saves the booking and logs the failure.
8. Phone and desktop screenshots of every page, including every admin tab.
9. The words "passenger discretion", "guest travel" and "1 hour" appear nowhere a customer or owner can see.

List what passed, what failed and what you could not test. Delete the test records after I have seen them. Then wait for me before publishing.

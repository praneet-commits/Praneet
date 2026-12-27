# Prompts for the ChatGPT project

**Use [full-site-prompt.md](full-site-prompt.md) instead if you want everything done in one go.** It covers both prompts below.

Otherwise, paste these into the project that built the original site. Do them in order, one at a time.

## 1. Put the new design live

```
Replace the public pages and the admin page of this site with the front end from https://github.com/praneet-commits/Praneet, branch claude/confident-faraday-a83dr4. Read its README first.

Keep exactly as they are: the database and all its data, every /api route, uploaded car photos, /owner, /booking/:token, and the ChatGPT sign in and sign out routes. Ignore the hosting folder.

/admin now uses the new design. It calls the same /api/admin routes with the same data. Every /api/admin route, including photos, must still check on the server that the signed-in user is the site owner. Do not rely on the page to hide anything.

Remove passenger and guest travel options from /owner and from emails.

Show me a private preview first. In it, check that:
1. /admin asks me to sign in, then shows my real cars, bookings and enquiries.
2. When signed out, /api/admin and /api/admin/photo links are refused.
3. A test booking, a test enquiry and a test car application all show up in /admin.
4. /owner and /booking links still work.

Tell me what you tested and what failed. Delete the test records after I have seen them. Do not publish until I say so.
```

## 2. Connect email alerts

```
Add email alerts to this site so I hear about every new booking request, contact enquiry and car application straight away. Change only what is needed for this.

First check that this site's server can make outbound HTTPS requests and store secrets. If it cannot, stop and tell me. Do not fake it or say it works.

Use Resend. Read these from secrets on the server, never from code or the browser:
- RESEND_API_KEY
- ALERT_EMAIL, the inbox that gets my alerts
- FROM_EMAIL, the sender address
Tell me exactly where to enter them. Do not ask me to paste the key into chat.

Alerts to me, sent only to ALERT_EMAIL, after the record has been saved:
1. New booking request. Subject: "New booking: [car], [date], [price]". Include reference, name, mobile, email, occasion, package, start and end time in Perth time, suburb, price and notes.
2. Request from outside my postcodes. Same details. Subject starts "Outside area:".
3. New enquiry. Subject: "New enquiry from [name]". Include their message.
4. New car application. Subject: "New car: [year] [make] [model]". Include owner name, mobile, email and suburb. Leave out registration and car value.
Make the mobile a tap-to-call link, set reply-to to the sender's email, and add a link to /admin.

Emails to customers and owners. Build these, but keep them off behind a setting until I have verified my own domain with Resend:
5. Customer, after a request: we have it, here is the reference, the time is not held yet, and no payment has been taken.
6. Customer, after a payment is recorded in admin: booking confirmed, with date, time, address, total, paid and owing.
7. Car owner, after an application: we have it and will be in touch.
8. Car owner, when I approve, decline or request changes: the new status and the message I wrote in admin.

Rules:
- A failed email must never lose a booking or show the customer an error. Save first, then send.
- Retry a failed send up to 3 times. Never send the same alert twice for one record.
- Record every attempt in the existing email log with created_at, channel "email", subject, and status "sent" or "failed", so it shows in admin under Activity. Only write "sent" when Resend accepted it. Never log the API key.
- Clean all form text before putting it in an email, and strip line breaks from subject lines.
- Skip alerts for anything caught by the hidden "website" spam field.
- Use Australian English and no em dashes.

If scheduled jobs are supported here, also remind me once when a booking request has waited 2 hours, only between 8 am and 8 pm Perth time. If they are not supported, tell me and skip it.

When done, submit one test booking, one test enquiry and one test application. Show me the email log for each. Then break the API key on purpose, submit another test booking, and show me it was still saved and logged as failed. Restore the key and delete the test records after I have seen them.
```

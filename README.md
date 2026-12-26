# Garage Club

Public website for Garage Club Perth. React, TypeScript and Vite.

    npm install
    npm run dev            # needs API_ORIGIN in .env.local, see .env.example
    npm test               # availability, pricing and request rules
    npm run build          # production site in dist/
    npm run build:preview  # one HTML file in dist-preview/ with a saved catalogue, sends nothing

## What it covers

Home, cars, car and booking request, occasions, how it works, questions, contact, list your car, terms, privacy, refunds.

It uses the existing backend on the same origin and changes nothing about it:

| Endpoint | Used for |
| --- | --- |
| `GET /api/catalog` | cars, packages, settings |
| `POST /api/requests` | booking requests |
| `POST /api/enquiries` | contact form |
| `POST /api/application` | car listings with photos |
| `POST /api/track` | funnel events |

## Not rebuilt

`/admin`, `/owner` and `/booking/:token` still belong to the existing app. When this goes live, keep those
routes and their assets served by the old build, and send every other path to `dist/index.html`.

## Where things are

- `src/lib/availability.ts`: date, time, price and search rules. Keep in step with the API.
- `src/lib/content.ts`: copy, questions, and what each package includes.
- `src/components/Garage.tsx`: the hero. Swap `src/assets/hero-garage.webp` to change the photo.
- `src/styles.css`: colours and type are at the top.

Suburb coordinates come from Matthew Proctor's Australian postcodes data.

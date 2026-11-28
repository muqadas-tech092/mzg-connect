# MZG CONNECT

Bilingual (English / Urdu, RTL) local business directory for Muzaffargarh, Punjab.

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind 3 · Framer Motion · MongoDB via Mongoose.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```
Without `MONGODB_URI` the site serves the businesses in `src/data/businesses.ts` and the listing form is closed.

## Environment
| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (database `mzg`). Special characters in the password must be URL-encoded. |
| `NEXT_PUBLIC_CONTACT_WHATSAPP` | Owner/admin WhatsApp, digits only (e.g. `923470145268`). Shown in the footer, contact page and "list your shop". |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional contact email. |
| `NEXT_PUBLIC_SITE_URL` | Public URL without trailing slash. Falls back to the Vercel production URL. |
| `ADMIN_SECRET` | Optional. Password for `/admin`. Leave empty and `/admin` stays off. |

## Data
- Real businesses live in `SEED_BUSINESSES` in `src/data/businesses.ts` (logos in `public/logos`, one stock photo per shop in `public/images/shops`). Nothing is invented: empty fields are hidden or shown as "to be added".
- `npm run seed` upserts them into MongoDB. After that, edit records in Atlas.
- Category photos for the home page: `src/lib/category-images.ts` and `public/images/categories`. Photos are free stock images, labelled as placeholders on the site.

## Listing requests
The "List your business" form posts to `POST /api/listings` and saves a `ListingRequest` (status `pending`). It is rate limited and has a honeypot field. Set `ADMIN_SECRET` and open `/admin` to read requests, open the owner's WhatsApp and mark each one approved or rejected. Approving does not publish anything by itself: add the shop to the `businesses` collection (or `SEED_BUSINESSES`) when you are ready.

## Motion
Opening shutter preloader (once per session, home only), split-text and image reveals, hero parallax, scroll progress line, count-up numbers, hover scramble on English labels and a pointer ring on mouse devices. All of it switches off for `prefers-reduced-motion`.

## Pages
`/` · `/businesses` · `/businesses/[slug]` · `/categories` · `/categories/[id]` · `/list-your-business` · `/about` · `/contact` · `/privacy` · `/admin` (noindex)

API: `GET /api/businesses?q=&category=`, `GET /api/businesses/[slug]`, `POST /api/listings`.

## Deploy
Push to `main`; Vercel builds it. Set the environment variables above in Vercel (Settings → Environment Variables) and allow Vercel to reach Atlas (Network Access).

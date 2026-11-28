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

## Business profiles
`/businesses/[slug]` is built only from the business record. Sections appear only when there is real data behind them:
- hero with cover photo, logo, category, breadcrumb, **WhatsApp**, **Call** and **Directions** buttons;
- "products / services" list (the title changes by category). Every line has its own WhatsApp enquiry button with a pre-filled message (business name, the item, and the MZG Connect profile link; Urdu when the site is in Urdu);
- facts (category, address, hours, phone, social links), about text, photo gallery, map, similar shops;
- a sticky WhatsApp / Call / Directions bar on phones.
Not shown, because the database has no such data: prices, offers, reviews, ratings. Nothing is invented. A "Verified" badge is not shown either until a verification field exists.

## Analytics (anonymous)
`POST /api/events { type, slug }` adds 1 to a daily counter in the `eventcounters` collection (`view`, `whatsapp`, `enquiry`, `call`, `directions`). No IP, cookie, or user id is stored. The profile page sends events through `components/ProfileTracker.tsx` (any element with `data-track="..."`). `/admin` shows the last 30 days per shop.

## MZG Assistant (chatbot)
Floating chat on every page (`components/Assistant.tsx`), backed by `POST /api/assistant { message, state?, slug?, coords? }`.
- It understands English, Roman Urdu and Urdu (shops by category, products such as "jute", services such as "dry clean", areas such as Main Bazar, "near me").
- **It answers only from the business records** (`lib/assistant.ts`). If nothing is listed (for example mobile phones or AC repair today) it says so and never guesses. Prices, ratings and hours are only repeated if they exist in the record; otherwise it points the visitor to WhatsApp.
- On a shop profile it knows which shop is open and answers about that shop alone.
- Location is used only if the visitor taps "Share my location"; it is sent for that one request and never stored. Only shops with saved coordinates can be sorted by distance.
- Input limit 300 characters, 20 messages per IP per minute, request body limit 4 KB. The business list is cached for 30 seconds.
- **No API key or outside AI service is needed or used.** Matching is rule-based on the database. To add a language model later, call it from `app/api/assistant/route.ts` with the records returned by `answer()` as its only context, and keep the key in a server environment variable.

## Database changes
- New collection `eventcounters` (created automatically).
- `businesses` gets one optional field, `galleryIsStock` (marks a gallery of stock photos); existing records are untouched.

## Pages
`/` · `/businesses` · `/businesses/[slug]` · `/categories` · `/categories/[id]` · `/list-your-business` · `/about` · `/contact` · `/privacy` · `/admin` (noindex)

API: `GET /api/businesses?q=&category=`, `GET /api/businesses/[slug]`, `POST /api/listings`, `POST /api/events`, `POST /api/assistant`.

## Deploy
Push to `main`; Vercel builds it. Set the environment variables above in Vercel (Settings → Environment Variables) and allow Vercel to reach Atlas (Network Access).

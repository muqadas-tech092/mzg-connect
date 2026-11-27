# MZG CONNECT

Next.js 15 + TypeScript + Tailwind + React Three Fiber + Framer Motion + MongoDB (Mongoose).

## Run
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```
Without `MONGODB_URI` the site serves the records in `src/data/businesses.ts`.

## Supplying the 10 real businesses
Edit `SEED_BUSINESSES` in `src/data/businesses.ts` (name, slug, category, description, address, **verified** lat/lng, phone, WhatsApp as digits e.g. `923001234567`, social links, hours, services, images in `public/` or a remote host added to `images.remotePatterns` in `next.config.mjs`). Set `isPlaceholder: false`. Anything left empty is hidden or shown as "to be added"; nothing is invented.
To use MongoDB: set `MONGODB_URI`, run `npm run seed`, then edit records in Atlas/Compass.

## Google Maps
1. Google Cloud Console: enable **Maps JavaScript API**.
2. Create an API key, restrict it by **HTTP referrer** (your domains + `localhost:3000/*`) and to that API only.
3. Map Management: create a **Map ID** (JavaScript, vector). 
4. Put them in `.env.local` as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`.
Markers only appear for businesses with real `lat`/`lng`; otherwise a fallback panel with directions links is shown.

## Notes
- The hero uses **Google Photorealistic 3D Maps** (`src/components/city/Google3DHero.tsx`). In Google Cloud enable **Maps JavaScript API** and **Map Tiles API** (Photorealistic 3D) for your key. Coverage and detail for Muzaffargarh depend on Google; if tiles fail to load, the hero falls back to a static panel. The 3D map uses the beta Maps JS channel, so API names may change.
- Hero markers appear only for businesses with verified `lat`/`lng`.
- Not implemented: admin dashboard, authentication, business-listing submission. "Get Your Business Listed" uses `NEXT_PUBLIC_CONTACT_WHATSAPP`/`EMAIL` and is disabled if neither is set.
- API: `GET /api/businesses?q=&category=`, `GET /api/businesses/[slug]`.

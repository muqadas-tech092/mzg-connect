# Per-business media

Each shop has its own folder: `public/images/shops/<slug>/`

- `promos/`   flyers and social media posts made for that shop (any size; shown uncropped)
- `services/` one photo per product or service (optional)
- other files: storefront / gallery photos

To show them, add to that business (seed data in `src/data/businesses.ts`, or the `promos` / `serviceItems` fields in MongoDB):

    promos: [{ src: "/images/shops/<slug>/promos/flyer-1.jpg", kind: "flyer", title: "Eid offer" }]
    serviceItems: [{ name: "Bridal makeup", description: "...", price: "Rs. ...", image: "/images/shops/<slug>/services/bridal.jpg" }]

Price and image appear only when supplied. Nothing is filled in automatically.

import type { Business, Category } from "@/lib/types";

export const CATEGORIES: Category[] = [
  { id: "restaurants-cafes", label: "Restaurants & Cafes", color: "#C77D67", blurb: "Places to eat, meet and linger." },
  { id: "fashion-clothing", label: "Fashion & Clothing", color: "#B69A68", blurb: "Clothing, footwear and everyday style." },
  { id: "electronics", label: "Electronics", color: "#2F6F73", blurb: "Devices, accessories and repairs." },
  { id: "beauty-personal-care", label: "Beauty & Personal Care", color: "#A9604B", blurb: "Salons, grooming and wellness." },
  { id: "healthcare", label: "Healthcare", color: "#3E7F5E", blurb: "Clinics, pharmacies and diagnostics." },
  { id: "education", label: "Education", color: "#6B5B8C", blurb: "Books, stationery and learning." },
  { id: "home-lifestyle", label: "Home & Lifestyle", color: "#8A6D3B", blurb: "Crockery, decor and household needs." },
  { id: "professional-services", label: "Professional Services", color: "#4A5A57", blurb: "Photography, cleaning and other services." },
];

const base = { logo: null, cover: null, gallery: [], address: null, lat: null, lng: null, phone: null, email: null, website: null, social: {}, openingHours: [] };

/**
 * Real business data supplied by the MZG CONNECT admin.
 * TODO for each: verified lat/lng (right-click the shop in Google Maps), cover/logo/gallery photos,
 * address text, opening hours. Missing fields are hidden, never invented.
 * WhatsApp numbers are stored with the 92 country code (the list gave them without it).
 */
export const SEED_BUSINESSES: Business[] = [
  {
    ...base, logo: "/logos/awami-cloth-house.png", id: "awami-cloth-house", slug: "awami-cloth-house", name: "Awami Cloth House", category: "fashion-clothing",
    openingHours: [{ day: "Daily", hours: "8:00 AM – 10:00 PM" }],
    cover: "/images/shops/awami-cloth-house/storefront.jpg",
    gallery: ["/images/shops/awami-cloth-house/inside-owner.jpg", "/images/shops/awami-cloth-house/shelves-1.jpg", "/images/shops/awami-cloth-house/shelves-2.jpg"],
    shortIntro: "Men & women eastern wear and fabrics.", description: "Awami Cloth House is a clothing brand in Muzaffargarh.",
    whatsapp: "923256209200", mapUrl: "https://maps.app.goo.gl/zRhSGLxGsPwkdmqa9", services: ["Printed fabrics", "Embroidered fabrics", "Plain & coloured fabrics", "Eastern wear"],
  },
  {
    ...base, logo: "/logos/fuji-digital-photo.png", id: "fuji-digital-photo", slug: "fuji-digital-photo", name: "Fuji Digital Photo", category: "professional-services",
    cover: "/images/shops/fuji-digital-photo/storefront-hero.jpg",
    shortIntro: "Photography and printing, frames and albums.", description: "Fuji Digital Photo offers pictures and photography, photo frames and albums.",
    whatsapp: "923017880168", phone: "0313-6006979", mapUrl: "https://maps.app.goo.gl/AHTj9GAREL5kE728A", services: ["Pictures", "Photography", "Frames", "Albums", "Video making", "Event management", "Printing", "Indian album specialist"],
  },
  {
    ...base, logo: "/logos/ather-book-center.png", id: "ather-book-center", slug: "ather-book-center", name: "Ather Book Center", category: "education",
    cover: "/images/shops/ather-book-center/storefront-hero.jpg",
    gallery: ["/images/shops/ather-book-center/storefront.jpg", "/images/shops/ather-book-center/shelves.jpg", "/images/shops/ather-book-center/bag-wall-1.jpg", "/images/shops/ather-book-center/bag-wall-2.jpg"],
    shortIntro: "Quality books and stationery.", description: "Ather Book Center is a stationery shop in Muzaffargarh.",
    whatsapp: "923088064373", mapUrl: "https://maps.app.goo.gl/AHTj9GAREL5kE728A", services: ["Books", "Stationery", "School bags"],
  },
  {
    ...base, logo: "/logos/modern-crockery-store.png", id: "modern-crockery-store", slug: "modern-crockery-store", name: "Modern Crockery Store", category: "home-lifestyle",
    gallery: ["/images/shops/modern-crockery-store/shop-window.jpg", "/images/shops/modern-crockery-store/white-plates.jpg", "/images/shops/modern-crockery-store/blue-floral-dishes.jpg", "/images/shops/modern-crockery-store/tea-cups-cabinet.jpg"],
    galleryIsStock: true,
    shortIntro: "Upgrade your home and kitchen with modern crockery.", description: "Modern Crockery Store sells crockery for the home.",
    whatsapp: "923046861520", mapUrl: "https://maps.app.goo.gl/6KBVWDUKwGmzeMkw8", services: ["Crockery", "Plates & dishes", "Tea cups"],
  },
  {
    ...base, logo: "/logos/glamour-star.png", id: "glamour-star", slug: "glamour-star", name: "Glamour Star", category: "beauty-personal-care",
    gallery: ["/images/shops/glamour-star/salon-interior.jpg", "/images/shops/glamour-star/bridal-makeup.jpg", "/images/shops/glamour-star/hair-styling.jpg", "/images/shops/glamour-star/manicure.jpg"],
    galleryIsStock: true,
    shortIntro: "Beauty parlour in Muzaffargarh.", description: "Glamour Star is a salon in Muzaffargarh.",
    /* Coordinates read from the owner-supplied Google Maps link, which resolves to a place named "Glamour Star". */
    lat: 30.0651277, lng: 71.1957094,
    whatsapp: "923146169597", mapUrl: "https://maps.app.goo.gl/qvV4K1G8dpLzT5zPA", services: ["Hair styling", "Bridal makeup", "Manicure"],
  },
  {
    ...base, logo: "/logos/malik-dry-cleaners.png", id: "malik-dry-cleaners", slug: "malik-dry-cleaners", name: "Malik Dry Cleaners", category: "professional-services",
    cover: "/images/shops/malik-dry-cleaners/storefront-hero.jpg",
    gallery: ["/images/shops/malik-dry-cleaners/storefront.jpg", "/images/shops/malik-dry-cleaners/hanging-covers.jpg", "/images/shops/malik-dry-cleaners/racks.jpg", "/images/shops/malik-dry-cleaners/counter-side.jpg"],
    shortIntro: "Dry cleaning, specialising in casual and everyday eastern wear.", description: "Malik Dry Cleaners offers dry cleaning services.",
    whatsapp: "923104416662", mapUrl: "https://maps.app.goo.gl/kpbF1jFoy4Diuc7N7", services: ["Dry cleaning", "Eastern wear cleaning", "Casual & everyday wear cleaning"],
  },
  {
    ...base, logo: "/logos/rehan-shoes.png", id: "rehan-shoes", slug: "rehan-shoes", name: "Rehan Shoes", category: "fashion-clothing",
    cover: "/images/shops/rehan-shoes/inside-hero.jpg",
    gallery: ["/images/shops/rehan-shoes/inside.jpg", "/images/shops/rehan-shoes/street-display.jpg", "/images/shops/rehan-shoes/sandals-display.jpg"],
    shortIntro: "Footwear shop stocking Skechers, Kette, Stylo, Dazin and more.",
    description: "Rehan Shoes is a footwear shop in Dubai Plaza market. We carry Skechers, Kette, Stylo, Dazin and more: slip-ons, knit sneakers, sandals and flats. Prices are available on request. Payment via JazzCash is possible for specific orders. You can visit anytime to view stock.",
    address: "Dubai Plaza market", /* TODO: the supplied text also said "501 Castro St, Mountain View, CA"; not used until confirmed */
    whatsapp: "923077826974", mapUrl: "https://maps.app.goo.gl/KP32eK5whq2fPR7h9",
    services: ["Slip-ons", "Knit sneakers", "Sandals", "Flats", "Brands: Skechers, Kette, Stylo, Dazin"],
  },
  {
    ...base, logo: "/logos/al-kareem-crockery-store.png", id: "al-kareem-crockery-store", slug: "al-kareem-crockery-store", name: "Al-Kareem Crockery Store", category: "home-lifestyle",
    cover: "/images/shops/al-kareem-crockery-store/storefront-hero.jpg",
    gallery: ["/images/shops/al-kareem-crockery-store/storefront.jpg", "/images/shops/al-kareem-crockery-store/steel-shelves.jpg", "/images/shops/al-kareem-crockery-store/plates-1.jpg", "/images/shops/al-kareem-crockery-store/plates-2.jpg"],
    shortIntro: "Fine crockery and tableware.", description: "Al-Kareem Crockery Store offers fine crockery and tableware.",
    /* TODO: Google Maps link and other details not supplied yet. */ whatsapp: "923036469490", services: ["Crockery", "Tableware", "Plates"],
  },
  {
    ...base, logo: "/logos/azan-drink-corner.png", id: "azan-drink-corner-shop", slug: "azan-drink-corner-shop", name: "Azan Drink Corner Shop", category: "restaurants-cafes",
    cover: "/images/shops/azan-drink-corner-shop/storefront-hero.jpg",
    gallery: ["/images/shops/azan-drink-corner-shop/storefront.jpg", "/images/shops/azan-drink-corner-shop/snacks-shelves.jpg", "/images/shops/azan-drink-corner-shop/counter-shelves.jpg", "/images/shops/azan-drink-corner-shop/cold-drinks.jpg"],
    shortIntro: "General store and refreshments: quality goods and fresh drinks.", description: "Azan Drink Corner Shop is a general store and refreshments shop offering quality goods and fresh drinks.",
    /* TODO: category is a best fit (no 'General store' category); Maps link and details not supplied yet. */ whatsapp: "923006774952", services: ["General store", "Fresh drinks", "Cold drinks", "Snacks"],
  },
  {
    ...base, logo: "/logos/velvet-bloom.png", id: "velvet-bloom-beauty-salon", slug: "velvet-bloom-beauty-salon", name: "Velvet Bloom Beauty Salon", category: "beauty-personal-care",
    cover: "/images/shops/velvet-bloom-beauty-salon/inside-hero.jpg",
    gallery: ["/images/shops/velvet-bloom-beauty-salon/inside.jpg", "/images/shops/velvet-bloom-beauty-salon/sign.jpg", "/images/shops/velvet-bloom-beauty-salon/chairs-and-mirrors.jpg"],
    shortIntro: "Beauty salon near Sahulat Bazar and the New General Bus Stand.", description: "Velvet Bloom is a beauty salon in Muzaffargarh, near Sahulat Bazar and the New General Bus Stand.",
    address: "Near Sahulat Bazar & New General Bus Stand, Muzaffargarh",
    /* Number from the owner's list (0307-6970365). The logo prints a different WhatsApp number, 0329-9487654: confirm which one to publish. */
    whatsapp: "923076970365", mapUrl: "https://maps.app.goo.gl/tLwYyz9vD2DC2d6Z8",
    /* TODO: coordinates, photos, hours not supplied yet. */ services: ["Beauty salon services", "Hair styling", "Makeup"],
  },
];

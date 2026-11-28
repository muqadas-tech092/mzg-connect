/** One representative stock photo per category (Pexels, free licence). Used only in the home "Explore categories" panel. */
const IMAGES: Record<string, string> = {
  "restaurants-cafes": "/images/categories/restaurants-cafes.jpg",
  "fashion-clothing": "/images/categories/fashion-clothing.jpg",
  electronics: "/images/categories/electronics.jpg",
  "beauty-personal-care": "/images/categories/beauty-personal-care.jpg",
  healthcare: "/images/categories/healthcare.jpg",
  education: "/images/categories/education.jpg",
  "home-lifestyle": "/images/categories/home-lifestyle.jpg",
  "professional-services": "/images/categories/professional-services.jpg",
};

export function categoryImage(id: string): string | null {
  return IMAGES[id] ?? null;
}

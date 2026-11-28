/** Illustrative photo for each shop (free stock, matched to what the shop sells) until it has its own photo. */
const SHOP_PHOTOS = new Set([
  "rehan-shoes", "fuji-digital-photo", "awami-cloth-house", "ather-book-center", "modern-crockery-store",
  "al-kareem-crockery-store", "glamour-star", "malik-dry-cleaners", "azan-drink-corner-shop", "velvet-bloom-beauty-salon",
]);

export function shopImage(slug: string): string | null {
  return SHOP_PHOTOS.has(slug) ? `/images/shops/${slug}.jpg` : null;
}

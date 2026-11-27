import type { CategoryId } from "@/lib/types";

const PATHS: Record<CategoryId, React.ReactNode> = {
  "restaurants-cafes": (
    <>
      <path d="M5 3v7a2 2 0 0 0 2 2v9M9 3v7M7 3v7" />
      <path d="M17 3c-2 2-3 5-3 8h3v10" />
    </>
  ),
  "fashion-clothing": <path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0Z" />,
  electronics: (
    <>
      <rect x="3" y="5" width="18" height="11" rx="1.5" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  "beauty-personal-care": (
    <>
      <path d="M12 3c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8Z" />
      <path d="M6 20h12" />
    </>
  ),
  healthcare: <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7Z" />,
  education: (
    <>
      <path d="m2 9 10-5 10 5-10 5Z" />
      <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-4.500" />
    </>
  ),
  "home-lifestyle": (
    <>
      <path d="M3 11 12 4l9 7" />
      <path d="M5 10v10h14V10M10 20v-6h4v6" />
    </>
  ),
  "professional-services": (
    <>
      <rect x="3" y="7" width="18" height="13" rx="1.5" />
      <path d="M9 7V4h6v3M3 13h18" />
    </>
  ),
};

export default function CategoryIcon({ id, className = "h-6 w-6" }: { id: CategoryId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {PATHS[id]}
    </svg>
  );
}

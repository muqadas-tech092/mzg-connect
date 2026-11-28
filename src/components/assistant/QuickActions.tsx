import type { QuickId } from "@/lib/assistant-text";

const ICONS: Record<QuickId, React.ReactNode> = {
  shops: <path d="M3 9l1.5-5h15L21 9M4 9v10h16V9M9 19v-5h6v5M3 9h18" />,
  restaurants: <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10M17 3v8" />,
  services: <path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5l-3 3-2.5-.5-.5-2.5z" />,
  nearby: <path d="M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10zM12 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />,
  offers: <path d="M20 12l-8 8-9-9V3h8l9 9zM7.5 7.5h.01" />,
  ask: <path d="M4 5h16v11H11l-5 4v-4H4zM10 9.5a2 2 0 1 1 2.8 1.8c-.6.3-.8.6-.8 1.2M12 14.4h.01" />,
};

/** The six quick-action cards of the welcome screen. */
export default function QuickActions({ items, onPick }: { items: { id: QuickId; label: string }[]; onPick: (id: QuickId) => void }) {
  return (
    <div className="mz-asst-quick">
      {items.map((q) => (
        <button key={q.id} type="button" onClick={() => onPick(q.id)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[q.id]}</svg>
          <span>{q.label}</span>
        </button>
      ))}
    </div>
  );
}

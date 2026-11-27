"use client";

/**
 * Decorative motion layer for the hero: slow aurora glows and rising lantern sparks.
 * Pure CSS animation (see globals.css), disabled automatically for reduced-motion users.
 */
const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 3 + ((i * 5) % 5),
  delay: -((i * 1.7) % 14),
  duration: 12 + ((i * 3) % 9),
  hue: i % 3 === 0 ? "#f3d58a" : i % 3 === 1 ? "#C2571A" : "#F2B134",
}));

export default function HeroMotion() {
  return (
    <div aria-hidden="true" className="hero-motion pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <span className="aurora aurora-a" />
      <span className="aurora aurora-b" />
      {SPARKS.map((s, i) => (
        <span
          key={i}
          className="spark"
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background: s.hue,
            boxShadow: `0 0 ${s.size * 3}px ${s.hue}`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        teal: { DEFAULT: "#14110F" },
        forest: "#2A2420",
        ivory: "#EFE8DA",
        sand: "#DDD2BD",
        terracotta: { DEFAULT: "#C2571A", dark: "#9A430F" },
        gold: "#B08A4B",
        charcoal: "#14110F",
        verified: "#2F6B4F",
      },
      fontFamily: {
        display: ["var(--font-instrument)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(58,15,30,.06), 0 12px 32px -12px rgba(58,15,30,.18)",
        lift: "0 2px 4px rgba(58,15,30,.08), 0 24px 48px -16px rgba(58,15,30,.28)",
      },
    },
  },
  plugins: [],
};

export default config;

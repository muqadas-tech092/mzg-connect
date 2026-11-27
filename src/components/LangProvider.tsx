"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT, type Lang, type TFn } from "@/lib/i18n";

interface Ctx { lang: Lang; t: TFn }
const LangContext = createContext<Ctx>({ lang: "en", t: makeT("en") });

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(lang) }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useT() {
  return useContext(LangContext);
}

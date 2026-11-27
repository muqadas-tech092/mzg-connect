"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE } from "@/lib/i18n";
import { useT } from "./LangProvider";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();

  const toggle = () => {
    const next = lang === "ur" ? "en" : "ur";
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      lang={lang === "ur" ? "en" : "ur"}
      aria-label={t("lang.switchLabel")}
      className={`rounded-full border border-white/30 px-3 py-1 text-xs font-semibold text-ivory transition-colors hover:bg-white/10 disabled:opacity-60 ${className}`}
    >
      {t("lang.switchTo")}
    </button>
  );
}

import { cookies } from "next/headers";
import { LANG_COOKIE, makeT, normalizeLang, type Lang, type TFn } from "@/lib/i18n";

/** Reads the visitor's language from the cookie (server components / route handlers). */
export async function getLang(): Promise<Lang> {
  return normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getT(): Promise<{ lang: Lang; t: TFn; dir: "ltr" | "rtl" }> {
  const lang = await getLang();
  return { lang, t: makeT(lang), dir: lang === "ur" ? "rtl" : "ltr" };
}

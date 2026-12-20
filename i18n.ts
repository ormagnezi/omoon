import en from "@/locales/en.json";
import he from "@/locales/he.json";

export const locales = ["en", "he"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "omoon-locale";

/** English is the source of truth; a missing Hebrew key is a type error. */
export type Dictionary = typeof en;
const dictionaries: Record<Locale, Dictionary> = { en, he };

const meta: Record<Locale, { dir: "ltr" | "rtl"; intl: string; label: string; og: string }> = {
  en: { dir: "ltr", intl: "en-GB", label: "English", og: "en_US" },
  he: { dir: "rtl", intl: "he-IL", label: "עברית", og: "he_IL" },
};

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
export const getDictionary = (locale: Locale) => dictionaries[locale];
export const getLocaleMeta = (locale: Locale) => meta[locale];

export function formatPrice(locale: Locale, amount: number, currency: string) {
  return new Intl.NumberFormat(locale === "he" ? "he-IL" : "en-IL", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}

import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE, locales } from "@/lib/i18n";

/** Sends "/" to the visitor's saved language, then their browser language, then English. */
export function proxy(request: NextRequest) {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const accepted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.trim().slice(0, 2).toLowerCase())
    .map((code) => (code === "iw" ? "he" : code));
  const locale =
    saved && isLocale(saved)
      ? saved
      : (accepted.find((code) => (locales as readonly string[]).includes(code)) ?? defaultLocale);
  return NextResponse.redirect(new URL(`/${locale}`, request.url));
}

export const config = { matcher: "/" };

import { site } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import type { EventName } from "@/lib/schemas";

/**
 * Analytics is off by default. It sends only when all of these hold:
 * the feature flag is on, the visitor agreed, and the browser sends no
 * Global Privacy Control or Do Not Track signal.
 */
export const CONSENT_KEY = "omoon-analytics";
export type Consent = "granted" | "denied" | null;

export function readConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}
export function writeConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* Storage is blocked: the choice simply is not remembered. */
  }
}
export function hasPrivacySignal() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

export function track(
  name: EventName,
  locale: Locale,
  props: Record<string, string | number | boolean> = {},
) {
  if (!site.features.analytics || typeof window === "undefined") return;
  if (hasPrivacySignal() || readConsent() !== "granted") return;
  void fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, locale, props }),
    keepalive: true,
  }).catch(() => undefined);
}

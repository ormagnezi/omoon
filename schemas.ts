import { z } from "zod";
import { locales } from "@/lib/i18n";

const locale = z.enum(locales);
/** Hidden field. People leave it empty; simple bots fill it in. */
const trap = z.string().max(200).optional().default("");

export const eventNames = [
  "landing_page_view",
  "hero_cta_click",
  "lunar_interaction",
  "product_section_view",
  "language_selected",
  "addon_selected",
  "calendar_interaction",
  "card_preview_interaction",
  "cart_opened",
  "checkout_started",
] as const;

export const eventSchema = z.object({
  name: z.enum(eventNames),
  locale,
  props: z.record(z.string().max(40), z.union([z.string().max(80), z.number(), z.boolean()])).default({}),
  website: trap,
});
export type EventName = (typeof eventNames)[number];

/** Machine-readable results. The interface turns these into localized messages. */
export type ApiCode =
  | "ok"
  | "invalid"
  | "rejected"
  | "rate_limited"
  | "storage_not_configured"
  | "storage_failed"
  | "incomplete"
  | "checkout_not_configured"
  | "checkout_failed";

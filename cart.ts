/**
 * The cart: the lamp (any quantity, including none) and up to one of each personalized card.
 * It starts empty; nothing is added without the customer choosing it.
 * Shared by the browser and the checkout route, which recalculates every price itself.
 */
import { z } from "zod";
import { site } from "@/config/site";
import { parseBirthDate } from "@/lib/zodiac";

export const addonIds = ["zodiacCard", "scratchCard"] as const;
export type AddonId = (typeof addonIds)[number];
export type Template = (typeof site.cards.templates)[number];
export type ScratchDesign = (typeof site.cards.scratchDesigns)[number];

const text = (max: number) => z.string().max(max).default("");

export const greetingCardSchema = z.object({
  template: z.enum(site.cards.templates).default("moonCycle"),
  name: text(site.cards.nameMaxLength),
  /** "YYYY-MM-DD" or empty. */
  birth: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/).default(""),
  /** Index of a suggested greeting, or "custom". */
  greeting: z.union([z.number().int().min(0).max(site.cards.greetingCount - 1), z.literal("custom")]).default(0),
  custom: text(site.cards.messageMaxLength),
  showSign: z.boolean().default(true),
  showMoon: z.boolean().default(true),
});
export type GreetingCard = z.infer<typeof greetingCardSchema>;

export const scratchCardSchema = z.object({
  design: z.enum(site.cards.scratchDesigns).default("silver"),
  to: text(site.cards.nameMaxLength),
  from: text(site.cards.nameMaxLength),
  /** Index of a suggested message, or "custom". */
  message: z.union([z.number().int().min(0).max(site.cards.greetingCount - 1), z.literal("custom")]).default(0),
  custom: text(site.cards.messageMaxLength),
});
export type ScratchCard = z.infer<typeof scratchCardSchema>;

export const cartSchema = z.object({
  quantity: z.number().int().min(0).max(site.product.maxQuantity).default(0),
  zodiacCard: greetingCardSchema.nullable().default(null),
  scratchCard: scratchCardSchema.nullable().default(null),
});
export type Cart = z.infer<typeof cartSchema>;

export const emptyCart = (): Cart => cartSchema.parse({});
export const newGreetingCard = (): GreetingCard => greetingCardSchema.parse({});
export const newScratchCard = (): ScratchCard => scratchCardSchema.parse({});

export function lines(cart: Cart) {
  const { lamp, addons } = site.pricing;
  const out: { id: "lamp" | AddonId; unit: number; quantity: number; total: number }[] = [];
  if (cart.quantity > 0) out.push({ id: "lamp", unit: lamp.amount, quantity: cart.quantity, total: lamp.amount * cart.quantity });
  for (const id of addonIds) if (cart[id]) out.push({ id, unit: addons[id].amount, quantity: 1, total: addons[id].amount });
  return out;
}

export const cartTotal = (cart: Cart) => lines(cart).reduce((sum, l) => sum + l.total, 0);
export const itemCount = (cart: Cart) => cart.quantity + addonIds.filter((id) => cart[id]).length;

/** What still has to be filled in before a card can be printed. */
export function missing(cart: Cart) {
  const issues: ("zodiacName" | "zodiacBirth" | "zodiacMessage" | "scratchMessage")[] = [];
  const z = cart.zodiacCard;
  if (z) {
    if (!z.name.trim()) issues.push("zodiacName");
    if (!parseBirthDate(z.birth)) issues.push("zodiacBirth");
    if (z.greeting === "custom" && !z.custom.trim()) issues.push("zodiacMessage");
  }
  const s = cart.scratchCard;
  if (s && s.message === "custom" && !s.custom.trim()) issues.push("scratchMessage");
  return issues;
}

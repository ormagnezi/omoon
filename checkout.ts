import "server-only";
import type { Cart } from "@/lib/cart";
import { cartTotal, lines } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";

/**
 * Payment providers plug in here. Each one turns a validated cart into a hosted payment
 * page, so card details never reach this site. None is configured by default, and then
 * checkout honestly reports that payment is not available: no order is created.
 *
 * To connect a provider (for example Grow, PayPlus, Cardcom or Stripe), implement
 * `createSession` with its API, register it in `providers`, and set PAYMENT_PROVIDER.
 * Create the order record only from the provider's signed webhook, after payment succeeds.
 */
export interface CheckoutSession { url: string }
export interface PaymentProvider {
  createSession(input: { cart: Cart; locale: Locale; lines: ReturnType<typeof lines>; total: number; returnUrl: string }): Promise<CheckoutSession>;
}

const providers: Record<string, PaymentProvider> = {
  // grow: growProvider,
};

export function getProvider(): PaymentProvider | null {
  const name = process.env.PAYMENT_PROVIDER;
  return name ? (providers[name] ?? null) : null;
}

export function summarize(cart: Cart) {
  return { lines: lines(cart), total: cartTotal(cart) };
}

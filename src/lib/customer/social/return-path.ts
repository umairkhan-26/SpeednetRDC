// Where a visitor goes once signed in with Google or Apple: their account, or
// back to the checkout they left, with the same plan. Server-only.

/** The checkout the sign-in started from. */
export interface CheckoutReturn {
  planId: string;
  /** "Add to my SIM" was chosen. */
  topUp: boolean;
  /** Paying for the cart (kept in the browser) rather than one plan. */
  cart?: boolean;
}

export function checkoutPath(locale: string, checkout: CheckoutReturn, extra: Record<string, string> = {}): string {
  const plan: Record<string, string> = checkout.cart ? { cart: "1" } : { plan: checkout.planId, ...(checkout.topUp ? { mode: "topup" } : {}) };
  const query = new URLSearchParams({ ...plan, ...extra });
  return `/${locale}/checkout?${query}`;
}

export const signedInPath = (locale: string, checkout?: CheckoutReturn) => (checkout ? checkoutPath(locale, checkout) : `/${locale}/account`);

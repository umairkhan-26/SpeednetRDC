// The shopping cart's rules, shared by the browser and the checkout API.

/** Most eSIMs one payment can buy. */
export const MAX_CART_ESIMS = 10;

export interface CartLine {
  planId: string;
  quantity: number;
}

export const countEsims = (lines: { quantity: number }[]) => lines.reduce((sum, line) => sum + line.quantity, 0);

/**
 * Reads a cart sent by a browser: same plans merged, whole quantities only.
 * Null when it isn't a usable cart (empty, malformed or over the limit).
 */
export function parseCart(value: unknown): CartLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_CART_ESIMS) return null;
  const quantities = new Map<string, number>();
  for (const line of value) {
    const planId = (line as { planId?: unknown } | null)?.planId;
    const quantity = (line as { quantity?: unknown } | null)?.quantity;
    if (typeof planId !== "string" || !Number.isInteger(quantity) || (quantity as number) < 1) return null;
    quantities.set(planId, (quantities.get(planId) ?? 0) + (quantity as number));
  }
  const lines = [...quantities].map(([planId, quantity]) => ({ planId, quantity }));
  return countEsims(lines) <= MAX_CART_ESIMS ? lines : null;
}

const TAX_RATE = 0.05;

export interface OrderTotals {
  subtotal: number;
  taxesAndFees: number;
  /** Taken off by a promo code; 0 without one. */
  discount: number;
  /** What is actually charged. */
  total: number;
}

export function calculateOrderTotals(planPrice: number, percentOff = 0): OrderTotals {
  const taxesAndFees = Math.round(planPrice * TAX_RATE * 100) / 100;
  const fullCents = Math.round((planPrice + taxesAndFees) * 100);
  const discountCents = Math.round((fullCents * percentOff) / 100);
  return {
    subtotal: planPrice,
    taxesAndFees,
    discount: discountCents / 100,
    total: (fullCents - discountCents) / 100,
  };
}

/** A cart's totals: each eSIM's fee is rounded by itself, exactly as it is charged. */
export function calculateCartTotals(items: { plan: { price: number }; quantity: number }[], percentOff = 0): OrderTotals {
  const cents = items.reduce(
    (sum, { plan, quantity }) => {
      const one = calculateOrderTotals(plan.price, percentOff);
      return {
        subtotal: sum.subtotal + Math.round(one.subtotal * 100) * quantity,
        taxesAndFees: sum.taxesAndFees + Math.round(one.taxesAndFees * 100) * quantity,
        discount: sum.discount + Math.round(one.discount * 100) * quantity,
        total: sum.total + Math.round(one.total * 100) * quantity,
      };
    },
    { subtotal: 0, taxesAndFees: 0, discount: 0, total: 0 },
  );
  return { subtotal: cents.subtotal / 100, taxesAndFees: cents.taxesAndFees / 100, discount: cents.discount / 100, total: cents.total / 100 };
}

// A plan costs its listed price: nothing is added at checkout.
export interface OrderTotals {
  subtotal: number;
  /** Taken off by a promo code; 0 without one. */
  discount: number;
  /** What is actually charged. */
  total: number;
}

export function calculateOrderTotals(planPrice: number, percentOff = 0): OrderTotals {
  const fullCents = Math.round(planPrice * 100);
  const discountCents = Math.round((fullCents * percentOff) / 100);
  return {
    subtotal: planPrice,
    discount: discountCents / 100,
    total: (fullCents - discountCents) / 100,
  };
}

/** A cart's totals: each eSIM is rounded by itself, exactly as it is charged. */
export function calculateCartTotals(items: { plan: { price: number }; quantity: number }[], percentOff = 0): OrderTotals {
  const cents = items.reduce(
    (sum, { plan, quantity }) => {
      const one = calculateOrderTotals(plan.price, percentOff);
      return {
        subtotal: sum.subtotal + Math.round(one.subtotal * 100) * quantity,
        discount: sum.discount + Math.round(one.discount * 100) * quantity,
        total: sum.total + Math.round(one.total * 100) * quantity,
      };
    },
    { subtotal: 0, discount: 0, total: 0 },
  );
  return { subtotal: cents.subtotal / 100, discount: cents.discount / 100, total: cents.total / 100 };
}

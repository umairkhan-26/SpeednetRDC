const TAX_RATE = 0.05;

export interface OrderTotals {
  subtotal: number;
  taxesAndFees: number;
  total: number;
}

export function calculateOrderTotals(planPrice: number): OrderTotals {
  const taxesAndFees = Math.round(planPrice * TAX_RATE * 100) / 100;
  return {
    subtotal: planPrice,
    taxesAndFees,
    total: Math.round((planPrice + taxesAndFees) * 100) / 100,
  };
}

/** A cart's totals: each eSIM's fee is rounded by itself, exactly as it is charged. */
export function calculateCartTotals(items: { plan: { price: number }; quantity: number }[]): OrderTotals {
  const cents = items.reduce(
    (sum, { plan, quantity }) => {
      const one = calculateOrderTotals(plan.price);
      return {
        subtotal: sum.subtotal + Math.round(one.subtotal * 100) * quantity,
        taxesAndFees: sum.taxesAndFees + Math.round(one.taxesAndFees * 100) * quantity,
        total: sum.total + Math.round(one.total * 100) * quantity,
      };
    },
    { subtotal: 0, taxesAndFees: 0, total: 0 },
  );
  return { subtotal: cents.subtotal / 100, taxesAndFees: cents.taxesAndFees / 100, total: cents.total / 100 };
}

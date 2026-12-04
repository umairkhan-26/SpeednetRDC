// SERVER-ONLY (uses confidential plan costs): what rewards do to one payment.
import { getPlanCostEur } from "@/lib/checkout/plan-cost";
import { calculateOrderTotals } from "@/lib/pricing";
import { findReferrer } from "./repository";
import { FRIEND_PERCENT, friendDiscountAllowed } from "./rules";

export interface QuoteLine {
  plan: { id: string; price: number };
  quantity: number;
}

export interface FriendQuote {
  referrer: string;
  percent: number;
  discountCents: number;
}

/**
 * The invite discount for this payment, or why there is none: "customer" (the
 * code doesn't count for this buyer) or "order" (this order doesn't qualify).
 */
export async function friendQuote(code: string, buyerEmail: string, lines: QuoteLine[]): Promise<FriendQuote | "customer" | "order"> {
  const referrer = await findReferrer(code, buyerEmail);
  if (!referrer) return "customer";
  let paid = 0;
  let discount = 0;
  let cost = 0;
  for (const { plan, quantity } of lines) {
    const totals = calculateOrderTotals(plan.price, FRIEND_PERCENT);
    const planCost = getPlanCostEur(plan.id);
    if (planCost === null) return "order";
    paid += Math.round(totals.total * 100) * quantity;
    discount += Math.round(totals.discount * 100) * quantity;
    cost += Math.round(planCost * 100) * quantity;
  }
  return friendDiscountAllowed(paid, discount, cost) ? { referrer, percent: FRIEND_PERCENT, discountCents: discount } : "order";
}

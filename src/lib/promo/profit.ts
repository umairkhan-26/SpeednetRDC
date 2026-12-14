// SERVER-ONLY (uses confidential plan costs).
import { getPlanCostEur } from "@/lib/checkout/plan-cost";
import { calculateOrderTotals } from "@/lib/pricing";
import { keepsProfit } from "./rules";

export interface ProfitLine {
  plan: { id: string; price: number };
  quantity: number;
}

/** Whether these plans, with this discount, still earn something. */
export function discountKeepsProfit(percent: number, lines: ProfitLine[]): boolean {
  let paid = 0;
  let cost = 0;
  for (const { plan, quantity } of lines) {
    const planCost = getPlanCostEur(plan.id);
    if (planCost === null) return false;
    paid += Math.round(calculateOrderTotals(plan.price, percent).total * 100) * quantity;
    cost += Math.round(planCost * 100) * quantity;
  }
  return lines.length > 0 && keepsProfit(paid, cost);
}

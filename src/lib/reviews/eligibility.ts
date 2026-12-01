import { orderKind } from "@/lib/checkout/order-kind";
import type { CheckoutOrder } from "@/lib/checkout/orders-repository";

/**
 * An order a review can be written for: paid with real money. A refunded
 * order still counts, so an unhappy customer who has a link isn't shut out.
 */
export function canReview(order: Pick<CheckoutOrder, "status" | "stripeCheckoutSessionId">): boolean {
  return (order.status === "completed" || order.status === "refunded") && orderKind(order.stripeCheckoutSessionId) === "live";
}

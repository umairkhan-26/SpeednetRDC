import { NextResponse } from "next/server";
import { getStripe } from "@/lib/checkout/stripe";
import { getPlanForOrder } from "@/data/plans";
import { listOrdersByStripeCheckoutSessionId, markOrderPaid, recordBillingCountry, type CheckoutOrder } from "@/lib/checkout/orders-repository";
import { getMetaConsent } from "@/lib/meta/consent-repository";
import { coinsEarnedByOrders, isRewardsEnabled } from "@/lib/rewards/repository";

/** Where a payment's eSIMs stand, taken together: done only when every one is. */
function overallProvisioning(orders: CheckoutOrder[]): CheckoutOrder["provisioningStatus"] {
  if (orders.every((o) => o.provisioningStatus === "provisioned")) return "provisioned";
  if (orders.some((o) => o.provisioningStatus === "pending" || o.provisioningStatus === "activating")) return "pending";
  return "failed";
}

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "session_id is required" }, { status: 400 });
  }

  // One order, or several for a cart; the first one stands for the payment.
  let orders = await listOrdersByStripeCheckoutSessionId(sessionId);
  if (orders.length === 0) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // The webhook is the source of truth, but it can lag behind the browser
  // redirect back from Stripe by a second or two. If an order is still
  // 'pending' here, ask Stripe directly once and reconcile immediately
  // rather than making the customer wait out the full webhook delay.
  if (orders.some((o) => o.status === "pending")) {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") {
      const paymentIntentId =
        typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);
      for (const order of orders) {
        await markOrderPaid(order.id, paymentIntentId);
        await recordBillingCountry(order.id, session.customer_details?.address?.country);
      }
      orders = await listOrdersByStripeCheckoutSessionId(sessionId);
    }
  }

  const [order] = orders;
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  const completed = order.status === "completed";
  const total = Math.round(orders.reduce((sum, o) => sum + Number(o.amountEur), 0) * 100) / 100;

  // For the browser Purchase event, only when the buyer accepted Meta
  // cookies; its event_id matches the server event so Meta counts it once.
  const consent = completed ? await getMetaConsent(order.id).catch(() => null) : null;
  const planIds = [...new Set(orders.flatMap((o) => (o.planId ? [o.planId] : [])))];

  // The private order page (which shows the activation code) is the
  // customer's destination once paid; the checkout session id in the
  // success URL is itself an unguessable secret only the buyer has.
  return NextResponse.json({
    status: order.status,
    provisioningStatus: overallProvisioning(orders),
    productType: order.productType,
    coinsEarned: completed && isRewardsEnabled() ? await coinsEarnedByOrders(orders.map((o) => o.id)).catch(() => 0) : 0,
    accessToken: completed ? order.accessToken : null,
    // A cart: each eSIM with its own private page.
    esims:
      completed && orders.length > 1
        ? orders.map((o) => ({
            orderId: o.id,
            planName: o.planName,
            // So the page can name the plan in the visitor's language.
            plan: (o.planId ? getPlanForOrder(o.planId) : null) ?? null,
            provisioningStatus: o.provisioningStatus,
            accessToken: o.accessToken,
          }))
        : null,
    metaPurchase: consent ? { eventId: consent.eventId, value: total, currency: "EUR", contentId: order.planId, contentIds: planIds, items: orders.length } : null,
    // For the Google and TikTok purchase events, which the browser only sends
    // if the buyer accepted their cookies. Order facts only, no personal data.
    purchase: completed
      ? {
          transactionId: `ORD-${order.id}`,
          value: total,
          currency: "EUR",
          contentId: order.productType === "physical_sim" ? "physical_sim" : order.planId,
          contentName: order.productType === "physical_sim" ? "SpeedNetRDC SIM card" : orders.length > 1 ? `${orders.length} eSIMs` : order.planName,
        }
      : null,
  });
}

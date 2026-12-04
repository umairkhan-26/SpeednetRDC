import { after, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/checkout/stripe";
import { markOrderFailed, markOrderPaid, recordBillingCountry } from "@/lib/checkout/orders-repository";
import { provisionEsimOrder } from "@/lib/transatel/provisioning";
import { recordStripeFeeForOrder } from "@/lib/checkout/stripe-fees";
import { sendMetaPurchase } from "@/lib/meta/capi";
import { fulfilPaidPhysicalSim } from "@/lib/checkout/physical-fulfilment";
import { sendReferralNotice } from "@/lib/rewards/notify";

/** The orders a payment is for: one, or several for a cart (order_ids), the lead order first. */
function orderIdsFromMetadata(metadata: Stripe.Metadata | null | undefined): number[] {
  const raw = metadata?.order_ids || metadata?.order_id;
  if (!raw) return [];
  return raw.split(",").map(Number).filter((id) => Number.isInteger(id) && id > 0);
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return new NextResponse("Webhook not configured", { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return new NextResponse("Webhook signature verification failed", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderIds = orderIdsFromMetadata(session.metadata);
      if (orderIds.length > 0 && session.payment_status === "paid") {
        const [orderId] = orderIds;
        const paymentIntentId =
          typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);
        // All marked paid before anything slow, so none is left behind.
        for (const id of orderIds) {
          await markOrderPaid(id, paymentIntentId);
          await recordBillingCountry(id, session.customer_details?.address?.country);
        }
        // SIM card orders: save the shipping address, email "on its way".
        // No-op for eSIM and top-up orders (provisioned just below).
        await fulfilPaidPhysicalSim(orderId, session);
        // Meta Conversions API Purchase, only if the buyer accepted Meta
        // cookies. It runs after Stripe has its response, never throws, and
        // doesn't depend on provisioning succeeding.
        after(() => sendMetaPurchase(orderId));
        // "Your friend ordered": only for a payment that used an invite. Never throws.
        after(() => sendReferralNotice(orderId));
        // Always attempt provisioning, even if the success page marked the
        // order paid first — gating this on "we flipped it to paid" used to
        // skip provisioning entirely in that race. provisionEsimOrder claims
        // the order atomically, so duplicate deliveries are no-ops.
        const deliver = async () => {
          // One eSIM at a time; a failure is recorded on its order and the rest carry on.
          for (const id of orderIds) await provisionEsimOrder(id);
          // After provisioning, so it can never delay or block an eSIM.
          for (const id of orderIds) await recordStripeFeeForOrder(id, paymentIntentId);
        };
        // Several eSIMs take longer than Stripe waits for an answer, so a
        // cart is delivered right after replying. A cart interrupted by a
        // restart shows on the admin dashboard as needing attention.
        if (orderIds.length > 1) after(deliver);
        else await deliver();
      }
      break;
    }
    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      for (const orderId of orderIdsFromMetadata(session.metadata)) await markOrderFailed(orderId);
      break;
    }
    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      for (const orderId of orderIdsFromMetadata(paymentIntent.metadata)) await markOrderFailed(orderId);
      break;
    }
  }

  return new NextResponse("ok", { status: 200 });
}

import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { isValidEmail, isValidFullName, isValidPhone } from "@/lib/validation";
import { getAppUrl, getStripe } from "@/lib/checkout/stripe";
import { attachStripeCheckoutSession, createPhysicalSimOrder } from "@/lib/checkout/orders-repository";
import { getCustomerEmail } from "@/lib/customer/session";
import { COIN_SESSION_MINUTES, isRewardsEnabled, recordCoins, withCoinLock } from "@/lib/rewards/repository";
import { coinsForCheckout } from "@/lib/rewards/spend";
import { coinsForPayment } from "@/lib/rewards/rules";
import { getIncludedPlan, getPhysicalSimTaxMode, includedPlanFacts, isPhysicalSimEnabled, physicalSimPricing, SHIPPING_COUNTRIES } from "@/lib/physical-sim";

/**
 * Starts checkout for one SpeedNetRDC SIM card: the card and shipping as two
 * lines (plus the 5% line, or VAT, depending on PHYSICAL_SIM_TAX_MODE), and
 * Stripe collects a shipping address in one of the 31 countries we ship to.
 * Prices come from the server. Off unless PHYSICAL_SIM_ENABLED is "true".
 */
export async function POST(request: Request) {
  if (!isPhysicalSimEnabled()) {
    return NextResponse.json({ error: "SIM cards aren't on sale yet." }, { status: 404 });
  }

  let body: { fullName?: unknown; email?: unknown; phone?: unknown; locale?: unknown; useCoins?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { fullName, email, phone, locale } = body;
  if (typeof fullName !== "string" || typeof email !== "string" || !isValidFullName(fullName) || !isValidEmail(email) || typeof phone !== "string" || !isValidPhone(phone)) {
    return NextResponse.json({ error: "Enter a valid name, email address and phone number" }, { status: 400 });
  }
  const resolvedLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const pricing = physicalSimPricing(getPhysicalSimTaxMode());

  const rewards = isRewardsEnabled();
  const coinOwner = rewards && body.useCoins === true ? await getCustomerEmail() : null;
  const totalCents = Math.round(pricing.totalEur * 100);
  let coinsUsed = 0;
  const placeOrder = async () => {
    const order = await createPhysicalSimOrder({
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      amountEur: (totalCents - coinsUsed) / 100,
      shippingEur: pricing.shippingEur,
      locale: resolvedLocale,
      includedPlanId: getIncludedPlan().id,
    });
    if (coinOwner) await recordCoins("spend", order.id, coinOwner, coinsUsed);
    if (rewards) await recordCoins("earn", order.id, email.trim(), coinsForPayment(totalCents - coinsUsed));
    return order;
  };
  const order = coinOwner
    ? await withCoinLock(coinOwner, async () => {
        coinsUsed = await coinsForCheckout(coinOwner, totalCents);
        return placeOrder();
      })
    : await placeOrder();

  const appUrl = getAppUrl();
  const coupon = coinsUsed > 0 ? await getStripe().coupons.create({ amount_off: coinsUsed, currency: "eur", duration: "once", max_redemptions: 1, name: "SpeedNet Coins" }) : null;

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer_email: email.trim(),
    line_items: pricing.lines.map((line) => ({
      price_data: {
        currency: "eur",
        unit_amount: Math.round(line.amountEur * 100),
        product_data: {
          name: line.key === "sim" ? "SpeedNetRDC SIM card" : line.key === "shipping" ? "Worldwide shipping (3–5 working days)" : "Taxes & fees",
          ...(line.key === "sim" ? { description: `Physical SIM card with ${includedPlanFacts().gb} of international data included (valid ${includedPlanFacts().days} days) — yours to keep.` } : {}),
        },
      },
      quantity: 1,
    })),
    shipping_address_collection: {
      allowed_countries: [...SHIPPING_COUNTRIES] as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
    },
    success_url: `${appUrl}/${resolvedLocale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/${resolvedLocale}/physical-sim`,
    metadata: { order_id: String(order.id), product: "physical_sim" },
    payment_intent_data: { metadata: { order_id: String(order.id), product: "physical_sim" } },
    ...(coupon ? { discounts: [{ coupon: coupon.id }], expires_at: Math.floor(Date.now() / 1000) + COIN_SESSION_MINUTES * 60 } : {}),
  });

  await attachStripeCheckoutSession(order.id, session.id);
  if (!session.url) {
    return NextResponse.json({ error: "Stripe did not return a checkout URL" }, { status: 502 });
  }
  return NextResponse.json({ url: session.url });
}

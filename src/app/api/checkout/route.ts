import { NextResponse } from "next/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getPlanById } from "@/data/plans";
import { countEsims, parseCart } from "@/lib/cart";
import { calculateCartTotals, calculateOrderTotals } from "@/lib/pricing";
import { isValidEmail, isValidFullName, isValidPhone } from "@/lib/validation";
import { resolveDestination } from "@/lib/checkout/destination";
import { getAppUrl, getStripe } from "@/lib/checkout/stripe";
import { attachStripeCheckoutSession, createPendingOrder, recordNoReminders, recordWithdrawalConsent } from "@/lib/checkout/orders-repository";
import { legalPagesLive } from "@/lib/legal";
import { ESIM_CHECKOUT_PAUSED_ERROR, isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { countAvailableEsims } from "@/lib/transatel/inventory";
import { recordMetaConsent } from "@/lib/meta/consent-repository";
import { isTopUpEnabled } from "@/lib/topup";
import { findTopUpTarget } from "@/lib/sims/eligibility";
import { getClientIp, isRateLimited, rateLimitBucket, recordAttempt } from "@/lib/auth/rate-limit";
import { findUsablePromo, LIMITED_CODE_SESSION_MINUTES, recordOrderPromo, withPromoLock } from "@/lib/promo/repository";
import { MIN_CHARGE_EUR, normalizeCode } from "@/lib/promo/rules";
import { discountKeepsProfit } from "@/lib/promo/profit";
import { getCustomerEmail } from "@/lib/customer/session";
import { COIN_SESSION_MINUTES, isRewardsEnabled, recordCoins, recordReferral, withCoinLock } from "@/lib/rewards/repository";
import { friendQuote } from "@/lib/rewards/quote";
import { coinsForPayment, normalizeReferralCode, REFERRER_COINS, splitCents } from "@/lib/rewards/rules";
import { coinsForCheckout } from "@/lib/rewards/spend";

interface CheckoutRequestBody {
  planId?: unknown;
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  locale?: unknown;
  withdrawalConsent?: unknown;
  /** Ticked "don't email me if I don't finish". */
  noReminders?: unknown;
  meta?: unknown;
  /** "Add to my SIM": the ICCID of a SIM the customer already has. */
  topUpIccid?: unknown;
  /** A cart instead of one plan: [{ planId, quantity }]. */
  items?: unknown;
  promoCode?: unknown;
  /** The invite code the visitor arrived with. */
  referralCode?: unknown;
  /** Pay part of it with the signed-in customer's coins. */
  useCoins?: unknown;
}

const PROMO_ERROR = "That promo code can't be used.";

/** Meta's _fbp / _fbc cookie values: short, printable, nothing else accepted. */
function metaId(value: unknown): string | null {
  return typeof value === "string" && /^fb\.\d\.\d+\.[\w.-]{1,200}$/.test(value) ? value : null;
}

export async function POST(request: Request) {
  if (!isEsimCheckoutEnabled()) {
    return NextResponse.json({ error: ESIM_CHECKOUT_PAUSED_ERROR }, { status: 503 });
  }

  let body: CheckoutRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { fullName, email, phone, locale } = body;
  const isCart = body.items !== undefined;
  const planId = isCart ? "" : body.planId;
  if (typeof planId !== "string" || typeof fullName !== "string" || typeof email !== "string") {
    return NextResponse.json({ error: "planId, fullName, and email are required" }, { status: 400 });
  }
  if (!isValidFullName(fullName) || !isValidEmail(email) || typeof phone !== "string" || !isValidPhone(phone)) {
    return NextResponse.json({ error: "Enter a valid name, email address and phone number" }, { status: 400 });
  }

  // Each plan's price is looked up server-side from plans data rather than
  // trusted from the request body, so a tampered client-side price can
  // never reach Stripe.
  const cart = isCart ? parseCart(body.items) : [{ planId, quantity: 1 }];
  if (!cart) {
    return NextResponse.json({ error: "Your cart can't be paid as it is." }, { status: 400 });
  }
  const lines: { plan: NonNullable<ReturnType<typeof getPlanById>>; quantity: number }[] = [];
  for (const line of cart) {
    const plan = getPlanById(line.planId);
    if (!plan) {
      return NextResponse.json({ error: isCart ? "A plan in your cart is no longer available." : "Unknown plan" }, { status: 400 });
    }
    lines.push({ plan, quantity: line.quantity });
  }
  const quantity = countEsims(lines);

  // A cart creates several orders at once, so it is limited per visitor.
  if (isCart) {
    const bucket = rateLimitBucket("cart-checkout-ip", await getClientIp());
    if (await isRateLimited(bucket, 30, 60 * 60)) {
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }
    await recordAttempt(bucket);
  }

  // Asked only once the legal pages are published (src/lib/legal.ts).
  const consentRequired = legalPagesLive();
  if (consentRequired && body.withdrawalConsent !== true) {
    return NextResponse.json({ error: "Please tick the box to confirm immediate delivery of your eSIM." }, { status: 400 });
  }

  // "Add to my SIM": re-check the SIM here (never trust the browser) — it
  // must be one of our SIMs that reached a customer. Failed lookups are
  // rate-limited so the endpoint can't be used to probe ICCIDs.
  let topUpIccid: string | undefined;
  // (A cart only ever buys new eSIMs.)
  if (!isCart && body.topUpIccid !== undefined && body.topUpIccid !== null && body.topUpIccid !== "") {
    if (!isTopUpEnabled()) {
      return NextResponse.json({ error: "Adding a plan to an existing SIM isn't available yet." }, { status: 400 });
    }
    const ipBucket = rateLimitBucket("topup-iccid-ip", await getClientIp());
    if (await isRateLimited(ipBucket, 20, 60 * 60)) {
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }
    const target = typeof body.topUpIccid === "string" ? await findTopUpTarget(body.topUpIccid) : null;
    if (!target) {
      await recordAttempt(ipBucket);
      return NextResponse.json({ error: "We couldn't find that SIM. Check the number printed on your SIM card." }, { status: 400 });
    }
    topUpIccid = target.iccid;
  }

  // A new eSIM needs one from stock: never take a payment we cannot deliver.
  // Only with live Stripe keys (local and test setups have no stock), and a
  // failed stock lookup never blocks a sale.
  if (!topUpIccid && process.env.STRIPE_SECRET_KEY?.startsWith("sk_live")) {
    try {
      const inStock = await countAvailableEsims();
      if (inStock < quantity) {
        console.error(`[checkout] ${inStock} eSIMs left in stock, ${quantity} wanted: checkout refused before payment`);
        return NextResponse.json({ error: inStock === 0 ? ESIM_CHECKOUT_PAUSED_ERROR : "Not enough eSIMs in stock for this quantity." }, { status: 503 });
      }
    } catch (error) {
      console.error("[checkout] Stock check failed, continuing:", error instanceof Error ? error.message : error);
    }
  }

  const resolvedLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;

  // The discount is read from the database here, never from the browser.
  const typedCode = typeof body.promoCode === "string" ? body.promoCode.trim() : "";
  const promoCode = typedCode ? normalizeCode(typedCode) : null;
  if (typedCode && !promoCode) return NextResponse.json({ error: PROMO_ERROR }, { status: 400 });

  // Coins and invites. Everything is decided here, never by the browser.
  const rewards = isRewardsEnabled();
  const buyer = email.trim();
  const coinOwner = rewards && body.useCoins === true ? await getCustomerEmail() : null;
  const invite = rewards && !promoCode ? normalizeReferralCode(body.referralCode) : null;
  const quoted = invite ? await friendQuote(invite, buyer, lines) : null;
  const friend = quoted && typeof quoted === "object" ? quoted : null;
  let coinsUsed = 0;

  // One order per eSIM, so delivery, support and refunds work on each one by
  // itself; a cart's orders share the Stripe payment.
  const createOrders = async (percentOff: number, coins = 0) => {
    const orders = [];
    const units = lines.flatMap(({ plan, quantity: copies }) => Array<number>(copies).fill(Math.round(calculateOrderTotals(plan.price, percentOff).total * 100)));
    const shares = splitCents(coins, units);
    let unit = 0;
    for (const { plan, quantity: copies } of lines) {
      const destination = resolveDestination(plan);
      const totals = calculateOrderTotals(plan.price, percentOff);
      for (let i = 0; i < copies; i++) {
        const share = shares[unit++];
        const paidCents = Math.round(totals.total * 100) - share;
        const order = await createPendingOrder({
          planId: plan.id,
          planName: plan.name,
          countryName: destination.name,
          countryCode: destination.code,
          customerName: fullName.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          amountEur: paidCents / 100,
          locale: resolvedLocale,
          topUpIccid,
        });
        if (promoCode) await recordOrderPromo(order.id, promoCode, totals.discount);
        if (consentRequired) await recordWithdrawalConsent(order.id);
        if (body.noReminders === true) await recordNoReminders(order.id);
        if (coinOwner) await recordCoins("spend", order.id, coinOwner, share);
        // An order with a promo code or an invite discount earns nothing.
        if (rewards && !promoCode && !friend) await recordCoins("earn", order.id, buyer, coinsForPayment(paidCents));
        orders.push(order);
      }
    }
    return orders;
  };

  const withCoins = async (percentOff: number) => {
    if (!coinOwner) return createOrders(percentOff);
    return withCoinLock(coinOwner, async () => {
      coinsUsed = await coinsForCheckout(coinOwner, Math.round(calculateCartTotals(lines, percentOff).total * 100));
      return createOrders(percentOff, coinsUsed);
    });
  };

  // Checked and recorded together, so a limited code can't be taken twice.
  const placed = promoCode
    ? await withPromoLock(promoCode, async () => {
        const promo = await findUsablePromo(promoCode);
        if (!promo || lines.some(({ plan }) => calculateOrderTotals(plan.price, promo.percent).total < MIN_CHARGE_EUR)) return null;
        if (promo.keepProfit && !discountKeepsProfit(promo.percent, lines)) return null;
        return { promo, orders: await withCoins(promo.percent) };
      })
    : { promo: null, orders: await withCoins(friend?.percent ?? 0) };
  if (!placed) return NextResponse.json({ error: PROMO_ERROR }, { status: 400 });
  const { promo, orders } = placed;
  const percentOff = promo?.percent ?? friend?.percent ?? 0;
  // The first order stands for the whole payment (Meta's purchase event).
  const lead = orders[0];
  if (friend) {
    await recordReferral(lead.id, friend.referrer, buyer, friend.discountCents);
    await recordCoins("referral", lead.id, friend.referrer, REFERRER_COINS);
  }

  // Only when the buyer accepted Meta cookies: what the server-side Purchase
  // event needs later. A problem here must never stop the checkout.
  const meta = body.meta as { consent?: unknown; fbp?: unknown; fbc?: unknown } | undefined;
  if (meta?.consent === true) {
    try {
      await recordMetaConsent({
        orderId: lead.id,
        eventId: crypto.randomUUID(),
        fbp: metaId(meta.fbp),
        fbc: metaId(meta.fbc),
        userAgent: request.headers.get("user-agent")?.slice(0, 512) ?? null,
      });
    } catch (error) {
      console.error(`[meta] Couldn't record consent for ORD-${lead.id}:`, error instanceof Error ? error.message : error);
    }
  }

  const appUrl = getAppUrl();
  const stripe = getStripe();
  const orderMetadata = { order_id: String(lead.id), ...(orders.length > 1 ? { order_ids: orders.map((o) => o.id).join(",") } : {}), ...(promo ? { promo_code: promo.code } : {}) };

  // Coins come off the whole payment as a one-time Stripe coupon.
  const coupon = coinsUsed > 0 ? await stripe.coupons.create({ amount_off: coinsUsed, currency: "eur", duration: "once", max_redemptions: 1, name: "SpeedNet Coins" }) : null;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email.trim(),
    line_items: lines.map(({ plan, quantity: copies }) => {
      const destination = resolveDestination(plan);
      return {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(calculateOrderTotals(plan.price, percentOff).total * 100),
          product_data: {
            name: plan.name,
            description:
              `${destination.name} — ${plan.validityDays} days` +
              (topUpIccid ? ` · added to SIM ending ${topUpIccid.slice(-4)}` : "") +
              (promo ? ` · promo ${promo.code} (-${promo.percent}%)` : "") +
              (friend ? ` · friend's invite (-${friend.percent}%)` : ""),
          },
        },
        quantity: copies,
      };
    }),
    success_url: `${appUrl}/${resolvedLocale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/${resolvedLocale}/checkout/cancel`,
    metadata: orderMetadata,
    payment_intent_data: { metadata: orderMetadata },
    // An unpaid page must not hold a limited code for Stripe's default day.
    // Nor held coins.
    ...(promo?.maxUses != null || coinsUsed > 0
      ? { expires_at: Math.floor(Date.now() / 1000) + Math.min(LIMITED_CODE_SESSION_MINUTES, COIN_SESSION_MINUTES) * 60 }
      : {}),
    ...(coupon ? { discounts: [{ coupon: coupon.id }] } : {}),
  });

  for (const order of orders) await attachStripeCheckoutSession(order.id, session.id);

  if (!session.url) {
    return NextResponse.json({ error: "Stripe did not return a checkout URL" }, { status: 502 });
  }

  return NextResponse.json({ url: session.url });
}

import { NextResponse } from "next/server";
import { getPlanById } from "@/data/plans";
import { parseCart } from "@/lib/cart";
import { getClientIp, isRateLimited, rateLimitBucket, recordAttempt } from "@/lib/auth/rate-limit";
import { getCustomerEmail } from "@/lib/customer/session";
import { isValidEmail } from "@/lib/validation";
import { getCoinBalance, isRewardsEnabled } from "@/lib/rewards/repository";
import { friendQuote, type QuoteLine } from "@/lib/rewards/quote";
import { normalizeReferralCode } from "@/lib/rewards/rules";

/**
 * What the checkout shows about rewards: the signed-in customer's coins, and
 * whether an invite counts for this order. The payment itself works it all
 * out again.
 */
export async function POST(request: Request) {
  if (!isRewardsEnabled()) return NextResponse.json({ enabled: false });
  const body = (await request.json().catch(() => null)) as { items?: unknown; email?: unknown; referralCode?: unknown } | null;
  try {
    const owner = await getCustomerEmail();
    const coins = owner ? (await getCoinBalance(owner, { ignoreHolds: true })).available : 0;

    let friend: { status: "ok" | "customer" | "order"; percent?: number } | null = null;
    const code = normalizeReferralCode(body?.referralCode);
    const cart = parseCart(body?.items);
    if (code && cart && typeof body?.email === "string" && isValidEmail(body.email)) {
      // Rate-limited: the answer tells whether an address has ordered before.
      const bucket = rateLimitBucket("referral-quote-ip", await getClientIp());
      if (!(await isRateLimited(bucket, 40, 60 * 60))) {
        await recordAttempt(bucket);
        const lines: QuoteLine[] = cart.flatMap(({ planId, quantity }) => {
          const plan = getPlanById(planId);
          return plan ? [{ plan, quantity }] : [];
        });
        if (lines.length === cart.length) {
          const quote = await friendQuote(code, body.email.trim(), lines);
          friend = typeof quote === "string" ? { status: quote } : { status: "ok", percent: quote.percent };
        }
      }
    }
    return NextResponse.json({ enabled: true, signedIn: owner !== null, coins, friend });
  } catch (error) {
    console.error("[rewards] Couldn't answer the checkout:", error instanceof Error ? error.message : error);
    return NextResponse.json({ enabled: false });
  }
}

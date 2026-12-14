import { NextResponse } from "next/server";
import { getClientIp, isRateLimited, rateLimitBucket, recordAttempt } from "@/lib/auth/rate-limit";
import { getPlanById } from "@/data/plans";
import { parseCart } from "@/lib/cart";
import { discountKeepsProfit } from "@/lib/promo/profit";
import { findUsablePromo } from "@/lib/promo/repository";

/** Whether a typed promo code works, and how much it takes off. Wrong guesses are rate-limited. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: unknown; items?: unknown } | null;
  try {
    const bucket = rateLimitBucket("promo-code-ip", await getClientIp());
    if (await isRateLimited(bucket, 15, 60 * 60)) {
      return NextResponse.json({ error: "tooMany" }, { status: 429 });
    }
    const promo = await findUsablePromo(body?.code);
    if (!promo) {
      await recordAttempt(bucket);
      return NextResponse.json({ error: "invalid" }, { status: 404 });
    }
    // Some codes don't go on plans with little margin: say so now, not at payment.
    if (promo.keepProfit) {
      const lines = (parseCart(body?.items) ?? []).flatMap(({ planId, quantity }) => {
        const plan = getPlanById(planId);
        return plan ? [{ plan, quantity }] : [];
      });
      if (!discountKeepsProfit(promo.percent, lines)) return NextResponse.json({ error: "order" }, { status: 400 });
    }
    return NextResponse.json({ code: promo.code, percent: promo.percent });
  } catch (error) {
    console.error("[promo] Couldn't check a code:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "generic" }, { status: 500 });
  }
}

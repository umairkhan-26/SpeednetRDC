import { NextResponse } from "next/server";
import { getPlanById } from "@/data/plans";
import { getClientIp, isRateLimited, rateLimitBucket, recordAttempt } from "@/lib/auth/rate-limit";
import { recordCartAdd } from "@/lib/offers/repository";

/** Counts that a plan was added to a cart. Nothing about who did it is kept with the count. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { planId?: unknown } | null;
  const planId = typeof body?.planId === "string" ? body.planId : "";
  if (!getPlanById(planId)) return new NextResponse(null, { status: 400 });
  try {
    const bucket = rateLimitBucket("cart-count-ip", await getClientIp());
    if (!(await isRateLimited(bucket, 30, 60 * 60))) {
      await recordAttempt(bucket);
      await recordCartAdd(planId);
    }
  } catch (error) {
    console.error("[offers] Cart count failed:", error);
  }
  return new NextResponse(null, { status: 204 });
}

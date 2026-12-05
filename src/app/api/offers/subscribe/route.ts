import { NextResponse } from "next/server";
import { getPlanById } from "@/data/plans";
import { routing } from "@/i18n/routing";
import { getClientIp, isRateLimited, rateLimitBucket, recordAttempt } from "@/lib/auth/rate-limit";
import { sendEmail } from "@/lib/email/send";
import { confirmationEmail } from "@/lib/offers/email";
import { requestOffers } from "@/lib/offers/repository";
import { isValidEmail } from "@/lib/validation";

/** Someone ticked "email me offers". Nothing is sent but the confirmation. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown; locale?: unknown; planIds?: unknown; consent?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (body?.consent !== true || email.length > 200 || !isValidEmail(email)) return NextResponse.json({ ok: false }, { status: 400 });
  const locale = routing.locales.find((l) => l === body.locale) ?? routing.defaultLocale;
  const planIds = Array.isArray(body.planIds)
    ? body.planIds.filter((id): id is string => typeof id === "string" && Boolean(getPlanById(id))).slice(0, 10)
    : [];
  try {
    const bucket = rateLimitBucket("offers-signup-ip", await getClientIp());
    if (await isRateLimited(bucket, 5, 60 * 60)) return NextResponse.json({ ok: false }, { status: 429 });
    await recordAttempt(bucket);
    const id = await requestOffers(email, locale, planIds);
    // The same answer either way, so nobody can ask who is on the list.
    if (id !== null) {
      const content = await confirmationEmail(id, locale);
      if (content) await sendEmail({ to: email, ...content });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[offers] Sign-up failed:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

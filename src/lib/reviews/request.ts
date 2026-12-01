import { getAppUrl } from "@/lib/checkout/stripe";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { sendEmail } from "@/lib/email/send";
import { getPlanForOrder } from "@/data/plans";
import { getNames } from "@/i18n/get-names";
import { routing } from "@/i18n/routing";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { reviewRequestEmail } from "./email";
import { googleReviewUrl } from "./google";
import { claimRequest, listRequestCandidates, markRequestSent, releaseRequest, type RequestCandidate } from "./repository";
import { REQUEST_BATCH_SIZE } from "./rules";
import { reviewToken, stopToken } from "./tokens";

// Resend accepts only a couple of requests a second.
const PAUSE_MS = 600;
// Several failures in a row mean the service or the daily limit, not one address.
const GIVE_UP_AFTER = 3;

/** What was bought, named in the email's language; the order's own wording if the plan has left the catalogue. */
async function boughtName(locale: string, planId: string | null, productType: string, fallback: string): Promise<string> {
  if (productType === "physical_sim") return (await getTranslations({ locale, namespace: "reviews" }))("simCard");
  const plan = planId ? getPlanForOrder(planId) : undefined;
  return plan ? (await getNames(locale)).planName(plan) : fallback;
}

/** The email for one customer, or null while the signing secret is missing. */
async function buildRequest(candidate: RequestCandidate) {
  const review = reviewToken(candidate.orderId);
  const stop = stopToken(candidate.email);
  if (!review || !stop) return null;
  const locale = hasLocale(routing.locales, candidate.locale) ? candidate.locale : routing.defaultLocale;
  const base = `${getAppUrl()}/${locale}`;
  const stopUrl = `${base}/unsubscribe/${stop}`;
  const content = reviewRequestEmail({
    locale,
    customerName: candidate.customerName,
    planName: await boughtName(locale, candidate.planId, candidate.productType, candidate.planName),
    orderNumber: candidate.orderId,
    reviewUrl: `${base}/review/${review}`,
    googleUrl: googleReviewUrl(),
    stopUrl,
    supportEmail: SUPPORT_EMAIL,
  });
  return { content, stopUrl };
}

/** An example for the admin preview and test email: its links lead to the public reviews page, not to a real order. */
export async function sampleReviewEmail(requested: string, customerName: string) {
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const base = `${getAppUrl()}/${locale}`;
  return reviewRequestEmail({
    locale,
    customerName,
    planName: await boughtName(locale, "WW_901O_STACK_ONEOFF_TURKEY_1GB_7D", "esim", "Turkey 1GB / 7 Days"),
    orderNumber: 1000,
    reviewUrl: `${base}/reviews`,
    googleUrl: googleReviewUrl(),
    stopUrl: `${base}/reviews`,
    supportEmail: SUPPORT_EMAIL,
  });
}

/** Emails the next customers who can be asked. Each address is asked once, ever. */
export async function sendReviewRequests(leaveOutConsentCountries: boolean): Promise<{ sent: number; failed: number }> {
  const candidates = (await listRequestCandidates(leaveOutConsentCountries)).slice(0, REQUEST_BATCH_SIZE);
  let sent = 0;
  let failed = 0;
  let failuresInRow = 0;
  for (const candidate of candidates) {
    const request = await buildRequest(candidate);
    if (!request) break;
    // Someone already asked, or who opted out a moment ago, has a row: skipped.
    if (!(await claimRequest(candidate.email, candidate.orderId))) continue;
    const result = await sendEmail({
      to: candidate.email,
      ...request.content,
      headers: { "List-Unsubscribe": `<${request.stopUrl}>` },
      idempotencyKey: `review-request-${candidate.orderId}`,
    });
    if (result.ok) {
      sent++;
      failuresInRow = 0;
      await markRequestSent(candidate.email);
    } else {
      failed++;
      failuresInRow++;
      await releaseRequest(candidate.email);
      if (failuresInRow >= GIVE_UP_AFTER) break;
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  return { sent, failed };
}

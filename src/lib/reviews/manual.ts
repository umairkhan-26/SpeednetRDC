import { getOrderById, type CheckoutOrder } from "@/lib/checkout/orders-repository";
import { orderKind } from "@/lib/checkout/order-kind";
import { getAppUrl } from "@/lib/checkout/stripe";
import { customEmail, issuesEmail } from "@/lib/email/customer-emails";
import { sendEmail, type SendEmailResult } from "@/lib/email/send";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { claimRequest, logManualEmail, markRequestSent, type ManualEmailKind } from "./repository";
import { buildRequest } from "./request";
import { getPool } from "@/lib/staff/db";
import type { RowDataPacket } from "mysql2/promise";

const PAUSE_MS = 600;
/** Emails sent by one press of the button. */
export const MANUAL_SEND_LIMIT = 40;

const isPaidLive = (order: CheckoutOrder) => order.status === "completed" && orderKind(order.stripeCheckoutSessionId) === "live";

async function optedOutOfReviews(email: string): Promise<boolean> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT 1 FROM review_requests WHERE LOWER(email) = ? AND opted_out_at IS NOT NULL", [email.trim().toLowerCase()]);
  return rows.length > 0;
}

/** The "any issues?" email for one order, in the language it was bought in. */
export function issuesEmailFor(order: CheckoutOrder) {
  const locale = hasLocale(routing.locales, order.locale) ? order.locale : routing.defaultLocale;
  return issuesEmail({
    locale,
    customerName: order.customerName,
    planName: order.planName,
    orderNumber: order.id,
    isSimCard: order.productType === "physical_sim",
    supportUrl: `${getAppUrl()}/${locale}/help`,
  });
}

/** Sends one email for one order. "skipped" = left out on purpose (not a paid real order, or opted out of review emails). */
export async function sendOneEmail(
  order: CheckoutOrder,
  kind: ManualEmailKind,
  staffId: number | null,
  custom?: { subject: string; message: string }
): Promise<"sent" | "failed" | "skipped"> {
  if (!isPaidLive(order)) return "skipped";
  const key = `manual-${kind}-${order.id}-${Math.floor(Date.now() / 60_000)}`;
  let result: SendEmailResult;
  if (kind === "review") {
    if (await optedOutOfReviews(order.customerEmail)) return "skipped";
    const request = await buildRequest({
      orderId: order.id,
      email: order.customerEmail,
      customerName: order.customerName,
      planName: order.planName,
      planId: order.planId,
      productType: order.productType,
      locale: order.locale,
    });
    if (!request) return "failed";
    result = await sendEmail({ to: order.customerEmail, ...request.content, headers: { "List-Unsubscribe": `<${request.stopUrl}>` }, idempotencyKey: key });
    // From now on the automatic reminder follows this request, and it isn't asked again as a first request.
    if (result.ok && (await claimRequest(order.customerEmail.trim().toLowerCase(), order.id))) await markRequestSent(order.customerEmail.trim().toLowerCase());
  } else if (kind === "issues") {
    result = await sendEmail({ to: order.customerEmail, ...issuesEmailFor(order), idempotencyKey: key });
  } else {
    if (!custom?.subject || !custom.message) return "failed";
    result = await sendEmail({ to: order.customerEmail, ...customEmail({ locale: order.locale, customerName: order.customerName, ...custom }), idempotencyKey: key });
  }
  if (!result.ok) return "failed";
  await logManualEmail(order.id, order.customerEmail, kind, staffId);
  return "sent";
}

export async function sendManualEmails(opts: {
  kind: ManualEmailKind;
  orderIds: number[];
  staffId: number | null;
  custom?: { subject: string; message: string };
}): Promise<{ sent: number; failed: number; skipped: number }> {
  const totals = { sent: 0, failed: 0, skipped: 0 };
  const seen = new Set<string>();
  let failuresInRow = 0;
  for (const id of [...new Set(opts.orderIds)].slice(0, MANUAL_SEND_LIMIT)) {
    const order = await getOrderById(id);
    // One email per address per press, even when someone has several orders selected.
    if (!order || seen.has(order.customerEmail.trim().toLowerCase())) {
      totals.skipped++;
      continue;
    }
    seen.add(order.customerEmail.trim().toLowerCase());
    const outcome = await sendOneEmail(order, opts.kind, opts.staffId, opts.custom);
    totals[outcome]++;
    failuresInRow = outcome === "failed" ? failuresInRow + 1 : 0;
    if (failuresInRow >= 3) break;
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  return totals;
}

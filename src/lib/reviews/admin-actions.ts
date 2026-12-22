"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendEmail } from "@/lib/email/send";
import { getOrderById } from "@/lib/checkout/orders-repository";
import { getAdminT } from "@/i18n/admin";
import { sendManualEmails, sendOneEmail } from "./manual";
import type { ManualEmailKind } from "./repository";
import { getStaffAccountById } from "@/lib/staff/accounts";
import { requireAdminSession } from "@/lib/staff/auth";
import { hideReview, publishReview, setReviewReply } from "./repository";
import { sampleReviewEmail, sendReviewRequests } from "./request";
import { cleanText, isHideReason, MAX_REPLY } from "./rules";

const PAGE = "/admin/reviews";

function reviewId(formData: FormData): number | null {
  const id = Number(formData.get("reviewId"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function publishReviewAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const id = reviewId(formData);
  if (id === null) return;
  await publishReview(id, session.staffId);
  revalidatePath(PAGE);
}

/** A review can only be refused for one of the published reasons. */
export async function hideReviewAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const id = reviewId(formData);
  const reason = formData.get("reason");
  if (id === null || !isHideReason(reason)) return;
  await hideReview(id, reason, session.staffId);
  revalidatePath(PAGE);
}

export async function replyToReviewAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  const id = reviewId(formData);
  const reply = cleanText(formData.get("reply"));
  if (id === null || reply.length > MAX_REPLY) return;
  await setReviewReply(id, reply);
  revalidatePath(PAGE);
}

/** One batch of request emails, only after the "I want to send" box is ticked. */
export async function sendReviewRequestsAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  if (formData.get("confirm") !== "yes") return;
  const { sent, failed } = await sendReviewRequests(formData.get("leaveOut") === "yes");
  redirect(`${PAGE}?sent=${sent}&failed=${failed}`);
}

/** The example email, to the signed-in admin's own address. */
export async function sendTestReviewEmailAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const account = await getStaffAccountById(session.staffId);
  const locale = String(formData.get("locale") ?? "en");
  const result = account ? await sendEmail({ to: account.email, ...(await sampleReviewEmail(locale, session.name)) }) : null;
  redirect(`${PAGE}?lang=${encodeURIComponent(locale)}&test=${result?.ok ? "ok" : "failed"}`);
}

const KINDS: ManualEmailKind[] = ["review", "issues", "custom"];

/** The emails chosen on the Reviews page, to the customers ticked in the list. */
export async function sendManualEmailsAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const kind = String(formData.get("kind")) as ManualEmailKind;
  const orderIds = formData.getAll("orderId").map(Number).filter((id) => Number.isInteger(id) && id > 0);
  if (formData.get("confirm") !== "yes" || !KINDS.includes(kind) || orderIds.length === 0) redirect(`${PAGE}?mailed=0&mfailed=0&mskipped=0#customer-emails`);
  const subject = cleanText(formData.get("subject")).slice(0, 150);
  const message = cleanText(formData.get("message")).slice(0, 4000);
  if (kind === "custom" && (!subject || !message)) redirect(`${PAGE}?mailed=0&mfailed=0&mskipped=0&need=custom#customer-emails`);
  const { sent, failed, skipped } = await sendManualEmails({ kind, orderIds, staffId: session.staffId, custom: kind === "custom" ? { subject, message } : undefined });
  redirect(`${PAGE}?mailed=${sent}&mfailed=${failed}&mskipped=${skipped}#customer-emails`);
}

/** The "any issues with your eSIM?" email to one customer, from the SIMs page. */
export async function sendIssuesEmailAction(orderId: number): Promise<{ ok: boolean; message: string }> {
  const session = await requireAdminSession();
  const t = await getAdminT();
  const order = await getOrderById(orderId);
  if (!order) return { ok: false, message: t("simCheck.notFound") };
  const outcome = await sendOneEmail(order, "issues", session.staffId);
  if (outcome === "sent") return { ok: true, message: t("simCheck.sent", { email: order.customerEmail }) };
  return { ok: false, message: t(outcome === "skipped" ? "simCheck.skipped" : "simCheck.failed") };
}

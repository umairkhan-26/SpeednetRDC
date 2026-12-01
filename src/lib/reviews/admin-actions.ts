"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendEmail } from "@/lib/email/send";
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

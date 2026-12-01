"use server";

import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getOrderById } from "@/lib/checkout/orders-repository";
import { canReview } from "./eligibility";
import { createReview, optOut } from "./repository";
import { parseReviewInput } from "./rules";
import { emailFromStopToken, orderIdFromReviewToken } from "./tokens";

/** error is a key under reviews.form. */
export type ReviewResult = { ok: true } | { ok: false; error: "errorInvalid" | "errorAlready" | "errorFailed" };

/** A customer writes a review through their private link. The order comes from the signed link, never from the browser. */
export async function submitReviewAction(input: { token: string; rating: number; comment: string; name: string; locale: string }): Promise<ReviewResult> {
  const orderId = orderIdFromReviewToken(String(input?.token ?? ""));
  const review = parseReviewInput(input ?? {});
  if (orderId === null) return { ok: false, error: "errorFailed" };
  if (!review) return { ok: false, error: "errorInvalid" };
  try {
    const order = await getOrderById(orderId);
    if (!order || !canReview(order)) return { ok: false, error: "errorFailed" };
    const locale = hasLocale(routing.locales, input.locale) ? input.locale : routing.defaultLocale;
    const created = await createReview({ orderId, ...review, locale });
    return created ? { ok: true } : { ok: false, error: "errorAlready" };
  } catch (error) {
    console.error("[reviews] Couldn't save a review:", error instanceof Error ? error.message : error);
    return { ok: false, error: "errorFailed" };
  }
}

/** "Stop these emails", from the link in a review request. */
export async function stopReviewEmailsAction(token: string): Promise<{ ok: boolean }> {
  const email = emailFromStopToken(String(token ?? ""));
  if (!email) return { ok: false };
  try {
    await optOut(email);
    return { ok: true };
  } catch (error) {
    console.error("[reviews] Couldn't record an opt-out:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}

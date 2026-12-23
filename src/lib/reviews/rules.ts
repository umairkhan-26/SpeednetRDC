// The rules of customer reviews, in one place. The public /reviews page
// states them to visitors ("How reviews work"): keep code and text in step.
//
// - Only a customer who paid a live order can write one, one per order,
//   through a private link (review request email or order page).
// - Nothing is paid or given for a review, and everyone gets the same Google
//   link whatever rating they give.
// - Every review waits for an admin. It can only be refused for one of the
//   HIDE_REASONS, never for its rating, and its text is never edited.

export const MIN_COMMENT = 10;
export const MAX_COMMENT = 1000;
export const MIN_NAME = 2;
export const MAX_NAME = 40;
export const MAX_REPLY = 1000;

export const HIDE_REASONS = ["abusive", "personal_data", "spam", "off_topic"] as const;
export type HideReason = (typeof HIDE_REASONS)[number];
export const isHideReason = (value: unknown): value is HideReason => HIDE_REASONS.includes(value as HideReason);

export type ReviewStatus = "pending" | "approved" | "hidden";

/** An order must be this old before we ask about it, so the customer has had time to use it. */
export const REQUEST_MIN_AGE_DAYS = 3;
/** Automatic review emails only cover orders placed from this day on. */
export const AUTO_REVIEW_SINCE = new Date("2026-12-22T00:00:00Z");
/** The one reminder goes out this many days after the first request. */
export const AUTO_REMINDER_AFTER_DAYS = 7;
/** Emails sent by one press of the button in the admin panel. */
export const REQUEST_BATCH_SIZE = 25;
/**
 * Billing countries where asking for a review by email is treated as
 * advertising that needs prior consent. Left out unless the admin unticks it.
 * (A lawyer should confirm the rule for every market.)
 */
export const CONSENT_REQUIRED_COUNTRIES = ["DE", "AT"] as const;

/** Control characters out, line breaks kept, runs of blank lines collapsed. */
export function cleanText(value: unknown): string {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseReviewInput(input: { rating?: unknown; comment?: unknown; name?: unknown }) {
  const rating = Number(input.rating);
  const comment = cleanText(input.comment);
  const name = cleanText(input.name).replace(/\s+/g, " ");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  if (comment.length < MIN_COMMENT || comment.length > MAX_COMMENT) return null;
  if (name.length < MIN_NAME || name.length > MAX_NAME) return null;
  return { rating, comment, name };
}

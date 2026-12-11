import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { orderPlanName } from "@/data/plans";
import { LIVE_ORDER_SQL } from "@/lib/checkout/order-kind";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";
import { CONSENT_REQUIRED_COUNTRIES, REQUEST_MIN_AGE_DAYS, type HideReason, type ReviewStatus } from "./rules";

const now = () => toMySQLDateTime(new Date());

// --- Public reviews -----------------------------------------------------------

/** What visitors see. Nothing that identifies the order or the customer beyond the name they chose. */
export interface PublicReview {
  id: number;
  rating: number;
  comment: string;
  displayName: string;
  locale: string | null;
  planId: string | null;
  countryName: string;
  productType: string;
  reply: string | null;
  createdAt: string;
}

interface PublicRow extends RowDataPacket {
  id: number;
  rating: number;
  comment: string;
  display_name: string;
  locale: string | null;
  plan_id: string | null;
  country_name: string;
  product_type: string | null;
  reply: string | null;
  created_at: string;
}

const toPublic = (row: PublicRow): PublicReview => ({
  id: row.id,
  rating: row.rating,
  comment: row.comment,
  displayName: row.display_name,
  locale: row.locale,
  planId: row.plan_id,
  countryName: row.country_name,
  productType: row.product_type ?? "esim",
  reply: row.reply,
  createdAt: fromMySQLDateTime(row.created_at),
});

const CACHE_MS = 60_000;

declare global {
  var __approvedReviews__: { at: number; reviews: Promise<PublicReview[]> } | undefined;
}

/**
 * Every published review, newest first, kept for a minute so public pages
 * don't query the database on each visit. Never throws: the pages that show
 * reviews must still open when the database can't be reached.
 */
export function listPublishedReviews(): Promise<PublicReview[]> {
  const cached = globalThis.__approvedReviews__;
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.reviews;
  const reviews = (async () => {
    const pool = await getPool();
    const [rows] = await pool.query<PublicRow[]>(
      `SELECT r.id, r.rating, r.comment, r.display_name, r.locale, r.reply, r.created_at, o.plan_id, o.country_name, o.product_type
       FROM reviews r JOIN orders o ON o.id = r.order_id
       WHERE r.status = 'approved' ORDER BY r.created_at DESC, r.id DESC`
    );
    return rows.map(toPublic);
  })().catch((error) => {
    globalThis.__approvedReviews__ = undefined;
    console.error("[reviews] Couldn't load published reviews:", error instanceof Error ? error.message : error);
    return [] as PublicReview[];
  });
  globalThis.__approvedReviews__ = { at: Date.now(), reviews };
  return reviews;
}

export function summarize(reviews: Pick<PublicReview, "rating">[]): { count: number; average: number } {
  const count = reviews.length;
  return { count, average: count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0 };
}

const forgetPublishedReviews = () => {
  globalThis.__approvedReviews__ = undefined;
};

// --- Writing a review -----------------------------------------------------------

export async function getReviewForOrder(orderId: number): Promise<{ status: ReviewStatus } | null> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { status: ReviewStatus })[]>("SELECT status FROM reviews WHERE order_id = ?", [orderId]);
  return rows[0] ?? null;
}

/** False when the order already has a review. */
export async function createReview(input: { orderId: number; rating: number; comment: string; name: string; locale: string }): Promise<boolean> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT IGNORE INTO reviews (order_id, rating, comment, display_name, locale, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [input.orderId, input.rating, input.comment, input.name, input.locale, now()]
  );
  return result.affectedRows === 1;
}

// --- Admin moderation -------------------------------------------------------------

export interface AdminReview {
  id: number;
  orderId: number;
  planName: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  displayName: string;
  locale: string | null;
  status: ReviewStatus;
  hiddenReason: HideReason | null;
  reply: string | null;
  createdAt: string;
}

interface AdminRow extends RowDataPacket {
  id: number;
  order_id: number;
  plan_id: string | null;
  plan_name: string;
  customer_name: string;
  customer_email: string;
  rating: number;
  comment: string;
  display_name: string;
  locale: string | null;
  status: ReviewStatus;
  hidden_reason: HideReason | null;
  reply: string | null;
  created_at: string;
}

export async function listReviewsForAdmin(status: ReviewStatus): Promise<AdminReview[]> {
  const pool = await getPool();
  const [rows] = await pool.query<AdminRow[]>(
    `SELECT r.*, o.plan_id, o.plan_name, o.customer_name, o.customer_email
     FROM reviews r JOIN orders o ON o.id = r.order_id
     WHERE r.status = ? ORDER BY r.created_at DESC, r.id DESC LIMIT 200`,
    [status]
  );
  return rows.map((row) => ({
    id: row.id,
    orderId: row.order_id,
    planName: orderPlanName(row.plan_id, row.plan_name),
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    rating: row.rating,
    comment: row.comment,
    displayName: row.display_name,
    locale: row.locale,
    status: row.status,
    hiddenReason: row.hidden_reason,
    reply: row.reply,
    createdAt: fromMySQLDateTime(row.created_at),
  }));
}

export async function countReviewsByStatus(): Promise<Record<ReviewStatus, number>> {
  const counts: Record<ReviewStatus, number> = { pending: 0, approved: 0, hidden: 0 };
  try {
    const pool = await getPool();
    const [rows] = await pool.query<(RowDataPacket & { status: ReviewStatus; total: number })[]>(
      "SELECT status, COUNT(*) AS total FROM reviews GROUP BY status"
    );
    for (const row of rows) counts[row.status] = Number(row.total);
  } catch (error) {
    console.error("[reviews] Couldn't count reviews:", error instanceof Error ? error.message : error);
  }
  return counts;
}

export async function publishReview(reviewId: number, staffId: number): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE reviews SET status = 'approved', hidden_reason = NULL, moderated_by = ?, moderated_at = ? WHERE id = ?", [staffId, now(), reviewId]);
  forgetPublishedReviews();
}

export async function hideReview(reviewId: number, reason: HideReason, staffId: number): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE reviews SET status = 'hidden', hidden_reason = ?, moderated_by = ?, moderated_at = ? WHERE id = ?", [reason, staffId, now(), reviewId]);
  forgetPublishedReviews();
}

/** An empty reply removes it. */
export async function setReviewReply(reviewId: number, reply: string): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE reviews SET reply = ?, replied_at = ? WHERE id = ?", [reply || null, reply ? now() : null, reviewId]);
  forgetPublishedReviews();
}

// --- Review request emails ----------------------------------------------------------

export interface RequestCandidate {
  orderId: number;
  email: string;
  customerName: string;
  planName: string;
  planId: string | null;
  productType: string;
  locale: string | null;
}

// Who can be asked: the order was paid with real money, not refunded, and what
// was bought reached the customer (eSIM or top-up delivered, SIM card marked
// delivered or posted at least 10 days ago). Nothing about how happy they are.
function deliveredSql(): { sql: string; params: string[] } {
  const day = 24 * 60 * 60 * 1000;
  return {
    sql: `o.status = 'completed' AND ${LIVE_ORDER_SQL} AND o.created_at <= ?
      AND ((o.product_type <> 'physical_sim' AND o.provisioning_status = 'provisioned')
        OR (o.product_type = 'physical_sim' AND (o.delivered_at IS NOT NULL OR o.shipped_at <= ?)))`,
    params: [toMySQLDateTime(new Date(Date.now() - REQUEST_MIN_AGE_DAYS * day)), toMySQLDateTime(new Date(Date.now() - 10 * day))],
  };
}

/**
 * One row per customer who has never been asked, hasn't opted out and hasn't
 * written a review: their newest delivered order, oldest customers first.
 */
export async function listRequestCandidates(leaveOutConsentCountries: boolean): Promise<RequestCandidate[]> {
  const pool = await getPool();
  const delivered = deliveredSql();
  const [rows] = await pool.query<
    (RowDataPacket & {
      id: number;
      customer_email: string;
      customer_name: string;
      plan_name: string;
      plan_id: string | null;
      product_type: string;
      locale: string | null;
      billing_country: string | null;
    })[]
  >(
    `SELECT o.id, o.customer_email, o.customer_name, o.plan_name, o.plan_id, o.product_type, o.locale, o.billing_country
     FROM orders o WHERE ${delivered.sql} ORDER BY o.id DESC`,
    delivered.params
  );
  // Addresses are compared here rather than in SQL, where the tables' text
  // collations could differ on the live database.
  type EmailRow = RowDataPacket & { email: string };
  const [asked] = await pool.query<EmailRow[]>("SELECT email FROM review_requests");
  const [reviewed] = await pool.query<EmailRow[]>("SELECT o.customer_email AS email FROM reviews r JOIN orders o ON o.id = r.order_id");
  const skip = new Set([...asked, ...reviewed].map((row) => row.email.trim().toLowerCase()));
  const byEmail = new Map<string, (typeof rows)[number]>();
  const excluded = new Set<string>();
  for (const row of rows) {
    const email = row.customer_email.trim().toLowerCase();
    if (skip.has(email)) continue;
    // Billing country when we have it; otherwise a German-language order counts as German.
    const needsConsent = row.billing_country
      ? (CONSENT_REQUIRED_COUNTRIES as readonly string[]).includes(row.billing_country)
      : row.locale === "de";
    if (needsConsent) excluded.add(email);
    if (!byEmail.has(email)) byEmail.set(email, row);
  }
  return [...byEmail.entries()]
    .filter(([email]) => !leaveOutConsentCountries || !excluded.has(email))
    .map(([email, row]) => ({
      orderId: row.id,
      email,
      customerName: row.customer_name,
      planName: orderPlanName(row.plan_id, row.plan_name),
      planId: row.plan_id,
      productType: row.product_type,
      locale: row.locale,
    }))
    .reverse();
}

export async function getRequestStats(): Promise<{ asked: number; optedOut: number }> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { asked: number; opted_out: number })[]>(
    "SELECT COUNT(sent_at) AS asked, COUNT(opted_out_at) AS opted_out FROM review_requests"
  );
  return { asked: Number(rows[0]?.asked ?? 0), optedOut: Number(rows[0]?.opted_out ?? 0) };
}

/** Reserves a customer before emailing them, so two presses of the button can't email twice. */
export async function claimRequest(email: string, orderId: number): Promise<boolean> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>("INSERT IGNORE INTO review_requests (email, order_id, claimed_at) VALUES (?, ?, ?)", [email, orderId, now()]);
  return result.affectedRows === 1;
}

export async function markRequestSent(email: string): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE review_requests SET sent_at = ? WHERE email = ?", [now(), email]);
}

/** The email didn't go out: the customer can be asked again later. */
export async function releaseRequest(email: string): Promise<void> {
  const pool = await getPool();
  await pool.query("DELETE FROM review_requests WHERE email = ? AND sent_at IS NULL AND opted_out_at IS NULL", [email]);
}

export async function optOut(email: string): Promise<void> {
  const pool = await getPool();
  const at = now();
  await pool.query(
    `INSERT INTO review_requests (email, claimed_at, opted_out_at) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE opted_out_at = COALESCE(opted_out_at, VALUES(opted_out_at))`,
    [email, at, at]
  );
}

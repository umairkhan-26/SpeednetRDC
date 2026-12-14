// Offer emails: only people who ticked the box AND confirmed by email. Also
// the anonymous count of plans added to carts (no person, cookie or address).
// Email addresses are never compared between two tables in SQL: the live
// tables have different collations.
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";

export const RESEND_AFTER_MINUTES = 10;
export const PENDING_DAYS = 30;
export const OFFER_GAP_DAYS = 7;
export const OFFER_BATCH = 50;
const MAX_PLANS = 10;

const ago = (ms: number) => toMySQLDateTime(new Date(Date.now() - ms));
const now = () => toMySQLDateTime(new Date());

interface Row extends RowDataPacket {
  id: number;
  email: string;
  locale: string;
  plan_ids: string;
  status: "pending" | "confirmed" | "stopped";
  created_at: string;
  confirmed_at: string | null;
  confirm_sent_at: string | null;
  last_offer_at: string | null;
  auto_offer_at: string | null;
}

/**
 * Records a request for offers. Returns the id to send a confirmation email
 * to, or null when none should go (already confirmed, or one was just sent).
 */
export async function requestOffers(email: string, locale: string, planIds: string[]): Promise<number | null> {
  const pool = await getPool();
  const address = email.trim().toLowerCase();
  const [rows] = await pool.query<Row[]>("SELECT * FROM offer_subscribers WHERE email = ?", [address]);
  const existing = rows[0];
  const plans = [...new Set([...planIds, ...(existing?.plan_ids.split(",") ?? [])].filter(Boolean))].slice(0, MAX_PLANS).join(",");
  if (!existing) {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT IGNORE INTO offer_subscribers (email, locale, plan_ids, status, created_at, confirm_sent_at) VALUES (?, ?, ?, 'pending', ?, ?)",
      [address, locale, plans, now(), now()]
    );
    return result.affectedRows === 1 ? result.insertId : null;
  }
  if (existing.status === "confirmed") {
    await pool.query("UPDATE offer_subscribers SET plan_ids = ? WHERE id = ?", [plans, existing.id]);
    return null;
  }
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE offer_subscribers SET status = 'pending', locale = ?, plan_ids = ?, confirm_sent_at = ?
     WHERE id = ? AND (confirm_sent_at IS NULL OR confirm_sent_at < ?)`,
    [locale, plans, now(), existing.id, ago(RESEND_AFTER_MINUTES * 60_000)]
  );
  return result.affectedRows === 1 ? existing.id : null;
}

export async function getSubscriberEmail(id: number): Promise<string | null> {
  const pool = await getPool();
  const [rows] = await pool.query<Row[]>("SELECT email FROM offer_subscribers WHERE id = ?", [id]);
  return rows[0]?.email ?? null;
}

/** Only a waiting request can be confirmed: an old link can't undo a "stop". */
export async function confirmSubscriber(id: number): Promise<boolean> {
  const pool = await getPool();
  await pool.query("UPDATE offer_subscribers SET status = 'confirmed', confirmed_at = ? WHERE id = ? AND status = 'pending'", [now(), id]);
  const [rows] = await pool.query<Row[]>("SELECT status FROM offer_subscribers WHERE id = ?", [id]);
  return rows[0]?.status === "confirmed";
}

export async function stopSubscriber(id: number): Promise<void> {
  const pool = await getPool();
  // confirm_sent_at is cleared so they can sign up again straight away.
  await pool.query("UPDATE offer_subscribers SET status = 'stopped', stopped_at = ?, confirm_sent_at = NULL, plan_ids = '' WHERE id = ?", [now(), id]);
}

export interface Subscriber {
  id: number;
  email: string;
  locale: string;
  planIds: string[];
  confirmedAt: string;
  lastOfferAt: string | null;
  autoOfferAt: string | null;
  /** Paid an order after signing up. */
  bought: boolean;
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const pool = await getPool();
  await pool.query("DELETE FROM offer_subscribers WHERE status = 'pending' AND confirm_sent_at < ?", [ago(PENDING_DAYS * 86_400_000)]);
  const [rows] = await pool.query<Row[]>("SELECT * FROM offer_subscribers WHERE status = 'confirmed' ORDER BY confirmed_at DESC, id DESC");
  if (rows.length === 0) return [];
  const [orders] = await pool.query<(RowDataPacket & { email: string; last: string })[]>(
    "SELECT LOWER(customer_email) AS email, MAX(created_at) AS last FROM orders WHERE status = 'completed' AND LOWER(customer_email) IN (?) GROUP BY LOWER(customer_email)",
    [rows.map((r) => r.email)]
  );
  const lastOrder = new Map(orders.map((o) => [o.email, String(o.last)]));
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    locale: r.locale,
    planIds: r.plan_ids.split(",").filter(Boolean),
    confirmedAt: fromMySQLDateTime(r.confirmed_at ?? r.created_at),
    lastOfferAt: r.last_offer_at ? fromMySQLDateTime(r.last_offer_at) : null,
    autoOfferAt: r.auto_offer_at ? fromMySQLDateTime(r.auto_offer_at) : null,
    bought: (lastOrder.get(r.email) ?? "") >= r.created_at,
  }));
}

/** Confirmed, hasn't bought since signing up, and no offer in the last week. */
export function dueForOffer(subscribers: Subscriber[], locale: string): Subscriber[] {
  const limit = Date.now() - OFFER_GAP_DAYS * 86_400_000;
  return subscribers.filter(
    (s) => !s.bought && (locale === "all" || s.locale === locale) && (!s.lastOfferAt || new Date(s.lastOfferAt).getTime() < limit)
  );
}

/** Takes one person for this send, so two presses can't email them twice. */
export async function claimForOffer(id: number): Promise<boolean> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE offer_subscribers SET last_offer_at = ? WHERE id = ? AND status = 'confirmed' AND (last_offer_at IS NULL OR last_offer_at < ?)",
    [now(), id, ago(OFFER_GAP_DAYS * 86_400_000)]
  );
  return result.affectedRows === 1;
}

export async function releaseOffer(id: number): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE offer_subscribers SET last_offer_at = NULL WHERE id = ?", [id]);
}

/** Takes one person for their automatic offer. They only ever get one. */
export async function claimForAutoOffer(id: number): Promise<boolean> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE offer_subscribers SET auto_offer_at = ?, last_offer_at = ? WHERE id = ? AND status = 'confirmed' AND auto_offer_at IS NULL AND (last_offer_at IS NULL OR last_offer_at < ?)",
    [now(), now(), id, ago(OFFER_GAP_DAYS * 86_400_000)]
  );
  return result.affectedRows === 1;
}

/** The email didn't go: try again on the next run. */
export async function releaseAutoOffer(id: number, lastOfferAt: string | null): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE offer_subscribers SET auto_offer_at = NULL, last_offer_at = ? WHERE id = ?", [lastOfferAt ? toMySQLDateTime(new Date(lastOfferAt)) : null, id]);
}

export async function recordCartAdd(planId: string, country: string | null): Promise<void> {
  const pool = await getPool();
  await pool.query("INSERT INTO cart_adds (plan_id, country, created_at) VALUES (?, ?, ?)", [planId, country, now()]);
}

/** Cart additions per visitor country, most first. A null country is unknown. */
export async function getCartCountries(days = 30): Promise<{ country: string | null; adds: number }[]> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { country: string | null; n: number })[]>(
    "SELECT country, COUNT(*) AS n FROM cart_adds WHERE created_at > ? GROUP BY country ORDER BY n DESC",
    [ago(days * 86_400_000)]
  );
  return rows.map((r) => ({ country: r.country, adds: Number(r.n) }));
}

export interface CartFigure {
  planId: string;
  adds: number;
  sales: number;
}

export async function getCartFigures(days = 30): Promise<CartFigure[]> {
  const pool = await getPool();
  const since = ago(days * 86_400_000);
  type Count = RowDataPacket & { plan_id: string; n: number };
  const [adds] = await pool.query<Count[]>("SELECT plan_id, COUNT(*) AS n FROM cart_adds WHERE created_at > ? GROUP BY plan_id ORDER BY n DESC LIMIT 50", [since]);
  if (adds.length === 0) return [];
  const [sales] = await pool.query<Count[]>(
    "SELECT plan_id, COUNT(*) AS n FROM orders WHERE status = 'completed' AND created_at > ? AND plan_id IN (?) GROUP BY plan_id",
    [since, adds.map((a) => a.plan_id)]
  );
  const sold = new Map(sales.map((s) => [s.plan_id, Number(s.n)]));
  return adds.map((a) => ({ planId: a.plan_id, adds: Number(a.n), sales: sold.get(a.plan_id) ?? 0 }));
}

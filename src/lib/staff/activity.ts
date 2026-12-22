// The "shop activity" part of the admin dashboard: carts, checkouts, offer
// sign-ups, coins, invitations and support requests.
import type { RowDataPacket } from "mysql2/promise";
import { LIVE_ORDER_SQL } from "@/lib/checkout/order-kind";
import { getRewardsOverview } from "@/lib/rewards/repository";
import { listTicketsForAdmin } from "@/lib/support/repository";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "./db";

const DAY = 86_400_000;
const since = (days: number) => toMySQLDateTime(new Date(Date.now() - days * DAY));

async function row(sql: string, values: unknown[] = []): Promise<Record<string, number>> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>(sql, values);
  return Object.fromEntries(Object.entries(rows[0] ?? {}).map(([k, v]) => [k, Number(v ?? 0)]));
}

const getCarts = () => row("SELECT COUNT(*) AS month, SUM(created_at > ?) AS day FROM cart_adds WHERE created_at > ?", [since(1), since(30)]);

// One payment can hold several orders (a cart), so payments are counted, not rows.
const PAYMENTS_SQL = `SELECT MIN(id) AS id, MIN(customer_name) AS name, MIN(customer_email) AS email, MIN(plan_name) AS plan,
    COUNT(*) AS items, SUM(amount_eur) AS amount, MAX(created_at) AS created_at,
    MAX(status IN ('completed', 'refunded')) AS paid, MAX(archived_at IS NULL) AS visible
  FROM orders
  WHERE stripe_checkout_session_id IS NOT NULL AND ${LIVE_ORDER_SQL} AND created_at > ?
  GROUP BY stripe_checkout_session_id`;

const getCheckouts = () => row(`SELECT COUNT(*) AS started, SUM(paid) AS paid FROM (${PAYMENTS_SQL}) AS p`, [since(30)]);

async function getUnpaid() {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { id: number; name: string; email: string; plan: string; items: number; amount: string; created_at: string })[]>(
    `SELECT * FROM (${PAYMENTS_SQL}) AS p WHERE paid = 0 AND visible = 1 ORDER BY id DESC LIMIT 8`,
    [since(30)]
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    plan: r.plan,
    items: Number(r.items),
    amountEur: Number(r.amount),
    createdAt: fromMySQLDateTime(r.created_at),
  }));
}

async function getRecentCarts() {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { id: number; plan_id: string; country: string | null; created_at: string })[]>(
    "SELECT id, plan_id, country, created_at FROM cart_adds ORDER BY id DESC LIMIT 15"
  );
  return rows.map((r) => ({ id: r.id, planId: r.plan_id, country: r.country, createdAt: fromMySQLDateTime(r.created_at) }));
}

const getSubscribers = () => row("SELECT COUNT(*) AS total FROM offer_subscribers WHERE status = 'confirmed'");

async function getRewards() {
  const { customers } = await getRewardsOverview();
  const invites = await row("SELECT COUNT(*) AS total FROM referrals r JOIN orders o ON o.id = r.order_id WHERE o.status = 'completed'");
  return {
    coins: customers.reduce((sum, c) => sum + c.available + c.pending, 0),
    holders: customers.length,
    invites: invites.total,
  };
}

async function getSupport() {
  const counts = await row("SELECT SUM(status = 'open') AS open, SUM(admin_unread) AS unread FROM support_tickets");
  return { open: counts.open, unread: counts.unread, recent: (await listTicketsForAdmin("all")).slice(0, 5) };
}

/** One part failing must never break the dashboard: it shows a dash instead. */
const safe = <T>(part: Promise<T>): Promise<T | null> =>
  part.catch((error) => {
    console.error("[dashboard] Activity figure failed:", error);
    return null;
  });

export async function getShopActivity() {
  const [carts, recentCarts, checkouts, unpaid, subscribers, rewards, support] = await Promise.all([
    safe(getCarts()),
    safe(getRecentCarts()),
    safe(getCheckouts()),
    safe(getUnpaid()),
    safe(getSubscribers()),
    safe(getRewards()),
    safe(getSupport()),
  ]);
  return { carts, recentCarts, checkouts, unpaid, subscribers, rewards, support };
}

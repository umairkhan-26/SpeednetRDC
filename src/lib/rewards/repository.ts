import { createHash, randomInt } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";
import { isCustomerSignInConfigured } from "@/lib/customer/session";
import {
  addDays,
  coinBalance,
  MATURE_DAYS,
  REFERRAL_ALPHABET,
  sameMailbox,
  type CoinBalance,
  type CoinCredit,
  type CoinSpend,
} from "./rules";

/** Coins and invites are switched on with REWARDS_ENABLED="true" (and need customer sign-in). */
export function isRewardsEnabled(): boolean {
  return process.env.REWARDS_ENABLED === "true" && isCustomerSignInConfigured();
}

/** How long a payment page that holds coins stays open (Stripe's minimum is 30). */
export const COIN_SESSION_MINUTES = 31;

const key = (email: string) => email.trim().toLowerCase();
const pendingSince = () => toMySQLDateTime(new Date(Date.now() - (COIN_SESSION_MINUTES + 1) * 60_000));

interface LedgerRow extends RowDataPacket {
  email: string;
  kind: "earn" | "referral" | "spend";
  coins: number;
  created_at: string;
  status: string;
  product_type: string | null;
  provisioned_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
}

// An invite only pays once per friend: the first of their paid orders that used one.
const LEDGER_SQL = `SELECT l.email, l.kind, l.coins, l.created_at, o.status, o.product_type, o.provisioned_at, o.shipped_at, o.delivered_at
  FROM coin_ledger l JOIN orders o ON o.id = l.order_id
  WHERE (l.kind <> 'referral' OR NOT EXISTS (
    SELECT 1 FROM referrals mine
    JOIN referrals earlier ON earlier.friend_email = mine.friend_email AND earlier.order_id < mine.order_id
    JOIN orders eo ON eo.id = earlier.order_id AND eo.status = 'completed'
    WHERE mine.order_id = l.order_id))`;

/** When an order reached the customer, or null while it hasn't. */
function deliveredOn(row: LedgerRow): Date | null {
  const date = (value: string | null) => (value ? new Date(fromMySQLDateTime(value)) : null);
  if (row.product_type !== "physical_sim") return date(row.provisioned_at);
  // A SIM card nobody marked as arrived counts as arrived two weeks after posting.
  const shipped = date(row.shipped_at);
  return date(row.delivered_at) ?? (shipped ? addDays(shipped, 14) : null);
}

function balanceOf(rows: LedgerRow[], ignoreHolds = false, now = new Date()): CoinBalance {
  const credits: CoinCredit[] = [];
  const spends: CoinSpend[] = [];
  const holdSince = pendingSince();
  for (const row of rows) {
    const createdAt = new Date(fromMySQLDateTime(row.created_at));
    if (row.kind === "spend") {
      // Held while the payment is open; given back if it fails or is refunded.
      if (row.status === "completed" || (!ignoreHolds && row.status === "pending" && row.created_at > holdSince)) spends.push({ coins: -row.coins, at: createdAt });
    } else if (row.status === "completed") {
      const delivered = deliveredOn(row);
      credits.push({ coins: row.coins, availableAt: delivered ? addDays(delivered, MATURE_DAYS) : null });
    }
  }
  return coinBalance(credits, spends, now);
}

/** `ignoreHolds`: count coins on a still-open payment page as free (a new checkout closes it). */
export async function getCoinBalance(email: string, opts: { ignoreHolds?: boolean } = {}): Promise<CoinBalance> {
  const pool = await getPool();
  const [rows] = await pool.query<LedgerRow[]>(`${LEDGER_SQL} AND l.email = ?`, [key(email)]);
  return balanceOf(rows, opts.ignoreHolds);
}

export async function recordCoins(kind: "earn" | "referral" | "spend", orderId: number, email: string, coins: number): Promise<void> {
  if (coins <= 0) return;
  const pool = await getPool();
  await pool.query("INSERT IGNORE INTO coin_ledger (email, kind, coins, order_id, created_at) VALUES (?, ?, ?, ?, ?)", [
    key(email),
    kind,
    kind === "spend" ? -coins : coins,
    orderId,
    toMySQLDateTime(new Date()),
  ]);
}

/** Runs one checkout at a time per customer, so the same coins can't be spent twice. */
export async function withCoinLock<T>(email: string, run: () => Promise<T>): Promise<T> {
  const pool = await getPool();
  const connection = await pool.getConnection();
  const name = `coins:${createHash("sha256").update(key(email)).digest("hex").slice(0, 40)}`;
  try {
    const [rows] = await connection.query<(RowDataPacket & { ok: number })[]>("SELECT GET_LOCK(?, 10) AS ok", [name]);
    if (Number(rows[0]?.ok) !== 1) throw new Error("Couldn't lock the coin balance");
    try {
      return await run();
    } finally {
      await connection.query("SELECT RELEASE_LOCK(?)", [name]);
    }
  } finally {
    connection.release();
  }
}

/** Payment pages still open that hold this customer's coins. */
export async function openCoinSessions(email: string): Promise<string[]> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { id: string })[]>(
    `SELECT DISTINCT o.stripe_checkout_session_id AS id FROM coin_ledger l JOIN orders o ON o.id = l.order_id
     WHERE l.email = ? AND l.kind = 'spend' AND o.status = 'pending' AND o.created_at > ? AND o.stripe_checkout_session_id IS NOT NULL`,
    [key(email), pendingSince()]
  );
  return rows.map((r) => r.id);
}

/** The customer's invite code, made the first time it's asked for. */
export async function getReferralCode(email: string): Promise<string> {
  const pool = await getPool();
  for (let attempt = 0; attempt < 10; attempt++) {
    const [rows] = await pool.query<(RowDataPacket & { code: string })[]>("SELECT code FROM referral_codes WHERE email = ?", [key(email)]);
    if (rows[0]) return rows[0].code;
    const code = Array.from({ length: 6 }, () => REFERRAL_ALPHABET[randomInt(REFERRAL_ALPHABET.length)]).join("");
    await pool.query("INSERT IGNORE INTO referral_codes (email, code, created_at) VALUES (?, ?, ?)", [key(email), code, toMySQLDateTime(new Date())]);
  }
  throw new Error("Couldn't create an invite code");
}

/**
 * Who invited this buyer, if the code counts for them: it exists, isn't
 * their own, and they have never had a paid order.
 */
export async function findReferrer(code: string, friendEmail: string): Promise<string | null> {
  const pool = await getPool();
  const [codes] = await pool.query<(RowDataPacket & { email: string })[]>("SELECT email FROM referral_codes WHERE code = ?", [code]);
  const referrer = codes[0]?.email;
  if (!referrer || sameMailbox(referrer, friendEmail)) return null;
  const [orders] = await pool.query<RowDataPacket[]>("SELECT 1 FROM orders WHERE LOWER(customer_email) = ? AND status IN ('completed', 'refunded') LIMIT 1", [
    key(friendEmail),
  ]);
  return orders.length ? null : referrer;
}

export async function recordReferral(orderId: number, referrer: string, friend: string, discountCents: number): Promise<void> {
  const pool = await getPool();
  await pool.query("INSERT IGNORE INTO referrals (order_id, referrer_email, friend_email, discount_eur, created_at) VALUES (?, ?, ?, ?, ?)", [
    orderId,
    key(referrer),
    key(friend),
    discountCents / 100,
    toMySQLDateTime(new Date()),
  ]);
}

/** Once per invite, after the friend paid: who to tell. Null if nobody. */
export async function claimReferralNotice(orderId: number): Promise<string | null> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE referrals SET notified_at = ? WHERE order_id = ? AND notified_at IS NULL
     AND EXISTS (SELECT 1 FROM orders o WHERE o.id = referrals.order_id AND o.status = 'completed')`,
    [toMySQLDateTime(new Date()), orderId]
  );
  if (result.affectedRows !== 1) return null;
  const [rows] = await pool.query<(RowDataPacket & { referrer_email: string })[]>("SELECT referrer_email FROM referrals WHERE order_id = ?", [orderId]);
  return rows[0]?.referrer_email ?? null;
}

/** The coins one payment's orders earn. */
export async function coinsEarnedByOrders(orderIds: number[]): Promise<number> {
  if (orderIds.length === 0) return 0;
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { coins: string | null })[]>("SELECT SUM(coins) AS coins FROM coin_ledger WHERE kind = 'earn' AND order_id IN (?)", [
    orderIds,
  ]);
  return Number(rows[0]?.coins ?? 0);
}

export interface RewardsOverview {
  customers: { email: string; available: number; pending: number }[];
  invites: { orderId: number; referrer: string; friend: string; discountEur: number; status: string; createdAt: string }[];
}

/** For the admin panel: who holds coins, and who invited whom. */
export async function getRewardsOverview(): Promise<RewardsOverview> {
  const pool = await getPool();
  const [ledger] = await pool.query<LedgerRow[]>(LEDGER_SQL);
  const byEmail = new Map<string, LedgerRow[]>();
  for (const row of ledger) byEmail.set(row.email, [...(byEmail.get(row.email) ?? []), row]);
  const customers = [...byEmail]
    .map(([email, rows]) => {
      const { available, pending } = balanceOf(rows);
      return { email, available, pending };
    })
    .filter((c) => c.available > 0 || c.pending > 0)
    .sort((a, b) => b.available + b.pending - (a.available + a.pending));
  const [invites] = await pool.query<
    (RowDataPacket & { order_id: number; referrer_email: string; friend_email: string; discount_eur: string; status: string; created_at: string })[]
  >(
    `SELECT r.*, o.status FROM referrals r JOIN orders o ON o.id = r.order_id
     WHERE o.status IN ('completed', 'refunded') ORDER BY r.order_id DESC LIMIT 200`
  );
  return {
    customers,
    invites: invites.map((r) => ({
      orderId: r.order_id,
      referrer: r.referrer_email,
      friend: r.friend_email,
      discountEur: Number(r.discount_eur),
      status: r.status,
      createdAt: fromMySQLDateTime(r.created_at),
    })),
  };
}

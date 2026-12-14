import { randomInt } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";
import { normalizeCode } from "./rules";

/** How long a limited code's payment page stays open (Stripe's minimum is 30). */
export const LIMITED_CODE_SESSION_MINUTES = 31;

// A use is one payment (a cart counts once): paid, refunded since, or still on
// its way to being paid. Abandoned payments stop counting once they expire.
// BINARY: on the live database the older orders table has another collation.
const USES_SQL = `(SELECT COUNT(DISTINCT COALESCE(o.stripe_checkout_session_id, CONCAT('order-', o.id))) FROM orders o
  WHERE BINARY o.promo_code = BINARY p.code AND (o.status IN ('completed', 'refunded') OR (o.status = 'pending' AND o.created_at > ?)))`;

const pendingSince = () => toMySQLDateTime(new Date(Date.now() - (LIMITED_CODE_SESSION_MINUTES + 1) * 60_000));

interface PromoRow extends RowDataPacket {
  id: number;
  code: string;
  percent: number;
  max_uses: number | null;
  expires_on: string | null;
  note: string | null;
  active: number;
  keep_profit: number;
  created_at: string;
  uses: number;
}

export type PromoStatus = "active" | "off" | "expired" | "usedUp";

export interface PromoCode {
  id: number;
  code: string;
  percent: number;
  maxUses: number | null;
  /** Last day it works (YYYY-MM-DD, UTC). */
  expiresOn: string | null;
  note: string | null;
  uses: number;
  status: PromoStatus;
  /** Only works while the order still earns something. */
  keepProfit: boolean;
  createdAt: string;
}

function toPromoCode(row: PromoRow): PromoCode {
  const expiresOn = row.expires_on ? String(row.expires_on).slice(0, 10) : null;
  const uses = Number(row.uses);
  const status: PromoStatus = !row.active
    ? "off"
    : expiresOn && expiresOn < new Date().toISOString().slice(0, 10)
      ? "expired"
      : row.max_uses !== null && uses >= row.max_uses
        ? "usedUp"
        : "active";
  return { id: row.id, code: row.code, percent: row.percent, maxUses: row.max_uses, expiresOn, note: row.note, uses, status, keepProfit: Boolean(row.keep_profit), createdAt: fromMySQLDateTime(row.created_at) };
}

/** The code if a customer can use it right now, otherwise null. */
export async function findUsablePromo(value: unknown): Promise<PromoCode | null> {
  const code = normalizeCode(value);
  if (!code) return null;
  const pool = await getPool();
  const [rows] = await pool.query<PromoRow[]>(`SELECT p.*, ${USES_SQL} AS uses FROM promo_codes p WHERE p.code = ?`, [pendingSince(), code]);
  const promo = rows[0] ? toPromoCode(rows[0]) : null;
  return promo?.status === "active" ? promo : null;
}

/** Runs one checkout at a time per code, so a limited code can't be used twice at once. */
export async function withPromoLock<T>(code: string, run: () => Promise<T>): Promise<T> {
  const pool = await getPool();
  const connection = await pool.getConnection();
  const name = `promo:${code}`;
  try {
    const [rows] = await connection.query<(RowDataPacket & { ok: number })[]>("SELECT GET_LOCK(?, 10) AS ok", [name]);
    if (Number(rows[0]?.ok) !== 1) throw new Error(`Couldn't lock promo code ${code}`);
    try {
      return await run();
    } finally {
      await connection.query("SELECT RELEASE_LOCK(?)", [name]);
    }
  } finally {
    connection.release();
  }
}

export async function recordOrderPromo(orderId: number, code: string, discountEur: number): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE orders SET promo_code = ?, discount_eur = ? WHERE id = ?", [code, discountEur, orderId]);
}

export async function listPromoCodes(): Promise<PromoCode[]> {
  const pool = await getPool();
  const [rows] = await pool.query<PromoRow[]>(`SELECT p.*, ${USES_SQL} AS uses FROM promo_codes p ORDER BY p.id DESC LIMIT 500`, [pendingSince()]);
  return rows.map(toPromoCode);
}

// No 0/O or 1/I/L, so a code can be read out or copied from a poster.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const randomCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export interface NewPromoCodes {
  /** The admin's own code, or null to generate random ones. */
  code: string | null;
  quantity: number;
  percent: number;
  maxUses: number | null;
  expiresOn: string | null;
  note: string | null;
  /** The admin who made it; null when the site did. */
  createdBy: number | null;
  keepProfit?: boolean;
}

/** Returns the codes created; empty if the chosen code already exists. */
export async function createPromoCodes(input: NewPromoCodes): Promise<string[]> {
  const pool = await getPool();
  const created: string[] = [];
  const wanted = input.code ? 1 : input.quantity;
  for (let attempt = 0; created.length < wanted && attempt < wanted + 20; attempt++) {
    const code = input.code ?? randomCode();
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT IGNORE INTO promo_codes (code, percent, max_uses, expires_on, note, active, created_by, created_at, keep_profit) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)",
      [code, input.percent, input.maxUses, input.expiresOn, input.note, input.createdBy, toMySQLDateTime(new Date()), input.keepProfit ? 1 : 0]
    );
    if (result.affectedRows === 1) created.push(code);
    else if (input.code) break;
  }
  return created;
}

/** A code the site made earlier for the same purpose, so a retry reuses it. */
export async function findPromoByNote(note: string): Promise<{ code: string; expiresOn: string | null } | null> {
  const pool = await getPool();
  const [rows] = await pool.query<PromoRow[]>("SELECT code, expires_on FROM promo_codes WHERE note = ? AND keep_profit = 1 AND active = 1 ORDER BY id DESC LIMIT 1", [note]);
  return rows[0] ? { code: rows[0].code, expiresOn: rows[0].expires_on ? String(rows[0].expires_on).slice(0, 10) : null } : null;
}

export async function setPromoActive(id: number, active: boolean): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE promo_codes SET active = ? WHERE id = ?", [active ? 1 : 0, id]);
}

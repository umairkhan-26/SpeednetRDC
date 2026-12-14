import { createHmac, timingSafeEqual } from "node:crypto";

// The private links in offer emails: "yes, send me offers" and "stop". Signed
// with CUSTOMER_SESSION_SECRET. "~" separates the parts because the language
// router skips addresses containing a dot.

export type OfferAction = "confirm" | "stop";

function sign(data: string): string | null {
  const secret = process.env.CUSTOMER_SESSION_SECRET;
  return secret ? createHmac("sha256", secret).update(`offers|${data}`).digest("base64url") : null;
}

/** The password in the cron job's address for /api/offers/auto. */
export function autoRunKey(): string | null {
  return sign("auto-run");
}

export function isAutoRunKey(value: string): boolean {
  const expected = autoRunKey();
  if (!expected) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(value);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function offerToken(action: OfferAction, subscriberId: number): string | null {
  const signature = sign(`${action}|${subscriberId}`);
  return signature ? `${action}~${subscriberId}~${signature}` : null;
}

export function readOfferToken(token: string): { action: OfferAction; id: number } | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(token);
  } catch {
    return null;
  }
  const [action, id, signature] = decoded.split("~");
  if ((action !== "confirm" && action !== "stop") || !/^\d{1,10}$/.test(id ?? "") || !signature) return null;
  const expected = sign(`${action}|${id}`);
  if (!expected) return null;
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b) ? { action, id: Number(id) } : null;
}

import { createHmac, timingSafeEqual } from "node:crypto";

// The private links in a review request: "write a review for this order" and
// "stop these emails". Each is signed with CUSTOMER_SESSION_SECRET, so it
// can't be guessed or altered and nothing needs storing. "~" separates the
// parts because the language router skips addresses containing a dot.

function sign(purpose: "review" | "stop", data: string): string | null {
  const secret = process.env.CUSTOMER_SESSION_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(`${purpose}|${data}`).digest("base64url");
}

function matches(expected: string | null, provided: string): boolean {
  if (!expected) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** null until CUSTOMER_SESSION_SECRET is set (review links are then off). */
export function reviewToken(orderId: number): string | null {
  const signature = sign("review", String(orderId));
  return signature ? `${orderId}~${signature}` : null;
}

export function orderIdFromReviewToken(token: string): number | null {
  const [id, signature] = safeDecode(token).split("~");
  if (!id || !signature || !/^\d{1,10}$/.test(id)) return null;
  return matches(sign("review", id), signature) ? Number(id) : null;
}

export function stopToken(email: string): string | null {
  const body = Buffer.from(email.trim().toLowerCase(), "utf8").toString("base64url");
  const signature = sign("stop", body);
  return signature ? `${body}~${signature}` : null;
}

export function emailFromStopToken(token: string): string | null {
  const [body, signature] = safeDecode(token).split("~");
  if (!body || !signature || !matches(sign("stop", body), signature)) return null;
  return Buffer.from(body, "base64url").toString("utf8");
}

/** Route parameters can arrive percent-encoded ("~" as %7E). */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(String(value ?? ""));
  } catch {
    return "";
  }
}

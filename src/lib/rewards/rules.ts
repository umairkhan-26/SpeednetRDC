// The rules of SpeedNet Coins and "invite a friend". Pure functions with no
// imports, so they run the same on the server, in the browser and in
// scripts/test-rewards.mjs. Money is counted in cents; 1 coin = 1 cent.

/** Coins earned on what is paid. */
export const EARN_PERCENT = 5;
// Coins can be used as soon as the order that earned them is paid. A refunded
// order's coins are taken back from the rest of the balance.
/** Days after delivery before the "your coins are waiting" email. */
export const REMIND_AFTER_DAYS = 7;
/** Months a coin lasts once it can be used. */
export const EXPIRY_MONTHS = 12;
/** What a friend gets off their first order. */
export const FRIEND_PERCENT = 10;
/** The smallest first order the friend discount applies to. */
export const FRIEND_MIN_ORDER_CENTS = 1000;
/** What the person who invited them gets. */
export const REFERRER_COINS = 150;
/** The smallest card payment left after coins. */
export const MIN_CARD_CENTS = 50;

// For the "does this order still make money" check on the friend discount.
const VAT = 0.21;
const CARD_FEE_RATE = 0.015;
const CARD_FEE_CENTS = 25;
const MIN_PROFIT_CENTS = 100;

export function coinsForPayment(paidCents: number): number {
  return Math.max(0, Math.floor((paidCents * EARN_PERCENT) / 100));
}

export function friendDiscountCents(fullCents: number): number {
  return Math.round((fullCents * FRIEND_PERCENT) / 100);
}

/**
 * Whether a first order may get the friend discount: at least €10, and after
 * the discount, VAT, the card fee, the plans' cost and the inviter's reward
 * it still leaves at least €1. An unknown cost means no.
 */
export function friendDiscountAllowed(paidCents: number, discountCents: number, costCents: number | null): boolean {
  if (costCents === null || paidCents + discountCents < FRIEND_MIN_ORDER_CENTS) return false;
  const left = paidCents / (1 + VAT) - costCents - (paidCents * CARD_FEE_RATE + CARD_FEE_CENTS) - REFERRER_COINS;
  return left >= MIN_PROFIT_CENTS;
}

/** How many coins can go on this payment: all of them, except what must be left to pay by card. */
export function spendableCoins(balance: number, totalCents: number): number {
  return Math.max(0, Math.min(Math.floor(balance), totalCents - MIN_CARD_CENTS));
}

/** Splits a discount over the orders of one payment, in proportion, exact to the cent. */
export function splitCents(discountCents: number, amountsCents: number[]): number[] {
  const total = amountsCents.reduce((sum, a) => sum + a, 0);
  if (total <= 0) return amountsCents.map(() => 0);
  let done = 0;
  let seen = 0;
  return amountsCents.map((amount) => {
    seen += amount;
    const upTo = Math.round((discountCents * seen) / total);
    const share = upTo - done;
    done = upTo;
    return share;
  });
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCMonth(result.getUTCMonth() + months);
  // 31 January + 1 month is the end of February, not early March.
  if (result.getUTCDate() !== day) result.setUTCDate(0);
  return result;
}

export interface CoinCredit {
  coins: number;
  /** When they can be used; null while the order isn't delivered yet. */
  availableAt: Date | null;
}

export interface CoinSpend {
  coins: number;
  at: Date;
}

export interface CoinBalance {
  /** Can be used now. */
  available: number;
  /** Earned, not usable yet. */
  pending: number;
  /** The next date pending coins arrive, when it is already known. */
  nextArrival: Date | null;
  /** The first date some of the available coins run out. */
  nextExpiry: Date | null;
}

/**
 * Works out a balance from what was earned and spent. Each spend takes the
 * coins closest to running out first; expired coins are simply not counted.
 */
export function coinBalance(credits: CoinCredit[], spends: CoinSpend[], now: Date): CoinBalance {
  const lots = credits
    .filter((c): c is { coins: number; availableAt: Date } => c.availableAt !== null && c.availableAt <= now)
    .map((c) => ({ left: c.coins, from: c.availableAt, until: addMonths(c.availableAt, EXPIRY_MONTHS) }))
    .sort((a, b) => a.until.getTime() - b.until.getTime());

  for (const spend of [...spends].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    let owed = spend.coins;
    for (const lot of lots) {
      if (owed <= 0) break;
      if (lot.from > spend.at || lot.until <= spend.at) continue;
      const taken = Math.min(lot.left, owed);
      lot.left -= taken;
      owed -= taken;
    }
    // Coins spent whose earning order was refunded later: taken from the rest.
    for (const lot of lots) {
      if (owed <= 0) break;
      if (lot.until <= spend.at) continue;
      const taken = Math.min(lot.left, owed);
      lot.left -= taken;
      owed -= taken;
    }
  }

  const usable = lots.filter((lot) => lot.left > 0 && lot.until > now);
  const waiting = credits.filter((c) => c.availableAt === null || c.availableAt > now);
  const arrivals = waiting.flatMap((c) => (c.availableAt ? [c.availableAt.getTime()] : []));
  return {
    available: usable.reduce((sum, lot) => sum + lot.left, 0),
    pending: waiting.reduce((sum, c) => sum + c.coins, 0),
    nextArrival: arrivals.length ? new Date(Math.min(...arrivals)) : null,
    nextExpiry: usable.length ? usable[0].until : null,
  };
}

/** Referral codes: letters and digits that can't be mistaken for each other. */
export const REFERRAL_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function normalizeReferralCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return new RegExp(`^[${REFERRAL_ALPHABET}]{6}$`).test(code) ? code : null;
}

/** The same mailbox written differently (capitals, +tags, Gmail dots), to stop self-invites. */
export function sameMailbox(a: string, b: string): boolean {
  const key = (email: string) => {
    const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
    const name = local.split("+")[0];
    const gmail = domain === "gmail.com" || domain === "googlemail.com";
    return gmail ? `${name.replace(/\./g, "")}@gmail.com` : `${name}@${domain}`;
  };
  return key(a) === key(b);
}

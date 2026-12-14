// Promo codes: a percentage off eSIM plans (never off SIM cards or shipping).

/** 100% would be a free order, which has no payment to deliver an eSIM after. */
export const MIN_PERCENT = 1;
export const MAX_PERCENT = 90;
export const MAX_BATCH = 100;
export const MAX_NOTE = 120;
/** Stripe refuses card payments under €0.50. */
export const MIN_CHARGE_EUR = 0.5;

// For codes that must not sell at a loss: what is left of a payment after VAT,
// the card fee and the plans' cost (the same figures as the friend discount).
const VAT = 0.21;
const CARD_FEE_RATE = 0.015;
const CARD_FEE_CENTS = 25;
const MIN_PROFIT_CENTS = 100;

/** Whether a payment still leaves at least €1. An unknown cost means no. */
export function keepsProfit(paidCents: number, costCents: number | null): boolean {
  if (costCents === null) return false;
  return paidCents / (1 + VAT) - costCents - (paidCents * CARD_FEE_RATE + CARD_FEE_CENTS) >= MIN_PROFIT_CENTS;
}

const CODE_PATTERN = /^[A-Z0-9-]{3,32}$/;

/** The code as stored: capitals, no spaces. Null if it can't be one. */
export function normalizeCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.replace(/\s+/g, "").toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

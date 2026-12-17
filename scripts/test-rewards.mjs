// Checks the coin and referral rules: node --test scripts/test-rewards.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import * as r from "../src/lib/rewards/rules.ts";

const day = (s) => new Date(`${s}T12:00:00Z`);

test("5% of what is paid, rounded down", () => {
  assert.equal(r.coinsForPayment(1599), 79);
  assert.equal(r.coinsForPayment(19), 0);
});

test("friend discount: at least €10 and still €1 left", () => {
  assert.equal(r.friendDiscountAllowed(810, 90, 100), false); // under €10
  assert.equal(r.friendDiscountAllowed(1439, 160, 500), true);
  assert.equal(r.friendDiscountAllowed(1439, 160, 1000), false);
  assert.equal(r.friendDiscountAllowed(1439, 160, null), false);
});

test("coins leave the minimum card payment", () => {
  assert.equal(r.spendableCoins(5000, 1000), 950);
  assert.equal(r.spendableCoins(20, 1000), 20);
  assert.equal(r.spendableCoins(20, 40), 0);
});

test("a discount splits exactly over a cart", () => {
  const parts = r.splitCents(100, [333, 333, 334]);
  assert.equal(parts.reduce((a, b) => a + b), 100);
});

test("pending, available, spent and expired coins", () => {
  const credits = [
    { coins: 100, availableAt: day("2025-01-01") }, // expired
    { coins: 200, availableAt: day("2026-03-01") },
    { coins: 50, availableAt: day("2026-12-10") }, // not yet
    { coins: 30, availableAt: null }, // not delivered
  ];
  const b = r.coinBalance(credits, [{ coins: 80, at: day("2026-06-01") }], day("2026-12-04"));
  assert.equal(b.available, 120);
  assert.equal(b.pending, 80);
  assert.deepEqual(b.nextArrival, day("2026-12-10"));
  assert.deepEqual(b.nextExpiry, day("2027-03-01"));
});

test("the oldest coins are spent first", () => {
  const credits = [
    { coins: 100, availableAt: day("2026-01-01") },
    { coins: 100, availableAt: day("2026-06-01") },
  ];
  const b = r.coinBalance(credits, [{ coins: 100, at: day("2026-07-01") }], day("2027-02-01"));
  assert.equal(b.available, 100);
});

test("month ends", () => {
  assert.deepEqual(r.addMonths(day("2028-02-29"), 12), day("2029-02-28"));
});

test("referral codes and self-invites", () => {
  assert.equal(r.normalizeReferralCode(" k7m2qx "), "K7M2QX");
  assert.equal(r.normalizeReferralCode("K7M2Q0"), null);
  assert.equal(r.sameMailbox("Jo.Doe+x@gmail.com", "jodoe@googlemail.com"), true);
  assert.equal(r.sameMailbox("a.b@example.com", "ab@example.com"), false);
});

test("automatic offer codes: only while the order still earns €1", async () => {
  const { keepsProfit } = await import("../src/lib/promo/rules.ts");
  assert.equal(keepsProfit(1439, 500), true);
  assert.equal(keepsProfit(1439, 1100), false);
  assert.equal(keepsProfit(1439, null), false);
});

test("reminders: next morning, day 4 and day 9, Brussels time", async () => {
  const { dueReminder } = await import("../src/lib/offers/schedule.ts");
  const at = (s) => new Date(s);
  const start = at("2026-12-20T21:00:00Z"); // 22:00 in Brussels
  assert.equal(dueReminder(0, start, null, at("2026-12-21T07:00:00Z")), null); // 08:00
  assert.equal(dueReminder(0, start, null, at("2026-12-21T08:00:00Z")), 1); // 09:00
  assert.equal(dueReminder(0, start, null, at("2026-12-21T11:00:00Z")), null); // noon
  assert.equal(dueReminder(1, start, at("2026-12-21T08:00:00Z"), at("2026-12-23T08:00:00Z")), null);
  assert.equal(dueReminder(1, start, at("2026-12-21T08:00:00Z"), at("2026-12-24T08:00:00Z")), 2);
  assert.equal(dueReminder(2, start, at("2026-12-24T08:00:00Z"), at("2026-12-29T08:00:00Z")), 3);
  assert.equal(dueReminder(3, start, null, at("2026-12-29T08:00:00Z")), null);
  assert.equal(dueReminder(0, start, null, at("2027-01-05T08:00:00Z")), null); // too late
});

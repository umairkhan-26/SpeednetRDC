// Checks the admin date filters and the sales charts: node --test scripts/test-dates.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { brusselsInstant, resolveDateRange, salesSeries } from "../src/lib/staff/date-range.ts";

const iso = (r) => [r.from?.toISOString(), r.to?.toISOString()];

test("Belgian days in winter and summer", () => {
  assert.deepEqual(iso(resolveDateRange({ from: "2026-12-12", to: "2026-12-14" })), ["2026-12-11T23:00:00.000Z", "2026-12-14T23:00:00.000Z"]);
  assert.deepEqual(iso(resolveDateRange({ month: "2026-07" })), ["2026-06-30T22:00:00.000Z", "2026-07-31T22:00:00.000Z"]);
});

test("days the clocks change", () => {
  assert.equal(brusselsInstant("2026-03-29", "12:00").toISOString(), "2026-03-29T10:00:00.000Z");
  assert.equal(brusselsInstant("2026-03-29").toISOString(), "2026-03-28T23:00:00.000Z");
  assert.equal(brusselsInstant("2026-10-25", "12:00").toISOString(), "2026-10-25T11:00:00.000Z");
  assert.equal(brusselsInstant("2026-10-25").toISOString(), "2026-10-24T22:00:00.000Z");
});

test("times, with the last minute included", () => {
  assert.deepEqual(iso(resolveDateRange({ from: "2026-12-12", fromTime: "09:30", to: "2026-12-12", toTime: "18:00" })), ["2026-12-12T08:30:00.000Z", "2026-12-12T17:01:00.000Z"]);
});

test("bad input is ignored", () => {
  assert.deepEqual(iso(resolveDateRange({ from: "x", to: "2026-99-99", month: "2026-13" })), [undefined, undefined]);
  assert.deepEqual(iso(resolveDateRange({ from: "2026-12-12", fromTime: "99:99" })), ["2026-12-11T23:00:00.000Z", undefined]);
});

test("sales land on the Belgian day, unpaid orders bring no money, quiet days are zero", () => {
  const { from, to } = resolveDateRange({ from: "2026-12-12", to: "2026-12-14" });
  const at = (s) => new Date(s);
  const { byHour, points } = salesSeries(
    [
      { at: at("2026-12-11T23:30:00Z"), paid: true, revenue: 10, cost: 4 },
      { at: at("2026-12-12T22:59:00Z"), paid: false, revenue: 99, cost: 0 },
      { at: at("2026-12-14T10:00:00Z"), paid: true, revenue: 5.1, cost: 2 },
    ],
    from,
    to
  );
  assert.equal(byHour, false);
  assert.deepEqual(points, [
    { key: "2026-12-12", revenue: 10, profit: 6, orders: 2 },
    { key: "2026-12-13", revenue: 0, profit: 0, orders: 0 },
    { key: "2026-12-14", revenue: 5.1, profit: 3.1, orders: 1 },
  ]);
});

test("a single day is drawn by the hour, also when the clocks change", () => {
  for (const [day, hours] of [["2026-12-12", 24], ["2026-03-29", 23], ["2026-10-25", 25]]) {
    const { from, to } = resolveDateRange({ from: day, to: day });
    const { byHour, points } = salesSeries([], from, to);
    assert.equal(byHour, true);
    assert.equal(points.length, hours);
  }
});

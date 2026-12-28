import { getAppUrl } from "@/lib/checkout/stripe";
import { sendEmail } from "@/lib/email/send";
import { orderPlanName } from "@/data/plans";
import { searchAllSims } from "@/lib/transatel/client";
import { seenOutsidePlanCoverage } from "./coverage";
import { refreshSimStatus } from "./refresh";
import { getSoldSimsByIccid } from "./repository";
import { claim, finish, listDue, usedState } from "./unused-reminders";
import { outsideCoverageEmail } from "./unused-email";

const BATCH = 5;

/**
 * Run by the hourly job: tells customers whose SIM was seen in a country their
 * plan doesn't cover that it works only in those countries. One email per
 * order, and none once data has been used (they have already travelled).
 */
export async function runOutsideCoverageReminders(now = new Date()): Promise<{ sent: number; used: number; retry: number }> {
  const result = { sent: 0, used: 0, retry: 0 };
  const open = await listDue("outside_coverage_reminders", 0, now);
  if (open.length === 0) return result;

  // One search covers every SIM; only those seen outside are looked at further.
  const fleet = await searchAllSims();
  const outside = open.filter((row) => seenOutsidePlanCoverage(row.plan_id, fleet.get(row.iccid)?.lastOriginCountry ?? null));

  for (const row of outside.slice(0, BATCH)) {
    if (!(await claim("outside_coverage_reminders", row, now))) continue;
    let outcome: "sent" | "used" | "retry" = "retry";
    const refreshed = await refreshSimStatus(row.iccid);
    const state = refreshed.ok ? usedState((await getSoldSimsByIccid(row.iccid))[0]?.snapshot ?? null) : null;
    if (state === "used") outcome = "used";
    if (state === "unused") {
      const content = outsideCoverageEmail({
        locale: row.locale,
        customerName: row.customer_name,
        planName: orderPlanName(row.plan_id, row.plan_name),
        orderNumber: `ORD-${row.id}`,
        accessToken: row.access_token,
        baseUrl: getAppUrl(),
      });
      const email = await sendEmail({ to: row.customer_email, ...content, idempotencyKey: `outside-coverage-${row.id}` });
      if (email.ok) outcome = "sent";
    }
    await finish("outside_coverage_reminders", row.id, outcome);
    result[outcome]++;
  }
  return result;
}

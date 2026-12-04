import { requireAdminSession } from "@/lib/staff/auth";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";
import { getRewardsOverview, isRewardsEnabled } from "@/lib/rewards/repository";

const CARD = "rounded-2xl border border-line bg-white p-5";
const HEAD = "border-b border-line text-start text-xs uppercase tracking-wide text-muted";
const CELL = "px-4 py-3 text-start";

const euros = (coins: number) => `€${(coins / 100).toFixed(2)}`;

export default async function AdminRewardsPage() {
  await requireAdminSession();
  const t = await getAdminT();
  const s = (key: string) => t(`rewards.${key}`);
  const { customers, invites } = await getRewardsOverview();
  const available = customers.reduce((sum, c) => sum + c.available, 0);
  const pending = customers.reduce((sum, c) => sum + c.pending, 0);
  const date = (iso: string) => new Date(iso).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{s("title")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{s(isRewardsEnabled() ? "subtitle" : "off")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ["owedNow", available],
            ["owedLater", pending],
          ] as const
        ).map(([key, coins]) => (
          <div key={key} className={CARD}>
            <p className="text-sm text-muted">{s(key)}</p>
            <p dir="ltr" className="mt-1 text-2xl font-bold text-ink">
              {euros(coins)}
            </p>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-bold text-ink">{s("balances")}</h2>
      {customers.length === 0 ? (
        <p className={`${CARD} text-sm text-muted`}>{s("empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className={HEAD}>
              <tr>
                {["customer", "available", "pending"].map((column) => (
                  <th key={column} className={CELL}>
                    {s(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.email}>
                  <td className={CELL}>{c.email}</td>
                  <td className={CELL}>{c.available}</td>
                  <td className={CELL}>{c.pending}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="text-lg font-bold text-ink">{s("invites")}</h2>
      {invites.length === 0 ? (
        <p className={`${CARD} text-sm text-muted`}>{s("noInvites")}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className={HEAD}>
              <tr>
                {["order", "inviter", "friend", "discount", "date"].map((column) => (
                  <th key={column} className={CELL}>
                    {s(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invites.map((i) => (
                <tr key={i.orderId}>
                  <td className={CELL}>
                    ORD-{i.orderId}
                    {i.status === "refunded" && <span className="ms-2 text-xs font-semibold text-orange">{s("refunded")}</span>}
                  </td>
                  <td className={CELL}>{i.referrer}</td>
                  <td className={CELL}>{i.friend}</td>
                  <td dir="ltr" className={CELL}>
                    €{i.discountEur.toFixed(2)}
                  </td>
                  <td className={CELL}>{date(i.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

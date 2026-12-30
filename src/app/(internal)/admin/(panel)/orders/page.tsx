import { ADMIN_ORDER_SEARCH_LIMIT, canDeleteOrder, searchOrdersForAdmin } from "@/lib/checkout/orders-repository";
import { orderKind, type OrderKind } from "@/lib/checkout/order-kind";
import { formatPrice } from "@/lib/format";
import { KindBadge, OrderDeliveryBadge, PaymentBadge } from "../Badges";
import ResendEmailButton from "./ResendEmailButton";
import OrderRowActions from "../OrderRowActions";
import { readDateFilter, resolveDateRange } from "@/lib/staff/date-range";
import { getOrderStats } from "@/lib/staff/repository";
import DateFields from "../DateFields";
import QuickDates, { periodLabel } from "../QuickDates";
import StatCard from "../StatCard";
import FetchFeesButton from "./FetchFeesButton";
import { orderProfit } from "@/lib/checkout/order-profit";
import { getSimCardCostEur } from "@/lib/physical-sim";
import { getAdminT, type AdminTranslator } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";

const KIND_FILTERS: (OrderKind | "all")[] = ["all", "live", "test", "demo"];

function formatDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(adminDateLocale(locale), { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" });
}

function formatShortDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(adminDateLocale(locale), { day: "2-digit", month: "short", timeZone: "Europe/Brussels" });
}

function ProfitCell({ order, t }: { order: Parameters<typeof orderProfit>[0]; t: AdminTranslator }) {
  const p = orderProfit(order, getSimCardCostEur());
  if (p.profit === null) return <span className="text-muted">—</span>;
  return (
    <div className="space-y-0.5">
      <p className="text-muted">
        {t("orders.cost")}{" "}
        {p.cost !== null ? (
          <span className="text-ink">{formatPrice(p.cost)}</span>
        ) : p.costUnknown ? (
          <span className="text-red-700">{t("orders.costUnknown")}</span>
        ) : (
          t("orders.costNone")
        )}
      </p>
      {p.parts && (p.cost !== null || p.costUnknown) && (
        <p className="text-xs text-muted">
          {t("orders.simCostParts", {
            plan: p.parts.plan !== null ? formatPrice(p.parts.plan) : t("orders.partUnknown"),
            card: p.parts.card !== null ? formatPrice(p.parts.card) : t("orders.partUnknown"),
            postage: p.parts.postage !== null ? formatPrice(p.parts.postage) : t("orders.partUnknown"),
          })}
        </p>
      )}
      <p className="font-semibold text-ink">{t("orders.profit", { amount: formatPrice(p.profit) })}</p>
      {p.profitAfterStripeFee !== null && (
        <p className="text-muted">
          {t("orders.afterFee", { fee: formatPrice(order.stripeFeeEur ?? 0), amount: formatPrice(p.profitAfterStripeFee) })}
        </p>
      )}
    </div>
  );
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const kindParam = typeof params.kind === "string" ? params.kind : "all";
  const kind = KIND_FILTERS.includes(kindParam as OrderKind | "all") ? (kindParam as OrderKind | "all") : "all";
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const dates = readDateFilter(params);
  const range = resolveDateRange(dates);
  const shown = one(params.shown) === "archived" ? "only" : "hide";
  // Only real money is counted, so test and demo orders have no totals.
  const [orders, stats, t] = await Promise.all([
    searchOrdersForAdmin(q, kind, { ...range, archived: shown }),
    kind === "all" || kind === "live" ? getOrderStats({ query: q, ...range, archived: shown === "only" ? "only" : "all" }) : null,
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t("orders.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("orders.intro")}</p>
        <p className="mt-1 text-xs text-muted">{t("orders.costIntro")}</p>
        <div className="mt-2">
          <FetchFeesButton />
        </div>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("orders.searchPlaceholder")}
          className="w-full max-w-md rounded-lg border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-orange"
        />
        <select name="kind" defaultValue={kind} className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-orange">
          {KIND_FILTERS.map((f) => (
            <option key={f} value={f}>
              {t(`orders.filters.${f}`)}
            </option>
          ))}
        </select>
        <DateFields key={JSON.stringify(dates)} initial={dates} />
        <select name="shown" defaultValue={shown === "only" ? "archived" : "active"} className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-orange">
          <option value="active">{t("orders.shownActive")}</option>
          <option value="archived">{t("orders.shownArchived")}</option>
        </select>
        <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
          {t("orders.search")}
        </button>
      </form>
      <QuickDates path="/admin/orders" filter={dates} keep={{ q, kind: kind === "all" ? "" : kind, shown: shown === "only" ? "archived" : "" }} t={t} />

      {stats && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-ink">{t("dates.salesTitle", { period: periodLabel(range, t) })}</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label={t("dates.revenue")}
              value={formatPrice(stats.totalRevenue)}
              note={stats.refundedOrders > 0 ? t("dates.revenueNoteRefunds", { amount: formatPrice(stats.refundedAmount) }) : t("dates.revenueNote")}
            />
            <StatCard label={t("dashboard.totalCost")} value={formatPrice(stats.totalCost)} note={stats.ordersWithoutCost > 0 ? t("dates.costMissing", { count: stats.ordersWithoutCost }) : undefined} />
            <StatCard
              label={t("dashboard.totalProfit")}
              value={formatPrice(stats.totalProfit)}
              note={
                <>
                  {t("dashboard.afterStripeFees")} <span className="font-semibold text-ink">{formatPrice(stats.totalProfit - stats.stripeFees)}</span>
                  {stats.ordersWithoutStripeFee > 0 && <> {t("dashboard.feesNotFetched", { count: stats.ordersWithoutStripeFee })}</>}
                </>
              }
            />
            <StatCard
              label={t("dates.paidOrders")}
              value={String(stats.paidOrders)}
              note={stats.paidOrders > 0 ? t("dates.average", { amount: formatPrice(stats.totalRevenue / stats.paidOrders) }) : undefined}
            />
          </div>
          <p className="text-xs text-muted">{t(shown === "only" ? "dates.ordersNoteArchived" : "dates.ordersNote")}</p>
        </section>
      )}

      <p className="text-xs text-muted">
        {orders.length === 0
          ? t("orders.noMatch")
          : orders.length === ADMIN_ORDER_SEARCH_LIMIT
            ? t("orders.limit", { limit: ADMIN_ORDER_SEARCH_LIMIT })
            : t("orders.count", { count: orders.length })}
      </p>

      {/* Six columns that wrap, so the whole table fits the screen with no sideways scrolling. */}
      {orders.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                {(["order", "customer", "plan", "amount", "status", "sim"] as const).map((c) => (
                  <th key={c} className="px-3 py-3 font-semibold">
                    {t(`orders.columns.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => {
                const orderKindValue = orderKind(order.stripeCheckoutSessionId);
                return (
                  <tr key={order.id} className="align-top">
                    <td className="px-3 py-3">
                      <p className="flex flex-wrap items-center gap-1.5 font-medium whitespace-nowrap text-ink">
                        ORD-{order.id} <KindBadge kind={orderKindValue} />
                      </p>
                      <p className="text-xs text-muted">{formatDateTime(order.createdAt, t.locale)}</p>
                    </td>
                    <td className="px-3 py-3 [overflow-wrap:anywhere]">
                      <p className="text-ink">{order.customerName}</p>
                      <p className="text-xs text-muted">{order.customerEmail}</p>
                      {order.customerPhone && <p className="text-xs text-muted" dir="ltr">{order.customerPhone}</p>}
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-ink">{order.planName}</p>
                      <p className="text-xs text-muted">
                        {order.productType === "physical_sim"
                          ? t("orders.shipsTo", { country: order.shippingCountry ?? "—" })
                          : order.productType === "topup"
                            ? t("orders.addedToSim", { country: order.countryName, last4: order.iccid?.slice(-4) ?? "????" })
                            : order.countryName}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs">
                      <p className="text-sm font-medium whitespace-nowrap text-ink">{formatPrice(order.amountEur)}</p>
                      {order.promoCode && (
                        <bdi dir="ltr" className="mb-1 block font-mono text-muted">
                          {order.promoCode}
                        </bdi>
                      )}
                      <ProfitCell order={order} t={t} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        <PaymentBadge status={order.status} />
                        <OrderDeliveryBadge
                          kind={orderKindValue}
                          productType={order.productType}
                          paymentStatus={order.status}
                          deliveryStatus={order.provisioningStatus}
                          shippingStatus={order.shippingStatus}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs">
                      {order.iccid && <p className="font-mono break-all text-ink">{order.iccid}</p>}
                      {order.msisdn && <p className="font-mono text-muted">+{order.msisdn}</p>}
                      {order.accessToken && order.status === "completed" && (
                        <div className="mt-1 flex flex-col items-start gap-1">
                          <a href={`/en/order/${order.accessToken}`} target="_blank" rel="noreferrer" className="font-semibold text-orange hover:underline">
                            {t("orders.open")}
                          </a>
                          {order.provisioningStatus === "provisioned" && order.productType !== "physical_sim" && (
                            <>
                              <span className="text-muted">
                                {order.confirmationEmailSentAt ? t("orders.emailed", { date: formatShortDate(order.confirmationEmailSentAt, t.locale) }) : t("orders.notEmailed")}
                              </span>
                              <ResendEmailButton orderId={order.id} email={order.customerEmail} />
                            </>
                          )}
                        </div>
                      )}
                      <div className="mt-1.5 [&>div]:items-start">
                        <OrderRowActions orderId={order.id} archived={Boolean(order.archivedAt)} canDelete={canDeleteOrder(order)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

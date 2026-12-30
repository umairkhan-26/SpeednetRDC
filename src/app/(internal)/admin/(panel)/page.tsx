import {
  countActiveStaffNow,
  getOrderStats,
  getSalesOverTime,
  getTopCountries,
  listRecentOrders,
} from "@/lib/staff/repository";
import { getShopActivity } from "@/lib/staff/activity";
import { listOrdersNeedingProvisioning } from "@/lib/checkout/orders-repository";
import { countAvailableEsims } from "@/lib/transatel/inventory";
import { formatPrice } from "@/lib/format";
import { getPlanById } from "@/data/plans";
import Flag from "@/components/ui/Flag";
import { readDateFilter, resolveDateRange } from "@/lib/staff/date-range";
import DateFields from "./DateFields";
import QuickDates, { hasDates, periodLabel } from "./QuickDates";
import StatCard from "./StatCard";
import { OrdersChart, RevenueChart, TopCountriesDonut } from "./DashboardCharts";
import RetryProvisioningButton from "./RetryProvisioningButton";
import DismissOrderButton from "./DismissOrderButton";
import OrderRowActions from "./OrderRowActions";
import { KindBadge, OrderDeliveryBadge, PaymentBadge } from "./Badges";
import Link from "next/link";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";

/** Below this many unused eSIMs the dashboard turns the stock card orange. */
const LOW_ESIM_STOCK = 50;

const PROVISIONING_STATUSES = new Set(["failed", "pending", "activating"]);

function formatDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(adminDateLocale(locale), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Brussels",
  });
}

const TICKET_STYLES: Record<string, string> = {
  open: "bg-orange/10 text-orange",
  answered: "bg-ink/5 text-ink",
  resolved: "bg-green-100 text-green-700",
};

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getAdminT();
  const filter = readDateFilter(await searchParams);
  const range = resolveDateRange(filter);
  const filtered = hasDates(filter);
  const period = periodLabel(range, t);
  const dateQuery = new URLSearchParams(Object.entries(filter).filter(([, value]) => value)).toString();
  const d = (key: string, values?: Record<string, string | number>) => t(`dashboard.${key}`, values);
  const [orderStats, activeStaff, sales, topCountries, recentOrders, needsProvisioning, activity] =
    await Promise.all([
      getOrderStats(range),
      countActiveStaffNow(),
      getSalesOverTime(range),
      getTopCountries(6, range),
      listRecentOrders(8, range),
      listOrdersNeedingProvisioning(),
      getShopActivity(),
    ]);
  // A stock-count failure must never break the dashboard.
  const esimStock = await countAvailableEsims().catch(() => null);

  const { carts, recentCarts, checkouts, unpaid, subscribers, rewards, support } = activity;
  const regions = new Intl.DisplayNames([adminDateLocale(t.locale)], { type: "region" });
  // The business is in Belgium; the server's own clock may be on another time.
  const cartTime = (iso: string) =>
    new Date(iso).toLocaleString(adminDateLocale(t.locale), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" });
  const chartData = sales.points.map(({ key, ...point }) => ({
    ...point,
    label: sales.byHour
      ? new Date(key).toLocaleTimeString(adminDateLocale(t.locale), { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" })
      : new Date(`${key}T12:00:00Z`).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short", timeZone: "UTC" }),
  }));
  const planName = (id: string) => {
    const plan = getPlanById(id);
    return plan ? `${plan.name} · ${plan.dataAmountGb === "unlimited" ? "∞" : `${plan.dataAmountGb} GB`} · ${plan.validityDays} d` : id;
  };
  const figure = (n: number | undefined) => (n === undefined ? "—" : String(n));
  const shop = [
    { href: "/admin/offers?days=30", label: d("cartAdds"), value: figure(carts?.month), note: carts && d("cartNote", { today: carts.day }) },
    { href: "#unpaid", label: d("checkouts"), value: figure(checkouts?.started), note: checkouts && d("checkoutsNote", { paid: checkouts.paid, unpaid: checkouts.started - checkouts.paid }) },
    { href: "/admin/offers", label: d("subscribers"), value: figure(subscribers?.total), note: d("subscribersNote") },
    { href: "/admin/rewards", label: d("coins"), value: figure(rewards?.coins), note: rewards && d("coinsNote", { holders: rewards.holders }) },
    { href: "/admin/rewards", label: d("invites"), value: figure(rewards?.invites), note: d("invitesNote") },
    { href: "/admin/support", label: d("support"), value: figure(support?.open), note: support && d("supportNote", { unread: support.unread }), warn: Boolean(support?.unread) },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">{d("title")}</h1>
        <p className="mt-1 text-sm text-muted">{d("intro")}</p>
        <p className="mt-1 text-xs text-muted">{d("liveOnly")}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-white p-5">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <DateFields key={dateQuery} initial={filter} />
          <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
            {t("dates.show")}
          </button>
        </form>
        <QuickDates path="/admin" filter={filter} t={t} />
        <p className="text-sm text-ink">
          {t("dates.showing")} <span className="font-semibold">{period}</span>
        </p>
        <p className="text-xs text-muted">{t("dates.dashboardNote")}</p>
      </div>

      {needsProvisioning.length > 0 && (
        <div className="rounded-2xl border border-red-200 bg-white">
          <div className="border-b border-line px-5 py-4">
            <p className="text-sm font-semibold text-ink">{d("attentionTitle", { count: needsProvisioning.length })}</p>
            <p className="mt-0.5 text-xs text-muted">{d("attentionIntro")}</p>
          </div>
          <div className="divide-y divide-line">
            {needsProvisioning.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    ORD-{order.id} &middot; {order.customerName}{" "}
                    <span className="font-normal text-muted">({order.customerEmail})</span>
                  </p>
                  <p className="text-xs text-muted">
                    {order.planName} &middot; {formatDateTime(order.createdAt, t.locale)}
                    {order.iccid ? ` · ${d("sim", { iccid: order.iccid })}` : ""}
                    {order.accessToken && (
                      <>
                        {" · "}
                        <a href={`/en/order/${order.accessToken}`} target="_blank" rel="noreferrer" className="text-orange hover:underline">
                          {d("customerPage")}
                        </a>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    {PROVISIONING_STATUSES.has(order.provisioningStatus) ? d(`provisioning.${order.provisioningStatus}`) : order.provisioningStatus}
                  </span>
                  <RetryProvisioningButton orderId={order.id} />
                  <DismissOrderButton orderId={order.id} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={d("totalRevenue")}
          value={formatPrice(orderStats.totalRevenue)}
          note={orderStats.simCardRevenue > 0 ? d("revenueNoteSim", { amount: formatPrice(orderStats.simCardRevenue), profit: formatPrice(orderStats.simCardProfit) }) : d("revenueNote")}
        />
        <StatCard
          label={d("totalCost")}
          value={formatPrice(orderStats.totalCost)}
          note={orderStats.ordersWithoutCost > 0 ? d("costNoteMissing", { count: orderStats.ordersWithoutCost }) : d("costNote")}
        />
        <StatCard
          label={d("totalProfit")}
          value={formatPrice(orderStats.totalProfit)}
          note={
            <>
              {d("profitNote")}
              <br />
              {d("afterStripeFees")} <span className="font-semibold text-ink">{formatPrice(orderStats.totalProfit - orderStats.stripeFees)}</span>
              {orderStats.ordersWithoutStripeFee > 0 && <> {d("feesNotFetched", { count: orderStats.ordersWithoutStripeFee })}</>}
            </>
          }
        />
        <StatCard
          label={d("profitMargin")}
          value={orderStats.profitMargin === null ? "—" : `${orderStats.profitMargin.toFixed(1)}%`}
          note={d("marginNote")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={d("esimStock")}
          value={esimStock === null ? "—" : String(esimStock)}
          warn={esimStock !== null && esimStock < LOW_ESIM_STOCK}
          note={esimStock === null ? d("esimStockUnknown") : esimStock < LOW_ESIM_STOCK ? d("esimStockLow", { limit: LOW_ESIM_STOCK }) : d("esimStockNote")}
        />
        <StatCard label={d("totalOrders")} value={String(orderStats.totalOrders)} note={t("dates.paidOf", { paid: orderStats.paidOrders, refunded: orderStats.refundedOrders })} />
        <StatCard label={d("activeStaff")} value={String(activeStaff)} />
        <StatCard label={d("conversionRate")} value={`${orderStats.conversionRate.toFixed(1)}%`} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-ink">{d("activityTitle")}</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {shop.map((card) => (
            <Link key={card.label} href={card.href} className="rounded-2xl *:h-full hover:opacity-80">
              <StatCard label={card.label} value={card.value} note={card.note} warn={card.warn} />
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-sm font-semibold text-ink">{filtered ? t("dates.revenueChart", { period }) : d("revenueChart")}</p>
          <RevenueChart data={chartData} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-sm font-semibold text-ink">{filtered ? t("dates.ordersChart", { period }) : d("ordersChart")}</p>
          <OrdersChart data={chartData} />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-sm font-semibold text-ink">{d("topCountries")}</p>
        <div className="mt-2">
          <TopCountriesDonut data={topCountries} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <p className="text-sm font-semibold text-ink">{d("recentCarts")}</p>
            <p className="mt-0.5 text-xs text-muted">{d("recentCartsNote")}</p>
          </div>
          <div className="divide-y divide-line">
            {!recentCarts?.length ? (
              <p className="px-5 py-4 text-sm text-muted">{recentCarts ? d("noCarts") : "—"}</p>
            ) : (
              recentCarts.slice(0, 8).map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{planName(c.planId)}</p>
                    <p className="text-xs text-muted">{c.country ? (regions.of(c.country) ?? c.country) : d("unknownCountry")}</p>
                  </div>
                  <p className="text-xs text-muted">{cartTime(c.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div id="unpaid" className="scroll-mt-24 rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <p className="text-sm font-semibold text-ink">{d("unpaidTitle")}</p>
            <p className="mt-0.5 text-xs text-muted">{d("unpaidIntro")}</p>
          </div>
          <div className="divide-y divide-line">
            {!unpaid?.length ? (
              <p className="px-5 py-4 text-sm text-muted">{unpaid ? d("noUnpaid") : "—"}</p>
            ) : (
              unpaid.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      {c.name} <span className="font-normal text-muted">({c.email})</span>
                    </p>
                    <p className="text-xs text-muted">
                      ORD-{c.id} &middot; {c.plan}
                      {c.items > 1 ? ` +${c.items - 1}` : ""} &middot; {formatDateTime(c.createdAt, t.locale)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <p className="font-semibold text-ink">{formatPrice(c.amountEur)}</p>
                    <OrderRowActions orderId={c.id} canDelete={c.items === 1} wholePayment />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <p className="text-sm font-semibold text-ink">{d("recentOrders")}</p>
            <Link href={dateQuery ? `/admin/orders?${dateQuery}` : "/admin/orders"} className="text-xs font-semibold text-orange hover:underline">
              {d("allOrders")}
            </Link>
          </div>
          <div className="divide-y divide-line">
            {recentOrders.length === 0 && <p className="px-5 py-4 text-sm text-muted">{d("noOrders")}</p>}
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <Flag iso={order.countryCode} className="h-4 w-6 shrink-0" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-medium text-ink">
                      {order.customerName} <KindBadge kind={order.kind} />
                    </p>
                    <p className="text-xs text-muted">
                      ORD-{order.id} &middot; {order.planName} &middot; {formatDateTime(order.createdAt, t.locale)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="font-semibold text-ink">{formatPrice(order.amountEur)}</p>
                  <div className="flex gap-1">
                    <PaymentBadge status={order.status} />
                    <OrderDeliveryBadge
                      kind={order.kind}
                      productType={order.productType}
                      paymentStatus={order.status}
                      deliveryStatus={order.deliveryStatus}
                      shippingStatus={order.shippingStatus}
                    />
                  </div>
                  <OrderRowActions orderId={order.id} canDelete={!((order.status === "completed" || order.status === "refunded") && order.kind === "live")} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white">
          <p className="border-b border-line px-5 py-4 text-sm font-semibold text-ink">{d("recentSupport")}</p>
          <div className="divide-y divide-line">
            {!support?.recent.length ? (
              <p className="px-5 py-4 text-sm text-muted">{support ? d("noSupport") : "—"}</p>
            ) : (
              support.recent.map((ticket) => (
                <Link key={ticket.id} href={`/admin/support/${ticket.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-ink/5">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{ticket.customerName}</p>
                    <p className="truncate text-xs text-muted" dir="auto">
                      {ticket.lastMessage}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TICKET_STYLES[ticket.status]}`}>{d(`supportStatus.${ticket.status}`)}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

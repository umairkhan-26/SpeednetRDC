"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatTag } from "@/i18n/routing";
import { CheckCircle2, Clock, RotateCcw } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { customerLogoutAction } from "@/lib/customer/actions";
import type { CustomerSimStatus } from "@/lib/sims/customer-sims";
import MySims from "./MySims";
import SupportPanel, { type CustomerTicket } from "./SupportPanel";

export interface CustomerOrderSummary {
  id: number;
  planName: string;
  countryName: string;
  createdAt: string;
  state: "ready" | "preparing" | "refunded";
  /** What was bought: a new eSIM (QR code on its page), a SIM card, or data for an existing SIM. */
  productType: "esim" | "physical_sim" | "topup";
  /** The private order page (QR code), when there is one. */
  orderPath: string | null;
}

const STATE_STYLE = {
  ready: { icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700", key: "statusReady" },
  preparing: { icon: Clock, className: "bg-orange/10 text-orange", key: "statusPreparing" },
  refunded: { icon: RotateCcw, className: "bg-ink/5 text-muted", key: "statusRefunded" },
} as const;

export default function AccountView({ email, orders, sims = [], tickets = [], rewards }: { email: string; orders: CustomerOrderSummary[]; sims?: CustomerSimStatus[]; tickets?: CustomerTicket[]; rewards?: ReactNode }) {
  const locale = useLocale();
  const t = useTranslations("account");
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString(formatTag(locale), { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="container-page max-w-3xl py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-ink sm:text-5xl">{t("title")}</h1>
          <p className="mt-2 text-muted">{t("subtitle", { email })}</p>
        </div>
        <form action={customerLogoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className="rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-ink/5">
            {t("signOut")}
          </button>
        </form>
      </div>

      {rewards}

      <MySims sims={sims} />

      <SupportPanel orders={orders.filter((o) => o.state !== "refunded").map((o) => ({ id: o.id, planName: o.planName }))} tickets={tickets} />

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-white py-16 text-center">
          <p className="font-semibold text-ink">{t("emptyTitle")}</p>
          <p className="mt-1 text-sm text-muted">{t("emptyBody")}</p>
          <p className="mx-auto mt-1 max-w-md px-4 text-sm text-muted">{t("emptyOtherEmail")}</p>
          <Link href="/esim-store" className="mt-4 inline-block text-sm font-semibold text-orange hover:underline">
            {t("emptyCta")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => {
            const style = STATE_STYLE[order.state];
            return (
              <li key={order.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">{order.planName}</p>
                  <p className="text-sm text-muted">{order.countryName}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t("orderNumber", { id: order.id })} &middot; {t("bought", { date: formatDate(order.createdAt) })}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>
                    <style.icon className="size-3.5" />
                    {t(style.key)}
                  </span>
                  {order.state === "ready" && order.orderPath && (
                    // A full page load, not <Link>: the order page's address is private (see src/lib/tracking/private-pages.ts).
                    <a href={`/${locale}${order.orderPath}`} className="text-sm font-semibold text-orange hover:underline">
                      {order.productType === "esim" ? t("viewEsim") : t("viewOrder")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
                    </a>
                  )}
                  {order.state === "preparing" && <p className="text-xs text-muted">{t("preparingNote")}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-10 text-sm text-muted">
        {t("help")}{" "}
        <Link href="/help" className="font-semibold text-orange hover:underline">
          {t("contactSupport")}
        </Link>
      </p>
    </div>
  );
}

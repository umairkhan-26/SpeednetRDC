"use client";

import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import type { Plan } from "@/lib/types";
import { useNames } from "@/i18n/use-names";
import { calculateOrderTotals } from "@/lib/pricing";
import { getCountryBySlug } from "@/data/countries";
import { useCheckoutStore } from "@/lib/store/checkout-store";
import PlanCoverage from "@/components/plans/PlanCoverage";

export default function OrderSummarySidebar({ plan, percentOff = 0, coins = 0, className = "" }: { plan: Plan; percentOff?: number; coins?: number; className?: string }) {
  const t = useTranslations("checkout.summary");
  const tPromo = useTranslations("checkout.promo");
  const tRewards = useTranslations("rewards.checkout");
  const names = useNames();
  const country = plan.countrySlug ? getCountryBySlug(plan.countrySlug) : undefined;
  const destination = country ? names.country(country) : names.planArea(plan);
  const totals = calculateOrderTotals(plan.price, percentOff);
  const { mode, topUpIccid } = useCheckoutStore();

  return (
    <aside className={`h-max rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("title")}</p>

      <dl className="mt-4 space-y-3 text-sm">
        <Row label={t("destination")} value={destination} />
        <Row label={t("plan")} value={names.planName(plan)} />
        <Row label={t("validity")} value={names.validity(plan.validityDays)} />
        <Row label={t("data")} value={names.data(plan.dataAmountGb)} />
        {mode === "topup" && <Row label={t("addedTo")} value={topUpIccid ? t("simEnding", { last4: topUpIccid.slice(-4) }) : t("chooseSim")} />}
      </dl>

      <div className="mt-4 border-t border-line pt-4">
        <PlanCoverage plan={plan} />
      </div>

      <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
        <Row label={t("price")} value={names.price(totals.subtotal)} />
        <Row label={t("taxes")} value={names.price(totals.taxesAndFees)} />
        {totals.discount > 0 && (
          <div className="flex items-center justify-between gap-4 font-medium text-emerald-700">
            <dt>{tPromo("discount", { percent: percentOff })}</dt>
            <dd>
              <bdi dir="ltr">−{names.price(totals.discount)}</bdi>
            </dd>
          </div>
        )}
        {coins > 0 && (
          <div className="flex items-center justify-between gap-4 font-medium text-emerald-700">
            <dt>{tRewards("coinsLine")}</dt>
            <dd>
              <bdi dir="ltr">−{names.price(coins / 100)}</bdi>
            </dd>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <span className="font-semibold text-ink">{t("total")}</span>
        <span className="text-xl font-bold text-orange">{names.price((Math.round(totals.total * 100) - coins) / 100)}</span>
      </div>
      {totals.discount === 0 && coins === 0 && (
        <p className="mt-2 text-xs text-muted">
          {t("plainTotal", { total: names.price(totals.total), price: names.price(totals.subtotal), fees: names.price(totals.taxesAndFees) })}
        </p>
      )}

      <p className="mt-4 flex items-start gap-1.5 text-xs text-muted">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
        {mode === "topup" ? t("footerTopUp") : t("footer")}
      </p>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-end font-medium text-ink">{value}</dd>
    </div>
  );
}

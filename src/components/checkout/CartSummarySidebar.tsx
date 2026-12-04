"use client";

import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { useNames } from "@/i18n/use-names";
import { calculateCartTotals } from "@/lib/pricing";
import type { CartItem } from "@/lib/store/cart-store";

/** The order summary of a cart checkout. */
export default function CartSummarySidebar({ items, percentOff = 0, coins = 0, className = "" }: { items: CartItem[]; percentOff?: number; coins?: number; className?: string }) {
  const t = useTranslations("checkout.summary");
  const tPromo = useTranslations("checkout.promo");
  const tRewards = useTranslations("rewards.checkout");
  const names = useNames();
  const totals = calculateCartTotals(items, percentOff);

  return (
    <aside className={`h-max rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("title")}</p>

      <ul className="mt-4 space-y-3 text-sm">
        {items.map(({ plan, quantity }) => (
          <li key={plan.id} className="flex items-start justify-between gap-4">
            <span className="text-muted">
              <bdi>{quantity} ×</bdi> {names.planName(plan)}
            </span>
            <span className="shrink-0 font-medium text-ink">{names.price(plan.price * quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
        <p className="flex justify-between gap-4">
          <span className="text-muted">{t("price")}</span>
          <span className="font-medium text-ink">{names.price(totals.subtotal)}</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-muted">{t("taxes")}</span>
          <span className="font-medium text-ink">{names.price(totals.taxesAndFees)}</span>
        </p>
        {totals.discount > 0 && (
          <p className="flex justify-between gap-4 font-medium text-emerald-700">
            <span>{tPromo("discount", { percent: percentOff })}</span>
            <bdi dir="ltr">−{names.price(totals.discount)}</bdi>
          </p>
        )}
        {coins > 0 && (
          <p className="flex justify-between gap-4 font-medium text-emerald-700">
            <span>{tRewards("coinsLine")}</span>
            <bdi dir="ltr">−{names.price(coins / 100)}</bdi>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <span className="font-semibold text-ink">{t("total")}</span>
        <span className="text-xl font-bold text-orange">{names.price((Math.round(totals.total * 100) - coins) / 100)}</span>
      </div>
      {totals.discount === 0 && coins === 0 && (
        <p className="mt-2 text-xs text-muted">
          {t("cartTotal", { total: names.price(totals.total), price: names.price(totals.subtotal), fees: names.price(totals.taxesAndFees) })}
        </p>
      )}

      <p className="mt-4 flex items-start gap-1.5 text-xs text-muted">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
        {t("footer")}
      </p>
    </aside>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { Minus, Plus, ShieldCheck, ShoppingCart, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import PlanBadge from "@/components/cart/PlanBadge";
import CoverageDetails from "@/components/cart/CoverageDetails";
import { useNames } from "@/i18n/use-names";
import { countEsims, MAX_CART_ESIMS } from "@/lib/cart";
import { calculateCartTotals } from "@/lib/pricing";
import OffersSignup from "@/components/offers/OffersSignup";
import { useCartReady, useCartStore } from "@/lib/store/cart-store";
import { useFreshCart } from "@/lib/store/use-fresh-cart";

const STEP = "flex size-9 items-center justify-center rounded-full border border-line text-ink hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-35";

export default function CartClient() {
  const t = useTranslations("cart");
  const summary = useTranslations("checkout.summary");
  const names = useNames();
  const router = useRouter();
  const ready = useCartReady();
  const { items, setQuantity, remove } = useCartStore();
  useFreshCart();

  if (!ready) return <div className="container-page py-24" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <ShoppingCart className="size-10 text-orange" aria-hidden />
        <h1 className="text-3xl font-light tracking-tight text-ink">{t("emptyTitle")}</h1>
        <p className="max-w-sm text-muted">{t("emptyText")}</p>
        <LinkButton href="/esim-store">{t("browse")}</LinkButton>
      </div>
    );
  }

  const count = countEsims(items);
  const totals = calculateCartTotals(items);
  const full = count >= MAX_CART_ESIMS;

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("count", { count })}</p>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-8">
        <div>
          <ul className="space-y-4">
            {items.map(({ plan, quantity }) => {
              const name = names.planName(plan);
              return (
                <li key={plan.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <PlanBadge plan={plan} />
                    <p className="text-end">
                      <span className="block text-lg font-bold text-orange">{names.price(plan.price * quantity)}</span>
                      {quantity > 1 && <span className="block text-xs text-muted">{t("each", { price: names.price(plan.price) })}</span>}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <div className="flex items-center gap-3" role="group" aria-label={`${t("quantity")}: ${name}`}>
                      <button type="button" className={STEP} onClick={() => setQuantity(plan.id, quantity - 1)} disabled={quantity <= 1} aria-label={`${t("decrease")}: ${name}`}>
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span className="min-w-6 text-center font-semibold text-ink" aria-live="polite">
                        {quantity}
                      </span>
                      <button type="button" className={STEP} onClick={() => setQuantity(plan.id, quantity + 1)} disabled={full} aria-label={`${t("increase")}: ${name}`}>
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </div>
                    <button type="button" onClick={() => remove(plan.id)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-red-600" aria-label={`${t("remove")}: ${name}`}>
                      <Trash2 className="size-4" aria-hidden />
                      {t("remove")}
                    </button>
                  </div>
                  <div className="mt-3">
                    <CoverageDetails plan={plan} />
                  </div>
                </li>
              );
            })}
          </ul>
          {full && <p className="mt-3 text-sm text-muted">{t("full", { max: MAX_CART_ESIMS })}</p>}
          <OffersSignup planIds={items.map((i) => i.plan.id)} className="mt-4" />
          <p className="mt-4 text-sm text-muted">{t("ownCode")}</p>
          <Link href="/esim-store" className="mt-3 inline-block text-sm font-semibold text-orange hover:underline">
            {t("addMore")}
          </Link>
        </div>

        <aside className="h-max rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{summary("title")}</p>
          <div className="mt-4 space-y-2 text-sm">
            <p className="flex justify-between gap-4">
              <span className="text-muted">{summary("price")}</span>
              <span className="font-medium text-ink">{names.price(totals.subtotal)}</span>
            </p>
            <p className="flex justify-between gap-4">
              <span className="text-muted">{summary("taxes")}</span>
              <span className="font-medium text-ink">{names.price(totals.taxesAndFees)}</span>
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="font-semibold text-ink">{summary("total")}</span>
            <span className="text-xl font-bold text-orange">{names.price(totals.total)}</span>
          </div>
          <Button type="button" size="lg" className="mt-5 w-full" onClick={() => router.push("/checkout?cart=1")}>
            {t("checkout")}
          </Button>
          <p className="mt-4 flex items-start gap-1.5 text-xs text-muted">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden />
            {summary("footer")}
          </p>
        </aside>
      </div>
    </div>
  );
}

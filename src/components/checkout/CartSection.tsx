"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PlanBadge from "@/components/cart/PlanBadge";
import CoverageDetails from "@/components/cart/CoverageDetails";
import { useNames } from "@/i18n/use-names";
import type { CartItem } from "@/lib/store/cart-store";
import SectionHeading from "./SectionHeading";

/** Step 1 of a cart checkout: what is being bought, each plan with where it works. */
export default function CartSection({ items }: { items: CartItem[] }) {
  const t = useTranslations("checkout.cartStep");
  const names = useNames();

  return (
    <div className="space-y-5">
      <SectionHeading number={1} title={t("title")} subtitle={t("subtitle")} />
      <ul className="space-y-3">
        {items.map(({ plan, quantity }) => (
          <li key={plan.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PlanBadge plan={plan} />
              <p className="text-end">
                <span className="block font-bold text-orange">{names.price(plan.price * quantity)}</span>
                <span className="block text-xs text-muted">
                  <bdi>{quantity} × {names.price(plan.price)}</bdi>
                </span>
              </p>
            </div>
            <div className="mt-3">
              <CoverageDetails plan={plan} />
            </div>
          </li>
        ))}
      </ul>
      <Link href="/cart" className="inline-block text-sm font-semibold text-orange hover:underline">
        {t("edit")}
      </Link>
    </div>
  );
}

"use client";

import { getCountryBySlug } from "@/data/countries";
import { useNames } from "@/i18n/use-names";
import type { Plan } from "@/lib/types";

/** The country code (or globe) and the plan's name, as the cart and checkout list it. */
import PlanIcon from "@/components/plans/PlanIcon";

export default function PlanBadge({ plan }: { plan: Plan }) {
  const names = useNames();
  const country = plan.countrySlug && !plan.zone ? getCountryBySlug(plan.countrySlug) : undefined;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PlanIcon plan={plan} />
      <div className="min-w-0">
        <p className="font-semibold text-ink">{country ? names.country(country) : names.planArea(plan)}</p>
        <p className="text-sm text-muted">
          {names.data(plan.dataAmountGb)} &middot; {names.validity(plan.validityDays)}
        </p>
      </div>
    </div>
  );
}

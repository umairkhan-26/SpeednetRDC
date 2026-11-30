"use client";

import { Globe } from "lucide-react";
import { getCountryBySlug } from "@/data/countries";
import { useNames } from "@/i18n/use-names";
import type { Plan } from "@/lib/types";

/** The country code (or globe) and the plan's name, as the cart and checkout list it. */
export default function PlanBadge({ plan }: { plan: Plan }) {
  const names = useNames();
  const country = plan.countrySlug && !plan.zone ? getCountryBySlug(plan.countrySlug) : undefined;
  return (
    <div className="flex min-w-0 items-center gap-3">
      {country ? (
        <span className="flex h-10 w-15 shrink-0 items-center justify-center rounded-md bg-cream text-xs font-bold text-ink">{country.iso}</span>
      ) : (
        <span className="flex h-10 w-15 shrink-0 items-center justify-center rounded-md bg-orange/10 text-orange">
          <Globe className="size-6" />
        </span>
      )}
      <div className="min-w-0">
        <p className="font-semibold text-ink">{country ? names.country(country) : names.planArea(plan)}</p>
        <p className="text-sm text-muted">
          {names.data(plan.dataAmountGb)} &middot; {names.validity(plan.validityDays)}
        </p>
      </div>
    </div>
  );
}

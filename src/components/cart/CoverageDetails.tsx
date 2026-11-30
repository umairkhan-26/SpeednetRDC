"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import PlanCoverage from "@/components/plans/PlanCoverage";
import { useNames } from "@/i18n/use-names";
import { coveredPlaces } from "@/lib/plan-coverage";
import type { Plan } from "@/lib/types";

/**
 * Where a cart plan works: the one-line answer is always shown (a customer
 * buying several plans must not miss it), the full list opens on tap.
 */
export default function CoverageDetails({ plan }: { plan: Plan }) {
  const t = useTranslations("coverage");
  const names = useNames();
  const [open, setOpen] = useState(false);
  const covered = coveredPlaces(plan);
  if (covered.length === 0) return null;
  const summary =
    covered.length === 1
      ? t("worksOnly", { country: names.country({ name: covered[0].name, iso: covered[0].iso ?? "" }) })
      : t("worksIn", { count: covered.length });

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex items-center gap-1.5 text-start text-sm font-medium text-orange hover:underline">
        {summary}
        <ChevronDown className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="mt-3">
          <PlanCoverage plan={plan} />
        </div>
      )}
    </div>
  );
}

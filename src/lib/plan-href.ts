import type { Plan } from "@/lib/types";

/** A plan's own page, without the language part. */
export function planHref(plan: Plan) {
  if (plan.scope === "country") return `/destinations/${plan.countrySlug}/plans/${plan.id}`;
  if (plan.scope === "global") return `/global-plans/${plan.id}`;
  return `/regional-plans/${plan.regionSlug}/${plan.id}`;
}

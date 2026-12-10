import Flag from "@/components/ui/Flag";
import FlagStack, { REGION_FLAGS } from "@/components/ui/FlagStack";
import { getCountryBySlug } from "@/data/countries";
import { coveredPlaces } from "@/lib/plan-coverage";
import type { Plan } from "@/lib/types";

/**
 * Up to three flags of places the plan really covers: the well-known ones for its
 * region first (when they are in this plan), then the rest of its coverage.
 */
export function planFlagIsos(plan: Plan): string[] {
  const covered = [...new Set(coveredPlaces(plan).map((p) => p.iso?.toUpperCase()).filter((i): i is string => !!i))];
  const preferred = (REGION_FLAGS[plan.scope === "global" ? "global" : (plan.regionSlug ?? "")] ?? []).filter((i) => covered.includes(i));
  return [...new Set([...preferred, ...covered])].slice(0, 3);
}

/** The plan's flag: one country's flag, or a small stack for multi-country plans. */
export default function PlanIcon({ plan, size = "md" }: { plan: Plan; size?: "sm" | "md" }) {
  const country = plan.scope === "country" && !plan.zone && plan.countrySlug ? getCountryBySlug(plan.countrySlug) : undefined;
  if (country) {
    return <Flag iso={country.iso.toUpperCase()} className={size === "sm" ? "h-6 w-8 shrink-0" : "h-10 w-15 shrink-0 rounded-md"} />;
  }
  const isos = planFlagIsos(plan);
  if (isos.length <= 1) {
    return <Flag iso={isos[0] ?? ""} className={size === "sm" ? "h-6 w-8 shrink-0" : "h-10 w-15 shrink-0 rounded-md"} />;
  }
  return size === "sm" ? <FlagStack isos={isos} ring="ring-white" /> : <FlagStack isos={isos} size="lg" ring="ring-white" />;
}

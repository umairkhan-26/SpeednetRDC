"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { clsx } from "clsx";
import type { Plan, RegionSlug } from "@/lib/types";
import { getGlobalPlans, getPlansForRegion } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import AddToCartButton from "@/components/cart/AddToCartButton";

const AREAS = ["europe", "asia", "africa", "global"] as const;
type Area = (typeof AREAS)[number];

function planHref(plan: Plan) {
  if (plan.scope === "global") return `/global-plans/${plan.id}`;
  return `/regional-plans/${plan.regionSlug}/${plan.id}`;
}

/** The main product of an area (the zone of its cheapest plan), its plans cheapest first. */
function areaPlans(area: Area): Plan[] {
  if (area === "global") return [...getGlobalPlans("budget")].sort((a, b) => a.price - b.price);
  const all = [...getPlansForRegion(area as RegionSlug)].sort((a, b) => a.price - b.price);
  const zone = all[0]?.zone;
  return all.filter((p) => p.zone === zone);
}

/** Real plans in a plain table: data, validity, price. No invented discounts or features. */
export default function PricingBand() {
  const t = useTranslations("homeRedesign");
  const tRegions = useTranslations("regions");
  const tStrip = useTranslations("home.regionalStrip");
  const names = useNames();
  const [area, setArea] = useState<Area>("europe");
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  const list = areaPlans(area).slice(0, 6);
  const countries = list[0]?.countriesIncluded?.length;
  const label = (a: Area) => (a === "global" ? tStrip("global") : tRegions(a));
  const seeAllHref = area === "global" ? "/global-plans" : `/regional-plans/${area}`;

  return (
    <section className="px-3 sm:px-6">
      <div className="mx-auto max-w-[84rem] rounded-[2.5rem] bg-panel py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <Eyebrow>{t("pricingEyebrow")}</Eyebrow>
            <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("pricingTitle", { hl })}</h2>
            <p className="mt-4 max-w-sm text-ink/65">{t("pricingSubtitle")}</p>

            <div role="tablist" className="mt-8 flex flex-wrap gap-2">
              {AREAS.map((a) => (
                <button
                  key={a}
                  type="button"
                  role="tab"
                  aria-selected={area === a}
                  aria-controls="pricing-panel"
                  onClick={() => setArea(a)}
                  className={clsx(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    area === a ? "bg-ink text-white" : "bg-page text-ink/70 hover:text-ink",
                  )}
                >
                  {label(a)}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div id="pricing-panel" role="tabpanel" className="rounded-[2rem] bg-page p-3 sm:p-4">
              <div className="flex items-baseline justify-between px-4 pb-3 pt-2">
                <p className="text-lg font-medium text-ink">{label(area)}</p>
                {countries ? <p className="text-sm text-ink/55">{tStrip("countriesCountPlain", { count: countries })}</p> : null}
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-x-4 pb-2 pe-2 ps-4 text-xs text-ink/50">
                <div className="grid grid-cols-[1fr_1fr_auto] gap-x-4">
                  <span>{t("pricingData")}</span>
                  <span>{t("pricingValidity")}</span>
                  <span className="text-end">{t("pricingPrice")}</span>
                </div>
                <span className="w-10" />
              </div>
              <ul className="space-y-1.5">
                {list.map((p) => (
                  <li key={p.id} className="group grid grid-cols-[1fr_auto] items-center gap-x-4 rounded-2xl bg-panel py-2 pe-2 ps-4 transition-shadow hover:shadow-[0_12px_32px_-18px_rgba(240,97,4,0.5)]">
                    <Link href={planHref(p)} className="grid grid-cols-[1fr_1fr_auto] items-center gap-x-4 py-2">
                      <span className="font-medium text-ink">{names.data(p.dataAmountGb)}</span>
                      <span className="text-ink/65">{names.validity(p.validityDays)}</span>
                      <span className="text-end font-semibold text-ink">{names.price(p.price)}</span>
                      </Link>
                    <AddToCartButton plan={p} variant="icon" />
                  </li>
                ))}
              </ul>
              <Link href={seeAllHref} className="mt-3 inline-flex items-center gap-1 px-4 py-2 text-sm font-semibold text-ink hover:text-orange">
                {t("pricingSeeAll")} <ArrowRight className="size-3.5 rtl:-scale-x-100" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

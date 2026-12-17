import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPlanById, getPlansForRegion } from "@/data/plans";
import Testimonials from "@/components/reviews/Testimonials";
import { getRegionBySlug } from "@/data/regions";
import { getTranslations } from "next-intl/server";
import { getNames } from "@/i18n/get-names";
import { pageMetadata } from "@/i18n/metadata";
import PlanDetailView from "@/components/plans/PlanDetailView";
import { isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { isTopUpEnabled } from "@/lib/topup";
import type { RegionSlug } from "@/lib/types";

import PlanIcon from "@/components/plans/PlanIcon";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string; planId: string; locale: string }>;
}): Promise<Metadata> {
  const { planId, locale } = await params;
  const plan = getPlanById(planId);
  if (!plan) return pageMetadata(locale, "planFallback");
  const names = await getNames(locale);
  const title = `${names.planName(plan)} — SpeedNetRDC`;
  // Plan pages stay out of search results (the region page is the one to find);
  // links on them are still followed. No canonical or hreflang: they would contradict noindex.
  return { title, robots: { index: false, follow: true } };
}

export default async function RegionalPlanDetailPage({
  params,
}: {
  params: Promise<{ region: string; planId: string; locale: string }>;
}) {
  const { region: regionSlug, planId, locale } = await params;
  const region = getRegionBySlug(regionSlug);
  const plan = getPlanById(planId);
  if (!region || !plan || plan.scope !== "regional" || plan.regionSlug !== (regionSlug as RegionSlug)) {
    notFound();
  }
  const t = await getTranslations({ locale, namespace: "planDetail" });
  const names = await getNames(locale);

  return (
    <>
      <PlanDetailView
        plan={plan}
        salesPaused={!isEsimCheckoutEnabled()}
        topUpEnabled={isTopUpEnabled()}
        title={t("title", { area: plan.zone ? names.planArea(plan) : names.region(region.slug, region.name) })}
        subtitle={`${names.data(plan.dataAmountGb)} · ${names.validity(plan.validityDays)}`}
        iconSlot={
          <PlanIcon plan={plan} />
        }
      />
      <Testimonials locale={locale} planIds={getPlansForRegion(plan.regionSlug as RegionSlug).map((p) => p.id)} />
    </>
  );
}

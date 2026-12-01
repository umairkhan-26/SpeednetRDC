import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Globe } from "lucide-react";
import { getPlanById, getPlansForRegion } from "@/data/plans";
import Testimonials from "@/components/reviews/Testimonials";
import { getRegionBySlug } from "@/data/regions";
import { getTranslations } from "next-intl/server";
import { getNames } from "@/i18n/get-names";
import { pageMetadata, pageUrls } from "@/i18n/metadata";
import PlanDetailView from "@/components/plans/PlanDetailView";
import { isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { isTopUpEnabled } from "@/lib/topup";
import type { RegionSlug } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string; planId: string; locale: string }>;
}): Promise<Metadata> {
  const { region, planId, locale } = await params;
  const plan = getPlanById(planId);
  if (!plan) return pageMetadata(locale, "planFallback");
  const names = await getNames(locale);
  const title = `${names.planName(plan)} — SpeedNetRDC`;
  if (plan.scope !== "regional" || plan.regionSlug !== region) return { title };
  return { title, ...(await pageUrls(locale, `/regional-plans/${region}/${plan.id}`)) };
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
          <span className="flex h-10 w-[3.75rem] shrink-0 items-center justify-center rounded-md bg-orange/10 text-orange">
            <Globe className="size-6" />
          </span>
        }
      />
      <Testimonials locale={locale} planIds={getPlansForRegion(plan.regionSlug as RegionSlug).map((p) => p.id)} />
    </>
  );
}

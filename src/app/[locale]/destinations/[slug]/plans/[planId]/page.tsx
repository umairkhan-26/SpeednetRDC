import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCountryBySlug } from "@/data/countries";
import { getPlanById, getPlansForCountry } from "@/data/plans";
import Testimonials from "@/components/reviews/Testimonials";
import { getTranslations } from "next-intl/server";
import { getNames } from "@/i18n/get-names";
import { pageMetadata } from "@/i18n/metadata";
import PlanDetailView from "@/components/plans/PlanDetailView";
import { isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { isTopUpEnabled } from "@/lib/topup";

import PlanIcon from "@/components/plans/PlanIcon";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; planId: string; locale: string }>;
}): Promise<Metadata> {
  const { planId, locale } = await params;
  const plan = getPlanById(planId);
  if (!plan) return pageMetadata(locale, "planFallback");
  const names = await getNames(locale);
  const title = `${names.planName(plan)} — SpeedNetRDC`;
  // Plan pages stay out of search results (the country page is the one to find);
  // links on them are still followed. No canonical or hreflang: they would contradict noindex.
  return { title, robots: { index: false, follow: true } };
}

export default async function CountryPlanDetailPage({
  params,
}: {
  params: Promise<{ slug: string; planId: string; locale: string }>;
}) {
  const { slug, planId, locale } = await params;
  const country = getCountryBySlug(slug);
  const plan = getPlanById(planId);
  if (!country || !plan || plan.countrySlug !== slug) notFound();
  const t = await getTranslations({ locale, namespace: "planDetail" });
  const names = await getNames(locale);

  return (
    <>
      <PlanDetailView
        plan={plan}
        salesPaused={!isEsimCheckoutEnabled()}
        topUpEnabled={isTopUpEnabled()}
        title={t("title", { area: plan.zone ? names.planArea(plan) : names.country(country) })}
        subtitle={`${names.data(plan.dataAmountGb)} · ${names.validity(plan.validityDays)}`}
        iconSlot={
          <PlanIcon plan={plan} />
        }
      />
      <Testimonials locale={locale} planIds={getPlansForCountry(slug).map((p) => p.id)} />
    </>
  );
}

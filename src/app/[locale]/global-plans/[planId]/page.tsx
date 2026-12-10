import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getGlobalPlans, getPlanById } from "@/data/plans";
import Testimonials from "@/components/reviews/Testimonials";
import { getTranslations } from "next-intl/server";
import { getNames } from "@/i18n/get-names";
import { pageMetadata, pageUrls } from "@/i18n/metadata";
import PlanDetailView from "@/components/plans/PlanDetailView";
import { isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { isTopUpEnabled } from "@/lib/topup";

import PlanIcon from "@/components/plans/PlanIcon";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ planId: string; locale: string }>;
}): Promise<Metadata> {
  const { planId, locale } = await params;
  const plan = getPlanById(planId);
  if (!plan) return pageMetadata(locale, "planFallback");
  const names = await getNames(locale);
  const title = `${names.planName(plan)} — SpeedNetRDC`;
  if (plan.scope !== "global") return { title };
  return { title, ...(await pageUrls(locale, `/global-plans/${plan.id}`)) };
}

export default async function GlobalPlanDetailPage({
  params,
}: {
  params: Promise<{ planId: string; locale: string }>;
}) {
  const { planId, locale } = await params;
  const plan = getPlanById(planId);
  if (!plan || plan.scope !== "global") notFound();
  const t = await getTranslations({ locale, namespace: "planDetail" });
  const names = await getNames(locale);

  return (
    <>
      <PlanDetailView
        plan={plan}
        salesPaused={!isEsimCheckoutEnabled()}
        topUpEnabled={isTopUpEnabled()}
        title={t("title", { area: names.planArea(plan) })}
        subtitle={`${names.data(plan.dataAmountGb)} · ${names.validity(plan.validityDays)}`}
        iconSlot={
          <PlanIcon plan={plan} />
        }
      />
      <Testimonials locale={locale} planIds={getGlobalPlans().map((p) => p.id)} />
    </>
  );
}

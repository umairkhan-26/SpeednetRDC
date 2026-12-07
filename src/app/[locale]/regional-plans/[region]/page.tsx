import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getRegionBySlug, regions } from "@/data/regions";
import { getPlansForRegion } from "@/data/plans";
import MultiPlansHero from "@/components/plans/MultiPlansHero";
import type { RegionSlug } from "@/lib/types";
import { getNames } from "@/i18n/get-names";
import { pageMetadata, pageUrls } from "@/i18n/metadata";
import { breadcrumbs, esimProduct, JsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return regions.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string; locale: string }>;
}): Promise<Metadata> {
  const { region: slug, locale } = await params;
  const region = getRegionBySlug(slug);
  if (!region) return pageMetadata(locale, "regionalPlans");
  const names = await getNames(locale);
  return {
    ...(await pageMetadata(locale, "regionPlans", { region: names.region(region.slug, region.name) })),
    ...(await pageUrls(locale, `/regional-plans/${region.slug}`, { key: "regionPlans", values: { region: names.region(region.slug, region.name) } })),
  };
}

export default async function RegionPlansPage({ params }: { params: Promise<{ region: string; locale: string }> }) {
  const { region: slug, locale } = await params;
  const region = getRegionBySlug(slug);
  if (!region) notFound();

  const t = await getTranslations({ locale, namespace: "regionPage" });
  const names = await getNames(locale);
  const regionName = names.region(region.slug, region.name);
  const plans = getPlansForRegion(slug as RegionSlug);
  // Plans of a region cover different sets of countries (each card shows its
  // own); the coverage section lists every country at least one of them covers.
  const countriesIncluded = [...new Set(plans.flatMap((p) => p.countriesIncluded ?? []))].sort();
  // The stats are worked out from the plans shown, so they stay right after a
  // price grid change or after the catalogue guard hides a plan.
  const validities = plans.map((p) => p.validityDays);
  const shortest = Math.min(...validities);
  const longest = Math.max(...validities);
  const tFilters = await getTranslations({ locale, namespace: "filters" });
  const validityStat =
    shortest === longest ? tFilters("days", { count: longest }) : t("validityRange", { min: shortest, max: longest });

  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const product = esimProduct({
    name: tMeta("regionPlans", { region: regionName }),
    description: tMeta("desc.regionPlans", { region: regionName }),
    url: `${SITE_URL}/${locale}/regional-plans/${region.slug}`,
    prices: plans.map((p) => p.price),
  });

  return (
    <>
      <JsonLd data={breadcrumbs(locale, [{ name: tNav("regionalPlans"), path: "/regional-plans" }, { name: regionName, path: `/regional-plans/${region.slug}` }])} />
      {product && <JsonLd data={product} />}
    <MultiPlansHero
      eyebrow={t("eyebrow", { region: regionName })}
      title={
        <>
          {t("titleStart")} <span className="text-orange">{t("titleEnd", { region: regionName })}</span>
        </>
      }
      subtitle={t("subtitle", { count: region.countryCount, region: regionName })}
      stats={[
        { label: t("statCountries"), value: `${countriesIncluded.length}` },
        { label: t("statNetwork"), value: "SpeedNetRDC" },
        ...(plans.length ? [{ label: t("statValidity"), value: validityStat }] : []),
      ]}
      plans={plans}
      countriesIncluded={countriesIncluded}
      networks={["SpeedNetRDC"]}
    />
    </>
  );
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { regions } from "@/data/regions";
import FlagStack, { REGION_FLAGS } from "@/components/ui/FlagStack";
import { getNames } from "@/i18n/get-names";
import { pageMetadata, pageUrls } from "@/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { ...(await pageMetadata(locale, "regionalPlans")), ...(await pageUrls(locale, "/regional-plans", { key: "regionalPlans" })) };
}

export default async function RegionalPlansPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "regionalPlans" });
  const names = await getNames(locale);

  return (
    <div className="container-page py-14">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-light tracking-tight text-ink sm:text-5xl">{t("title")}</h1>
        <p className="mt-3 text-muted">{t("subtitle")}</p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {regions.map((region) => (
          <Link
            key={region.slug}
            href={`/regional-plans/${region.slug}`}
            className="flex items-center gap-5 rounded-[1.75rem] border border-line bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-orange/40 hover:shadow-lg"
          >
            <FlagStack isos={REGION_FLAGS[region.slug] ?? REGION_FLAGS.global} size="lg" ring="ring-white" />
            <div>
              <p className="font-semibold text-ink">{names.region(region.slug, region.name)}</p>
              <p className="text-sm text-muted">{t("countries", { count: region.countryCount })}</p>
              <p className="mt-1 text-sm font-semibold text-orange">{t("from", { price: names.price(region.fromPrice) })}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

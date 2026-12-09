"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Check } from "lucide-react";
import { clsx } from "clsx";
import { getRegionBySlug } from "@/data/regions";
import { getGlobalCountryCount, getGlobalPlans } from "@/data/plans";
import { useNames } from "@/i18n/use-names";

export default function PricingBand() {
  const t = useTranslations("homeRedesign");
  const tStrip = useTranslations("home.regionalStrip");
  const tRegions = useTranslations("regions");
  const tv = useTranslations("home.valueProps");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;
  const europe = getRegionBySlug("europe");
  const asia = getRegionBySlug("asia");
  const globalFrom = Math.min(...getGlobalPlans("budget").map((p) => p.price));

  const cards = [
    asia && { key: "asia", name: tRegions("asia"), count: tStrip("countriesCountPlain", { count: asia.countryCount }), price: asia.fromPrice, href: "/regional-plans/asia" },
    europe && { key: "europe", name: tRegions("europe"), count: tStrip("countriesCountPlain", { count: europe.countryCount }), price: europe.fromPrice, href: "/regional-plans/europe", featured: true },
    { key: "global", name: tStrip("global"), count: tStrip("countriesCount", { count: getGlobalCountryCount() }), price: globalFrom, href: "/global-plans" },
  ].filter(Boolean) as { key: string; name: string; count: string; price: number; href: string; featured?: boolean }[];

  return (
    <section className="bg-gradient-to-b from-orange/25 via-orange-soft/10 to-cream py-16 sm:py-20">
      <div className="container-page">
        <h2 className="text-center text-3xl font-light tracking-tight text-ink sm:text-4xl">{t.rich("pricingTitle", { hl })}</h2>
        <p className="mx-auto mt-3 max-w-md text-center text-sm text-ink/70">{t("pricingSubtitle")}</p>

        <div className="mx-auto mt-10 grid max-w-4xl items-center gap-5 sm:grid-cols-3">
          {cards.map((c) => (
            <div key={c.key} className={clsx("rounded-3xl bg-white p-6 shadow-lg shadow-orange/10", c.featured && "sm:-my-4 sm:py-10 ring-2 ring-orange/30")}>
              <p className="font-medium text-ink">{c.name}</p>
              <p className="text-xs text-muted">{c.count}</p>
              <p className="mt-4 text-sm text-muted">{t("from")}</p>
              <p className="text-4xl font-bold tracking-tight text-ink">{names.price(c.price)}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink/80">
                {[tv("instantDeliveryTitle"), tv("keepNumberTitle"), t("noContracts")].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-orange" /> {line}
                  </li>
                ))}
              </ul>
              <Link
                href={c.href}
                className={clsx(
                  "mt-6 block rounded-full px-5 py-2.5 text-center text-sm font-semibold transition-colors",
                  c.featured ? "bg-orange text-white hover:bg-orange-soft" : "border border-ink/20 text-ink hover:bg-ink/5",
                )}
              >
                {t("getStarted")}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

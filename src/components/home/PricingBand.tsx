"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Check, Wifi } from "lucide-react";
import { clsx } from "clsx";
import { getRegionBySlug } from "@/data/regions";
import { getGlobalCountryCount, getGlobalPlans } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import Reveal from "@/components/ui/Reveal";
import OrangeSky from "./OrangeSky";

export default function PricingBand() {
  const t = useTranslations("homeRedesign");
  const tStrip = useTranslations("home.regionalStrip");
  const tRegions = useTranslations("regions");
  const tv = useTranslations("home.valueProps");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="font-semibold">{c}</span>;
  const europe = getRegionBySlug("europe");
  const asia = getRegionBySlug("asia");
  const globalFrom = Math.min(...getGlobalPlans("budget").map((p) => p.price));

  const cards = [
    asia && { key: "asia", name: tRegions("asia"), count: tStrip("countriesCountPlain", { count: asia.countryCount }), price: asia.fromPrice, href: "/regional-plans/asia" },
    europe && { key: "europe", name: tRegions("europe"), count: tStrip("countriesCountPlain", { count: europe.countryCount }), price: europe.fromPrice, href: "/regional-plans/europe", featured: true },
    { key: "global", name: tStrip("global"), count: tStrip("countriesCount", { count: getGlobalCountryCount() }), price: globalFrom, href: "/global-plans" },
  ].filter(Boolean) as { key: string; name: string; count: string; price: number; href: string; featured?: boolean }[];

  return (
    <section className="relative isolate py-20 sm:py-28">
      <OrangeSky />
      <div className="container-page">
        <Reveal>
          <h2 className="text-center text-3xl font-light tracking-tight text-white sm:text-5xl">{t.rich("pricingTitle", { hl })}</h2>
          <p className="mx-auto mt-4 max-w-md text-center text-sm text-white/85">{t("pricingSubtitle")}</p>
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-5xl items-center gap-5 sm:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.key} delay={i * 120}>
              <div className={clsx("rounded-[1.75rem] bg-white p-7 shadow-2xl shadow-[#a33a00]/25 transition-transform duration-300 hover:-translate-y-1", c.featured && "sm:-my-6 sm:py-12")}>
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-orange/10 text-orange">
                    <Wifi className="size-4" />
                  </span>
                </div>
                <p className="mt-4 text-lg font-medium text-ink">{c.name}</p>
                <p className="text-xs text-muted">{c.count}</p>
                <p className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-sm text-muted">{t("from")}</span>
                  <span className="text-4xl font-bold tracking-tight text-ink">{names.price(c.price)}</span>
                </p>
                <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-ink/80">
                  {[tv("instantDeliveryTitle"), tv("keepNumberTitle"), t("noContracts")].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-orange text-white">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      {line}
                    </li>
                  ))}
                </ul>
                <Link
                  href={c.href}
                  className={clsx(
                    "mt-7 block rounded-full px-5 py-3 text-center text-sm font-semibold transition-colors",
                    c.featured ? "bg-orange text-white hover:bg-orange-soft" : "border border-ink/15 text-ink hover:bg-ink/5",
                  )}
                >
                  {t("getStarted")}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

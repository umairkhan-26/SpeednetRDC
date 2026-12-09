"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, Wifi } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { getRegionBySlug } from "@/data/regions";
import { getGlobalCountryCount, getGlobalPlans } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import DestinationSearch from "./DestinationSearch";

/** One small plan card of the fan under the headline. */
function FanCard({ name, meta, price, className }: { name: string; meta: string; price: string; className: string }) {
  return (
    <div className={`absolute w-44 rounded-2xl border border-white/80 bg-white/90 p-4 text-start shadow-xl shadow-orange/10 backdrop-blur sm:w-60 sm:p-5 ${className}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-orange/10 text-orange">
        <Wifi className="size-4" />
      </span>
      <p className="mt-3 text-sm font-semibold text-ink">{name}</p>
      <p className="text-xs text-muted">{meta}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{price}</p>
    </div>
  );
}

export default function Hero() {
  const t = useTranslations("home.hero");
  const tStrip = useTranslations("home.regionalStrip");
  const tRegions = useTranslations("regions");
  const names = useNames();
  const europe = getRegionBySlug("europe");
  const asia = getRegionBySlug("asia");
  const globalFrom = Math.min(...getGlobalPlans("budget").map((p) => p.price));
  const from = (price: number) => tStrip("fromPrice", { price: names.price(price) });

  return (
    <section className="relative isolate overflow-hidden">
      {/* Soft warm sky: our orange and cream where the original design is blue. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-orange/30 via-orange-soft/15 to-cream" />
      <div className="absolute -start-24 top-10 -z-10 size-96 rounded-full bg-white/50 blur-3xl" />
      <div className="absolute -end-20 top-40 -z-10 size-[28rem] rounded-full bg-white/40 blur-3xl" />

      <div className="container-page flex flex-col items-center pb-10 pt-12 text-center motion-safe:animate-fade-up sm:pt-16">
        <h1 className="max-w-3xl text-4xl font-light leading-tight tracking-tight text-ink sm:text-6xl">
          {t("titleLine1")} <span className="font-semibold text-orange rtl:block [:lang(zh)_&]:block [:lang(ja)_&]:block [:lang(ko)_&]:block">{t("titleLine2")}</span>
        </h1>
        <p className="mt-4 max-w-xl text-base text-ink/70 sm:text-lg">{t("subtitle")}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/esim-store" size="lg">
            {t("explorePlans")} <ArrowRight className="size-4 rtl:-scale-x-100" />
          </LinkButton>
          <LinkButton href="/how-it-works" variant="outline" size="lg" className="bg-white/60">
            {t("howItWorks")}
          </LinkButton>
        </div>

        <div className="mt-6 w-full max-w-2xl">
          <DestinationSearch />
        </div>

        {/* Fan of plan cards, prices read from the live plan data. */}
        <div className="relative mt-10 h-60 w-full max-w-2xl sm:h-64" aria-hidden>
          {asia && <FanCard name={tRegions("asia")} meta={tStrip("countriesCountPlain", { count: asia.countryCount })} price={from(asia.fromPrice)} className="start-0 top-10 -rotate-6 sm:top-12 sm:-rotate-[8deg]" />}
          <FanCard name={tStrip("global")} meta={tStrip("countriesCount", { count: getGlobalCountryCount() })} price={from(globalFrom)} className="end-0 top-10 rotate-6 sm:top-12 sm:rotate-[8deg]" />
          {europe && <FanCard name={tRegions("europe")} meta={tStrip("countriesCountPlain", { count: europe.countryCount })} price={from(europe.fromPrice)} className="start-1/2 top-0 z-10 -translate-x-1/2 rtl:translate-x-1/2" />}
        </div>
      </div>
    </section>
  );
}

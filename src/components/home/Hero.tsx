"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowRight, Check, Wifi } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { getRegionBySlug } from "@/data/regions";
import { getGlobalCountryCount, getGlobalPlans } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import DestinationSearch from "./DestinationSearch";

/** A traveller photo floating beside the headline on wide screens, with a small fact chip. */
function SidePhoto({ src, chip, className, imgClass = "" }: { src: string; chip: string; className: string; imgClass?: string }) {
  return (
    <div className={`absolute hidden w-52 xl:block 2xl:w-60 ${className}`} aria-hidden>
      <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl shadow-orange/30">
        <Image src={src} alt="" fill sizes="240px" className={`object-cover ${imgClass}`} priority />
      </div>
      <span className="absolute -bottom-4 start-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-lg rtl:translate-x-1/2">
        <span className="flex size-4 items-center justify-center rounded-full bg-orange text-white"><Check className="size-3" /></span>
        {chip}
      </span>
    </div>
  );
}

/** One small plan card of the fan under the headline. */
function FanCard({ name, meta, price, className }: { name: string; meta: string; price: string; className: string }) {
  return (
    <div className={`absolute w-44 rounded-3xl border border-white bg-white/85 p-4 text-start shadow-2xl shadow-orange/25 backdrop-blur sm:w-60 sm:p-5 ${className}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-orange/10 text-orange">
        <Wifi className="size-4" />
      </span>
      <p className="mt-3 text-sm font-semibold text-ink">{name}</p>
      <p className="text-xs text-muted">{meta}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{price}</p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-orange/10"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-orange-soft to-orange" /></div>
    </div>
  );
}

export default function Hero() {
  const t = useTranslations("home.hero");
  const tStrip = useTranslations("home.regionalStrip");
  const tRegions = useTranslations("regions");
  const tValue = useTranslations("home.valueProps");
  const names = useNames();
  const europe = getRegionBySlug("europe");
  const asia = getRegionBySlug("asia");
  const globalFrom = Math.min(...getGlobalPlans("budget").map((p) => p.price));
  const from = (price: number) => tStrip("fromPrice", { price: names.price(price) });

  return (
    <section className="relative isolate overflow-hidden">
      {/* Warm sky: our orange where the reference design is blue, with soft clouds. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-orange-soft/70 via-orange/25 to-cream" />
      <div className="absolute -start-40 top-24 -z-10 h-72 w-[40rem] rounded-full bg-white/45 blur-3xl" />
      <div className="absolute -end-40 top-64 -z-10 h-80 w-[44rem] rounded-full bg-white/40 blur-3xl" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-cream to-transparent" />

      <SidePhoto src="/home/airport-phone.webp" imgClass="object-[55%_center]" chip={tValue("instantDeliveryTitle")} className="start-[3%] top-28 -rotate-6 2xl:start-[7%]" />
      <SidePhoto src="/home/aquarium-couple.webp" chip={tValue("keepNumberTitle")} className="end-[3%] top-44 rotate-6 2xl:end-[7%]" imgClass="object-[30%_center]" />

      <div className="container-page flex flex-col items-center pb-10 pt-12 text-center motion-safe:animate-fade-up sm:pt-16">
        <h1 className="max-w-3xl text-5xl font-extralight leading-[1.05] tracking-tight text-ink sm:text-7xl">
          {t("titleLine1")} <span className="font-medium text-white drop-shadow-[0_2px_12px_rgba(240,97,4,0.55)] rtl:block [:lang(zh)_&]:block [:lang(ja)_&]:block [:lang(ko)_&]:block">{t("titleLine2")}</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-ink/75 sm:text-lg">{t("subtitle")}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/esim-store" size="lg">
            {t("explorePlans")} <ArrowRight className="size-4 rtl:-scale-x-100" />
          </LinkButton>
          <LinkButton href="/how-it-works" variant="outline" size="lg" className="border-white bg-white/70 backdrop-blur">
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
          {europe && <FanCard name={tRegions("europe")} meta={tStrip("countriesCountPlain", { count: europe.countryCount })} price={from(europe.fromPrice)} className="start-1/2 top-0 z-10 -translate-x-1/2 motion-safe:animate-float rtl:translate-x-1/2" />}
        </div>
      </div>
    </section>
  );
}

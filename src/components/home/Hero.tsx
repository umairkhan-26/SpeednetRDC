"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, QrCode } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import Eyebrow from "@/components/ui/Eyebrow";
import SignalBars from "@/components/ui/SignalBars";
import SimChip from "@/components/ui/SimChip";
import { getPlansForRegion } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import DestinationSearch from "./DestinationSearch";
import AddToCartButton from "@/components/cart/AddToCartButton";

/** A real Europe plan for the floating card: 3GB for 30 days if sold, else the cheapest. */
function heroPlan() {
  const europe = getPlansForRegion("europe").sort((a, b) => a.price - b.price);
  return europe.find((p) => p.dataAmountGb === 3 && p.validityDays === 30) ?? europe[0];
}

export default function Hero() {
  const t = useTranslations("home.hero");
  const tr = useTranslations("homeRedesign");
  const tSteps = useTranslations("home.steps");
  const tRegions = useTranslations("regions");
  const tAlt = useTranslations("imageAlt");
  const names = useNames();
  const plan = heroPlan();

  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-12 pb-8 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24">
        <div className="motion-safe:animate-fade-up">
          <Eyebrow>{tr("eyebrowHero")}</Eyebrow>
          <h1 className="mt-5 text-5xl font-light leading-[1.02] tracking-tight text-ink sm:text-6xl xl:text-7xl">
            {t("titleLine1")} <span className="block font-normal text-orange">{t("titleLine2")}</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/70 sm:text-lg">{t("subtitle")}</p>

          <div className="mt-8 max-w-xl">
            <DestinationSearch align="start" />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/esim-store" size="lg">
              {t("explorePlans")} <ArrowRight className="size-4 rtl:-scale-x-100" />
            </LinkButton>
            <LinkButton href="/how-it-works" variant="outline" size="lg">
              {t("howItWorks")}
            </LinkButton>
          </div>
        </div>

        {/* Brand composition: a traveller photo on an orange block, with real product facts floating on top. */}
        <div className="relative mx-auto mb-14 h-[26rem] w-full max-w-xl sm:mb-0 sm:h-[34rem]">
          {/* The couple stands on the orange block, heads rising above it. */}
          <div className="absolute inset-x-[4%] bottom-0 h-[62%] rounded-[2.5rem] bg-gradient-to-br from-orange-soft to-orange" />
          <div className="absolute inset-x-[4%] bottom-0 top-0 overflow-hidden rounded-b-[2.5rem]">
            <Image src="/home/hero-mountain-couple.webp" alt={tAlt("hero")} fill priority quality={90} sizes="(min-width: 1024px) 60vw, 150vw" className="object-cover object-[42%_bottom]" />
          </div>

          <div className="absolute -start-2 top-[18%] flex items-center gap-2.5 rounded-full bg-white py-2 pe-4 ps-2 text-sm font-medium text-ink shadow-[0_12px_32px_-12px_rgba(10,10,10,0.3)] motion-safe:animate-float">
            <span className="flex size-8 items-center justify-center rounded-full bg-ink text-white"><QrCode className="size-4" /></span>
            {tSteps("scanTitle")}
          </div>

          {plan && (
            <div className="absolute -bottom-14 start-0 w-52 rounded-3xl bg-white p-4 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.35)] sm:bottom-0 sm:w-64 sm:p-5">
              <div className="flex items-center justify-between">
                <SimChip className="size-9" />
                <SignalBars animate className="h-4 w-5 text-ink" />
              </div>
              <p className="mt-4 text-sm text-muted">{tRegions("europe")}</p>
              <p className="text-lg font-medium text-ink">
                {names.data(plan.dataAmountGb)} · {names.validity(plan.validityDays)}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <span className="text-2xl font-semibold tracking-tight text-ink">{names.price(plan.price)}</span>
                <AddToCartButton plan={plan} variant="icon" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

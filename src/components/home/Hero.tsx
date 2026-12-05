"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, Circle } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import DestinationSearch from "./DestinationSearch";

export default function Hero() {
  const t = useTranslations("home.hero");

  return (
    <section className="relative isolate z-10 bg-ink">
      {/* The photo, drifting slowly. Phones are framed on the wingtip. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src="/home/hero-wing.jpg"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          quality={85}
          // The section is taller than the photo on phones, so it is drawn wider than the screen.
          sizes="(max-width: 640px) 320vw, 100vw"
          className="object-cover object-[58%_center] motion-safe:animate-hero-drift sm:object-center"
        />
        {/* Shading so the white text stays readable over the bright sunset. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/10 to-ink/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(10,10,10,0.38),_transparent_68%)]" />
      </div>
      <div className="container-page relative flex flex-col items-center justify-center gap-5 py-10 text-center sm:min-h-[min(calc(100svh_-_65px),54rem)] motion-safe:animate-fade-up sm:py-14 short:gap-4 short:py-8">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg sm:text-6xl short:max-w-xl short:text-5xl short:leading-tight">
          {t("titleLine1")} <span className="text-orange rtl:block [:lang(zh)_&]:block [:lang(ja)_&]:block [:lang(ko)_&]:block">{t("titleLine2")}</span>
        </h1>
        <p className="max-w-xl text-base text-white/90 drop-shadow sm:text-lg short:max-w-3xl short:text-base">{t("subtitle")}</p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/esim-store" size="lg">
            {t("explorePlans")} <ArrowRight className="size-4 rtl:-scale-x-100" />
          </LinkButton>
          <LinkButton href="/how-it-works" variant="outline-light" size="lg">
            <Circle className="size-3 fill-current" /> {t("howItWorks")}
          </LinkButton>
        </div>

        <div className="mt-2 w-full short:mt-0">
          <DestinationSearch />
        </div>
      </div>
    </section>
  );
}

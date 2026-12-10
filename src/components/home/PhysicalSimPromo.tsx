"use client";

import { useTranslations } from "next-intl";
import { Truck } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import LogoMark from "@/components/layout/LogoMark";
import SimChip from "@/components/ui/SimChip";
import { SHIPPING_PRICE_EUR, SIM_CARD_PRICE_EUR } from "@/components/physical-sim/facts";

/** A SIM card drawn in CSS: cut corner, chip, the signal-bars mark. */
function SimCard({ className }: { className?: string }) {
  return (
    <div
      className={`relative aspect-[85/54] w-72 rounded-2xl bg-gradient-to-br from-white to-cream p-6 shadow-[0_40px_80px_-30px_rgba(240,97,4,0.55)] sm:w-80 ${className ?? ""}`}
      style={{ clipPath: "polygon(0 0, 86% 0, 100% 22%, 100% 100%, 0 100%)" }}
    >
      <SimChip className="size-14" />
      <span className="absolute bottom-6 start-6 flex items-center gap-2.5">
        <LogoMark className="size-9" />
        <span className="text-xl font-extrabold tracking-tight text-ink">
          SpeedNet<span className="text-orange">RDC</span>
        </span>
      </span>
    </div>
  );
}

/** For phones without eSIM: the physical SIM, on near-black for contrast. */
export default function PhysicalSimPromo({ gb }: { gb: string }) {
  const t = useTranslations("homePhysicalSim");
  return (
    <section className="px-3 sm:px-6">
      <div className="mx-auto grid max-w-[84rem] items-center gap-12 overflow-hidden rounded-[2.5rem] bg-ink px-8 py-14 text-white sm:px-14 sm:py-20 lg:grid-cols-2">
        <Reveal>
          <p className="text-sm font-medium text-orange">{t("eyebrow")}</p>
          <h2 className="mt-4 text-4xl font-light tracking-tight sm:text-5xl">{t("title")}</h2>
          <p className="mt-5 max-w-md text-white/65">{t("text")}</p>
          <p className="mt-6 flex items-center gap-2 text-sm text-white">
            <Truck className="size-4 text-orange" />
            {t("price", { total: SIM_CARD_PRICE_EUR + SHIPPING_PRICE_EUR, gb })}
          </p>
          <LinkButton href="/physical-sim" size="lg" className="mt-8">
            {t("cta")}
          </LinkButton>
        </Reveal>
        <Reveal delay={150} className="flex justify-center">
          <div className="relative">
            <SimCard className="-rotate-6 motion-safe:animate-float" />
            <div className="absolute -bottom-10 -end-8 -z-0 size-40 rounded-full bg-orange/20 blur-3xl" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

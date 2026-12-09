"use client";

import { useTranslations } from "next-intl";
import { QrCode, Wifi } from "lucide-react";
import { getRegionBySlug } from "@/data/regions";
import { useNames } from "@/i18n/use-names";
import Reveal from "@/components/ui/Reveal";
import Sphere from "@/components/ui/Sphere";

function PlanArt() {
  const tRegions = useTranslations("regions");
  const tStrip = useTranslations("home.regionalStrip");
  const names = useNames();
  const europe = getRegionBySlug("europe");
  return (
    <div className="relative h-full w-full">
      <div className="absolute start-1/2 top-1/2 w-40 -translate-x-[65%] -translate-y-[45%] -rotate-12 rounded-2xl bg-white/70 p-3 shadow-md rtl:translate-x-[65%]" />
      <div className="absolute start-1/2 top-1/2 w-44 -translate-x-1/2 -translate-y-1/2 rotate-3 rounded-2xl bg-white p-4 text-start shadow-xl shadow-orange/15 rtl:translate-x-1/2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-orange/10 text-orange">
          <Wifi className="size-3.5" />
        </span>
        <p className="mt-2 text-xs font-semibold text-ink">{tRegions("europe")}</p>
        {europe && <p className="text-lg font-bold text-ink">{tStrip("fromPrice", { price: names.price(europe.fromPrice) })}</p>}
      </div>
    </div>
  );
}

const art = [
  <PlanArt key="plan" />,
  <span key="qr" className="flex size-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-orange-soft to-orange shadow-[0_20px_50px_-12px_rgba(240,97,4,0.6)] ring-8 ring-white/60">
    <QrCode className="size-14 text-white" strokeWidth={1.5} />
  </span>,
  <Sphere key="globe" className="relative size-32" />,
];

const steps = [
  { titleKey: "pickTitle", descriptionKey: "pickDescription" },
  { titleKey: "scanTitle", descriptionKey: "scanDescription" },
  { titleKey: "landTitle", descriptionKey: "landDescription" },
] as const;

export default function StepsSection() {
  const t = useTranslations("home.steps");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;

  return (
    <section className="container-page py-12 sm:py-16">
      <Reveal className="text-center">
        <h2 className="text-3xl font-light tracking-tight text-ink sm:text-5xl">{tr.rich("stepsTitle", { hl })}</h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">{tr("stepsSubtitle")}</p>
      </Reveal>

      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {steps.map((step, i) => (
          <Reveal key={step.titleKey} delay={i * 120}>
            <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white bg-white/60 p-2 shadow-sm transition-shadow hover:shadow-xl hover:shadow-orange/10">
              <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-orange/25 via-orange-soft/10 to-cream-soft">
                <div className="absolute -end-10 -top-10 size-40 rounded-full bg-white/60 blur-2xl" />
                <span className="absolute start-3 top-3 z-10 flex size-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
                <div className="relative flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-105">{art[i]}</div>
              </div>
              <div className="px-4 pb-4 pt-5 text-center">
                <p className="font-semibold text-ink">{t(step.titleKey)}</p>
                <p className="mt-1.5 text-sm text-muted">{t(step.descriptionKey)}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

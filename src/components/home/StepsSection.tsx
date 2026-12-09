"use client";

import { useTranslations } from "next-intl";
import { QrCode } from "lucide-react";
import { clsx } from "clsx";
import { getPlansForRegion } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import Eyebrow from "@/components/ui/Eyebrow";
import Flag from "@/components/ui/Flag";
import Reveal from "@/components/ui/Reveal";
import SignalBars from "@/components/ui/SignalBars";

/** A phone outline drawn in CSS, for the step illustrations. */
function Phone({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("relative h-56 w-36 rounded-[1.9rem] border-[5px] border-ink bg-white p-2.5 shadow-[0_24px_48px_-24px_rgba(10,10,10,0.45)]", className)}>
      <span className="absolute start-1/2 top-1.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-ink rtl:translate-x-1/2" />
      <div className="mt-3 h-[calc(100%-0.75rem)]">{children}</div>
    </div>
  );
}

/** Step 1: choosing a destination and a plan, with real Europe plans. */
function ChooseArt() {
  const tRegions = useTranslations("regions");
  const names = useNames();
  const options = getPlansForRegion("europe")
    .filter((p) => p.validityDays === 30 && typeof p.dataAmountGb === "number")
    .sort((a, b) => a.price - b.price)
    .filter((p, i, all) => all.findIndex((q) => q.dataAmountGb === p.dataAmountGb) === i)
    .slice(0, 3);
  return (
    <Phone>
      <div className="flex items-center gap-1.5 rounded-lg bg-cream px-2 py-1.5 text-[10px] font-medium text-ink">
        <Flag iso="EU" className="h-2.5 w-4" /> {tRegions("europe")}
      </div>
      <div className="mt-2 space-y-1.5">
        {options.map((p, i) => (
          <div key={p.id} className={clsx("flex items-center justify-between rounded-lg border px-2 py-1.5 text-[10px]", i === 1 ? "border-orange bg-orange/5" : "border-line")}>
            <span className="font-medium text-ink">{names.data(p.dataAmountGb)}</span>
            <span className="text-ink/70">{names.price(p.price)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-full bg-orange py-1.5 text-center text-[10px] font-semibold text-white">→</div>
    </Phone>
  );
}

/** Step 2: the QR code that installs the eSIM. */
function InstallArt() {
  return (
    <Phone>
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <div className="relative rounded-2xl border border-line p-2.5">
          <QrCode className="size-16 text-ink" strokeWidth={1.25} />
          <span className="absolute inset-x-1 top-1/2 h-0.5 rounded-full bg-orange/80 motion-safe:animate-float" />
        </div>
        <span className="h-1.5 w-16 rounded-full bg-ink/10" />
        <span className="h-1.5 w-10 rounded-full bg-ink/10" />
      </div>
    </Phone>
  );
}

/** Step 3: landing and connecting, the signal bars light up on arrival. */
function ConnectArt() {
  return (
    <Phone>
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <SignalBars animate className="h-14 w-16 text-ink" />
        <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-semibold text-white">eSIM · 4G/5G</span>
        <span className="h-1.5 w-14 rounded-full bg-ink/10" />
      </div>
    </Phone>
  );
}

const steps = [
  { titleKey: "pickTitle", descriptionKey: "pickDescription", Art: ChooseArt },
  { titleKey: "scanTitle", descriptionKey: "scanDescription", Art: InstallArt },
  { titleKey: "landTitle", descriptionKey: "landDescription", Art: ConnectArt },
] as const;

export default function StepsSection() {
  const t = useTranslations("home.steps");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  return (
    <section className="px-3 sm:px-6">
      <div className="mx-auto max-w-[84rem] rounded-[2.5rem] bg-white py-16 sm:py-24">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <Eyebrow>{tr("stepsEyebrow")}</Eyebrow>
            <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{tr.rich("stepsTitle", { hl })}</h2>
            <p className="mt-4 max-w-md text-ink/65">{tr("stepsSubtitle")}</p>
          </Reveal>

          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            {steps.map(({ titleKey, descriptionKey, Art }, i) => (
              <Reveal key={titleKey} delay={i * 120}>
                <li className="group">
                  <div className="flex h-72 items-center justify-center rounded-[2rem] bg-cream transition-colors duration-500 group-hover:bg-cream-soft">
                    <div className="transition-transform duration-500 group-hover:-translate-y-1">
                      <Art />
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-3">
                    {/* The signal grows with each step: two bars, three, then full. */}
                    <SignalBars level={i + 2} className="h-4 w-5 text-ink" />
                    <span className="text-sm text-ink/50">0{i + 1}</span>
                  </div>
                  <p className="mt-3 text-xl font-medium text-ink">{t(titleKey)}</p>
                  <p className="mt-2 max-w-xs text-ink/65">{t(descriptionKey)}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

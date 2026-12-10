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
import LogoMark from "@/components/layout/LogoMark";

// Burgundy metal frame, lit from the top left like a real phone in a studio shot.
const FRAME = "linear-gradient(145deg, #9a3a50 0%, #5e1a2b 30%, #3b0d1a 62%, #7d2a3f 88%, #a8475c 100%)";
const BUTTON = "linear-gradient(90deg, #3b0d1a, #7d2a3f)";

/** A modern pro-size phone drawn in CSS: metal frame, black bezel, Dynamic Island, status bar. */
function Phone({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("relative", className)}>
      {/* Side buttons: action and volume on the left, power on the right. */}
      <span className="absolute -start-[3px] top-[17%] h-6 w-[3px] rounded-s-[2px]" style={{ background: BUTTON }} />
      <span className="absolute -start-[3px] top-[25%] h-11 w-[3px] rounded-s-[2px]" style={{ background: BUTTON }} />
      <span className="absolute -start-[3px] top-[36%] h-11 w-[3px] rounded-s-[2px]" style={{ background: BUTTON }} />
      <span className="absolute -end-[3px] top-[29%] h-[4.5rem] w-[3px] rounded-e-[2px]" style={{ background: BUTTON }} />

      <div
        className="relative h-[28.5rem] w-[13.75rem] rounded-[3.3rem] p-[5px] shadow-[0_40px_60px_-30px_rgba(59,13,26,0.6),0_12px_24px_-12px_rgba(10,10,10,0.35)]"
        style={{ background: FRAME }}
      >
        <div className="h-full w-full rounded-[3rem] bg-black p-[6px]">
          <div className="relative h-full w-full overflow-hidden rounded-[2.6rem] bg-white">
            {/* Status bar either side of the Dynamic Island. */}
            <div className="absolute inset-x-0 top-0 flex h-10 items-center justify-between px-5 text-[12px] font-semibold text-ink" dir="ltr">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <SignalBars className="h-2.5 w-3.5 text-ink" barClassName="bg-ink" />
                <span className="relative h-2.5 w-[18px] rounded-[3px] border border-ink/40 p-[1.5px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-ink" />
                </span>
              </span>
            </div>
            <span className="absolute left-1/2 top-2.5 h-[21px] w-[56px] -translate-x-1/2 rounded-full bg-black" />
            <div className="flex h-full flex-col px-4 pb-8 pt-12">
              <div className="mb-3 flex items-center gap-1.5 border-b border-line pb-2.5">
                <LogoMark className="size-5" />
                <span className="text-[12px] font-extrabold tracking-tight text-ink">
                  SpeedNet<span className="text-orange">RDC</span>
                </span>
              </div>
              <div className="min-h-0 flex-1">{children}</div>
            </div>
            <span className="absolute bottom-2 left-1/2 h-1 w-[4.5rem] -translate-x-1/2 rounded-full bg-ink/85" />
          </div>
        </div>
      </div>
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
      <div className="flex items-center gap-1.5 rounded-lg bg-panel px-2 py-1.5 text-[12px] font-medium text-ink">
        <Flag iso="EU" className="h-2.5 w-4" /> {tRegions("europe")}
      </div>
      <div className="mt-2 space-y-1.5">
        {options.map((p, i) => (
          <div key={p.id} className={clsx("flex items-center justify-between rounded-lg border px-2 py-1.5 text-[12px]", i === 1 ? "border-orange bg-orange/5" : "border-line")}>
            <span className="font-medium text-ink">{names.data(p.dataAmountGb)}</span>
            <span className="text-ink/70">{names.price(p.price)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-full bg-orange py-1.5 text-center text-[12px] font-semibold text-white">→</div>
    </Phone>
  );
}

/** Step 2: the QR code that installs the eSIM. */
function InstallArt() {
  return (
    <Phone>
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <div className="relative rounded-2xl border border-line p-2.5">
          <QrCode className="size-24 text-ink" strokeWidth={1.25} />
          <LogoMark className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2" />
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
        <SignalBars animate className="h-20 w-24 text-ink" />
        <span className="rounded-full bg-ink px-3 py-1 text-[12px] font-semibold text-white">eSIM · 4G/5G</span>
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
      <div className="mx-auto max-w-[84rem] rounded-[2.5rem] bg-panel py-16 sm:py-24">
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
                  <div className="flex h-[32rem] items-center justify-center rounded-[2rem] bg-page transition-colors duration-500">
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

"use client";

import { useTranslations } from "next-intl";
import { MessageCircle, QrCode } from "lucide-react";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { clsx } from "clsx";
import { plans, getPlansForRegion } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import { supportWhatsappUrl } from "@/lib/contact";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import SignalBars from "@/components/ui/SignalBars";
import SimChip from "@/components/ui/SimChip";

function Tile({ title, text, children, className, delay = 0 }: { title: string; text?: string; children?: React.ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="flex h-full flex-col rounded-[2rem] bg-panel p-7 sm:p-8">
        <div className="flex-1">{children}</div>
        <p className="mt-8 text-xl font-medium text-ink">{title}</p>
        {text && <p className="mt-2 max-w-sm text-ink/65">{text}</p>}
      </div>
    </Reveal>
  );
}

/** "Why travellers choose us": each benefit with its own visual, built from real plan data. */
export default function ValueProps() {
  const t = useTranslations("home.valueProps");
  const tr = useTranslations("homeRedesign");
  const tStrip = useTranslations("home.regionalStrip");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  const europe = getPlansForRegion("europe");
  const sizes = [...new Set(europe.map((p) => p.dataAmountGb))].sort((a, b) => (a === "unlimited" ? 1 : b === "unlimited" ? -1 : a - b));
  const days = europe.map((p) => p.validityDays);
  const lowest = Math.min(...plans.map((p) => p.price));
  const whatsapp = supportWhatsappUrl("Hello SpeedNetRDC");

  return (
    <section className="container-page py-16 sm:py-24">
      <Reveal className="max-w-2xl">
        <Eyebrow>{tr("whyEyebrow")}</Eyebrow>
        <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{tr.rich("whyTitle", { hl })}</h2>
      </Reveal>

      <div className="mt-12 grid gap-4 lg:grid-cols-6">
        <Tile title={t("keepNumberTitle")} text={t("keepNumberDescription")} className="lg:col-span-3">
          <div className="space-y-3">
            {[
              { label: tr("simYours"), sub: tr("simYoursText"), on: false },
              { label: tr("simData"), sub: tr("simDataText"), on: true },
            ].map((sim) => (
              <div key={sim.label} className={clsx("flex items-center gap-4 rounded-2xl px-4 py-3.5", sim.on ? "bg-page" : "bg-page/60")}>
                {sim.on ? <SimChip className="size-9" /> : <span className="size-9 rounded-[22%] bg-ink/10" />}
                <span className="flex-1">
                  <span className="block font-medium text-ink">{sim.label}</span>
                  <span className="block text-sm text-ink/55">{sim.sub}</span>
                </span>
                <SignalBars animate={sim.on} level={sim.on ? 4 : 3} className="h-4 w-5 text-ink" barClassName={sim.on ? "bg-orange" : "bg-ink/40"} />
              </div>
            ))}
          </div>
        </Tile>

        <Tile title={tr("flexTitle")} text={tr("flexText")} className="lg:col-span-3" delay={100}>
          <div className="flex flex-wrap gap-2">
            {sizes.map((gb) => (
              <span key={String(gb)} className={clsx("rounded-full px-4 py-2 text-sm font-medium", gb === 3 ? "bg-orange text-white" : "bg-page text-ink")}>
                {names.data(gb)}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink/55">
            {names.validity(Math.min(...days))} – {names.validity(Math.max(...days))}
          </p>
        </Tile>

        <Tile title={tr("installTitle")} text={tr("installText")} className="lg:col-span-2">
          <span className="inline-flex rounded-2xl bg-page p-3">
            <QrCode className="size-14 text-ink" strokeWidth={1.25} />
          </span>
        </Tile>

        <Tile title={tr("transparentTitle")} text={tr("noContracts")} className="lg:col-span-2" delay={100}>
          <p className="text-5xl font-light tracking-tight text-ink">{tStrip("fromPrice", { price: names.price(lowest) })}</p>
        </Tile>

        <Tile title={t("supportTitle")} text={t("supportDescription")} className="lg:col-span-2" delay={200}>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange">
              <WhatsAppIcon className="size-5 text-[#25D366]" /> {tr("supportWhatsapp")}
            </a>
          ) : (
            <span className="inline-flex rounded-2xl bg-page p-3">
              <MessageCircle className="size-8 text-ink" strokeWidth={1.5} />
            </span>
          )}
        </Tile>
      </div>
    </section>
  );
}

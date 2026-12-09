"use client";

import { useTranslations } from "next-intl";
import { Headset, Phone, ShieldCheck, Zap } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Sphere from "@/components/ui/Sphere";

const small = [
  { icon: Zap, titleKey: "instantDeliveryTitle", descriptionKey: "instantDeliveryDescription" },
  { icon: Phone, titleKey: "keepNumberTitle", descriptionKey: "keepNumberDescription" },
  { icon: ShieldCheck, titleKey: "securePaymentsTitle", descriptionKey: "securePaymentsDescription" },
  { icon: Headset, titleKey: "supportTitle", descriptionKey: "supportDescription" },
] as const;

const cardClass = "h-full rounded-3xl border border-white bg-white/70 p-6 shadow-sm backdrop-blur transition-shadow hover:shadow-xl hover:shadow-orange/10";

function IconBadge({ Icon }: { Icon: (typeof small)[number]["icon"] }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-soft to-orange text-white shadow-md shadow-orange/30">
      <Icon className="size-5" />
    </span>
  );
}

/** "Why travelers trust us": a wide coverage card with the globe, then short facts. */
export default function ValueProps() {
  const t = useTranslations("home.valueProps");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;
  const [first, ...rest] = small;

  return (
    <section className="container-page py-12 sm:py-16">
      <Reveal>
        <h2 className="mx-auto max-w-lg text-center text-3xl font-light tracking-tight text-ink sm:text-5xl">{tr.rich("whyTitle", { hl })}</h2>
        <p className="mx-auto mt-4 max-w-md text-center text-sm text-muted">{tr("stepsSubtitle")}</p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-6">
        <Reveal className="sm:col-span-4">
          <div className={`relative min-h-60 overflow-hidden ${cardClass}`}>
            <p className="relative z-10 max-w-[14rem] text-2xl font-light leading-snug text-ink">{tr("coverageTitle")}</p>
            <p className="relative z-10 mt-3 max-w-[15rem] text-sm text-muted">{tr("coverageText")}</p>
            <Sphere className="absolute -bottom-24 end-4 size-64 sm:end-16" />
          </div>
        </Reveal>
        <Reveal className="sm:col-span-2" delay={100}>
          <div className={cardClass}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-lg font-medium text-ink">{t(first.titleKey)}</p>
              <IconBadge Icon={first.icon} />
            </div>
            <p className="mt-10 text-sm text-muted">{t(first.descriptionKey)}</p>
          </div>
        </Reveal>
        {rest.map((p, i) => (
          <Reveal key={p.titleKey} className="sm:col-span-2" delay={i * 100}>
            <div className={cardClass}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-lg font-medium text-ink">{t(p.titleKey)}</p>
                <IconBadge Icon={p.icon} />
              </div>
              <p className="mt-6 text-sm text-muted">{t(p.descriptionKey)}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

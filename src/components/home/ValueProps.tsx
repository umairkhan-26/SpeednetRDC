"use client";

import { useTranslations } from "next-intl";
import { Globe, Headset, Phone, ShieldCheck, Zap } from "lucide-react";

const small = [
  { icon: Zap, titleKey: "instantDeliveryTitle", descriptionKey: "instantDeliveryDescription" },
  { icon: Phone, titleKey: "keepNumberTitle", descriptionKey: "keepNumberDescription" },
  { icon: ShieldCheck, titleKey: "securePaymentsTitle", descriptionKey: "securePaymentsDescription" },
  { icon: Headset, titleKey: "supportTitle", descriptionKey: "supportDescription" },
] as const;

/** "Why travelers trust us": one wide coverage card and four short ones. */
export default function ValueProps() {
  const t = useTranslations("home.valueProps");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;

  return (
    <section className="container-page py-12 sm:py-16">
      <h2 className="mx-auto max-w-md text-center text-3xl font-light tracking-tight text-ink sm:text-4xl">{tr.rich("whyTitle", { hl })}</h2>
      <p className="mx-auto mt-3 max-w-md text-center text-sm text-muted">{tr("stepsSubtitle")}</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-6">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-white p-6 sm:col-span-4 sm:min-h-52">
          <p className="max-w-xs text-xl font-medium text-ink">{tr("coverageTitle")}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{tr("coverageText")}</p>
          <Globe className="absolute -bottom-10 -end-8 size-52 text-orange/20" strokeWidth={1} />
          <Globe className="absolute -bottom-3 end-6 size-24 text-orange" strokeWidth={1.25} />
        </div>
        {small.slice(0, 1).map((p) => (
          <div key={p.titleKey} className="rounded-3xl border border-line bg-white p-6 sm:col-span-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-orange/10 text-orange">
              <p.icon className="size-5" />
            </span>
            <p className="mt-4 font-medium text-ink">{t(p.titleKey)}</p>
            <p className="mt-1.5 text-sm text-muted">{t(p.descriptionKey)}</p>
          </div>
        ))}
        {small.slice(1).map((p) => (
          <div key={p.titleKey} className="flex gap-4 rounded-3xl border border-line bg-white p-6 sm:col-span-2">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange/10 text-orange">
              <p.icon className="size-5" />
            </span>
            <div>
              <p className="font-medium text-ink">{t(p.titleKey)}</p>
              <p className="mt-1.5 text-sm text-muted">{t(p.descriptionKey)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { CreditCard, Globe, QrCode } from "lucide-react";

const steps = [
  { icon: CreditCard, titleKey: "pickTitle", descriptionKey: "pickDescription" },
  { icon: QrCode, titleKey: "scanTitle", descriptionKey: "scanDescription" },
  { icon: Globe, titleKey: "landTitle", descriptionKey: "landDescription" },
] as const;

export default function StepsSection() {
  const t = useTranslations("home.steps");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;

  return (
    <section className="container-page py-12 sm:py-16">
      <div className="text-center">
        <h2 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{tr.rich("stepsTitle", { hl })}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{tr("stepsSubtitle")}</p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {steps.map((step, i) => (
          <div key={step.titleKey} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white">
            <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-orange/15 via-cream-soft to-white">
              <span className="absolute start-4 top-4 flex size-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
              <span className="flex size-24 items-center justify-center rounded-3xl bg-white shadow-lg shadow-orange/15">
                <step.icon className="size-12 text-orange" strokeWidth={1.5} />
              </span>
            </div>
            <div className="p-5 text-center">
              <p className="font-semibold text-ink">{t(step.titleKey)}</p>
              <p className="mt-1.5 text-sm text-muted">{t(step.descriptionKey)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

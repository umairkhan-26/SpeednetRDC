"use client";

import { useTranslations } from "next-intl";
import { Headset, Phone, ShieldCheck, Zap } from "lucide-react";

const props = [
  { icon: Zap, titleKey: "instantDeliveryTitle", descriptionKey: "instantDeliveryDescription" },
  { icon: ShieldCheck, titleKey: "securePaymentsTitle", descriptionKey: "securePaymentsDescription" },
  { icon: Phone, titleKey: "keepNumberTitle", descriptionKey: "keepNumberDescription" },
  { icon: Headset, titleKey: "supportTitle", descriptionKey: "supportDescription" },
] as const;

/** Facts bar straight under the hero: what you get, in four short lines. */
export default function ValueProps() {
  const t = useTranslations("home.valueProps");

  return (
    <section className="border-b border-line bg-white">
      <div className="container-page grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:gap-x-8 sm:gap-y-6 sm:py-8 lg:grid-cols-4">
        {props.map((p) => (
          <div key={p.titleKey} className="flex items-start gap-3">
            <span className="hidden size-10 sm:flex shrink-0 items-center justify-center rounded-xl bg-orange/10 text-orange">
              <p.icon className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-ink">{t(p.titleKey)}</p>
              <p className="mt-0.5 hidden text-sm text-muted sm:block">{t(p.descriptionKey)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

"use client";

import Eyebrow from "@/components/ui/Eyebrow";

import { useTranslations } from "next-intl";
import { CalendarDays, Globe2, Radio, SignalHigh, Wifi } from "lucide-react";
import type { Plan } from "@/lib/types";
import { useNames } from "@/i18n/use-names";
import PlanCard from "./PlanCard";

export default function MultiPlansHero({
  eyebrow,
  title,
  subtitle,
  stats,
  plans,
  countriesIncluded,
  networks,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  stats: { label: string; value: string }[];
  plans: Plan[];
  countriesIncluded: string[];
  networks: string[];
}) {
  const t = useTranslations("coverage");
  const names = useNames();
  const statIcons = [Globe2, SignalHigh, Wifi, CalendarDays];

  return (
    <div>
      <section className="relative mx-auto mt-2 w-[calc(100%-1.5rem)] max-w-[84rem] overflow-hidden rounded-[2.5rem] sm:w-[calc(100%-3rem)] bg-ink">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(240,97,4,0.25),_transparent_60%)]" />
        <div className="container-page relative flex flex-col items-center gap-5 py-16 text-center sm:py-20">
          <Eyebrow tone="light">{eyebrow}</Eyebrow>
          <h1 className="max-w-2xl text-4xl font-light tracking-tight text-white sm:text-6xl">{title}</h1>
          <p className="max-w-lg text-white/70">{subtitle}</p>

          {/* Centred whatever the number of boxes (a 4-column grid left a 3-box row off-centre). */}
          <div className="mt-4 flex w-full flex-wrap justify-center gap-3">
            {stats.map((s, i) => {
              const Icon = statIcons[i % statIcons.length];
              return (
                <div key={s.label} className="w-[calc(50%-0.375rem)] rounded-2xl bg-white/5 px-4 py-5 text-center sm:w-44 sm:px-6">
                  <Icon className="mx-auto size-4 text-orange" />
                  <p className="mt-2 text-xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-white/50">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("dataOptions")}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-page">
          <h2 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-line bg-cream p-5">
              <p className="text-sm font-semibold text-ink">{t("countriesCovered", { count: countriesIncluded.length })}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{names.list(names.countryList(countriesIncluded))}</p>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-cream p-5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Radio className="size-4" /> {t("availableNetworks")}
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {networks.map((n) => (
                    <li key={n}>&bull; {n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { clsx } from "clsx";
import { LinkButton } from "@/components/ui/Button";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import ExplainerVideo from "./ExplainerVideo";

/** One editorial photo with a small label, no heavy overlay. */
function Moment({ src, alt, label, className, imgClass, delay = 0 }: { src: string; alt: string; label: string; className?: string; imgClass?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={className}>
      <figure className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream-soft shadow-lg">
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 33vw, 100vw" quality={90} className={clsx("object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]", imgClass)} />
        <figcaption className="absolute bottom-4 start-4 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-medium text-ink shadow-sm">{label}</figcaption>
      </figure>
    </Reveal>
  );
}

/** The explainer video in a dark panel, then "Made for every kind of trip" over three photos. */
export default function TravelMoments() {
  const t = useTranslations("homeRedesign");
  const tSteps = useTranslations("home.steps");
  const tAlt = useTranslations("imageAlt");
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  return (
    <>
      <section className="px-3 pt-16 sm:px-6 sm:pt-24">
        <div className="relative mx-auto max-w-[84rem] overflow-clip rounded-[2.5rem] bg-ink py-12 sm:py-20">
          {/* Two soft orange glows, so the dark panel isn't flat. */}
          <div aria-hidden className="pointer-events-none absolute -end-32 -top-32 size-[28rem] rounded-full bg-orange/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -start-24 size-[24rem] rounded-full bg-orange/15 blur-3xl" />
          <div className="container-page relative grid items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <Eyebrow tone="light">{t("videoEyebrow")}</Eyebrow>
              <h2 className="mt-4 text-4xl font-light tracking-tight text-white sm:text-5xl">{t.rich("videoTitle", { hl })}</h2>
              <p className="mt-4 max-w-md text-white/70">{t("videoSubtitle")}</p>
              <ol className="mt-7 space-y-3">
                {(["pickTitle", "scanTitle", "landTitle"] as const).map((key, i) => (
                  <li key={key} className="flex items-center gap-3 text-white">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange text-sm font-semibold">{i + 1}</span>
                    {tSteps(key)}
                  </li>
                ))}
              </ol>
              <LinkButton href="/esim-store" size="lg" className="mt-8">
                {t("headerCta")} <ArrowRight className="size-4 rtl:-scale-x-100" />
              </LinkButton>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-7">
              <div className="aspect-video rounded-[2.25rem] bg-white/10 p-2 shadow-[0_40px_80px_-30px_rgba(240,99,8,0.55)]">
                <ExplainerVideo />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Eyebrow>{t("tripsEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("momentsTitle", { hl })}</h2>
          <p className="mt-4 max-w-md text-ink/65">{t("momentsSubtitle")}</p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
          <Moment src="/home/solo-colosseum.webp" alt={tAlt("solo")} label={t("tripSolo")} className="md:mt-10" imgClass="object-[center_30%]" />
          <Moment src="/home/airport-departure.webp" alt={tAlt("onTheWay")} label={t("tripOnTheWay")} delay={120} imgClass="object-[center_25%]" />
          <Moment src="/home/santorini-arrival.webp" alt={tAlt("cultures")} label={t("tripCultures")} delay={240} className="md:mt-10" imgClass="object-[40%_center]" />
        </div>
      </section>
    </>
  );
}

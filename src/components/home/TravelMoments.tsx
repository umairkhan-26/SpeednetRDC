"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import ExplainerVideo from "./ExplainerVideo";

/** One editorial photo with a small label, no heavy overlay. */
function Moment({ src, alt, label, className, imgClass, sizes, delay = 0, labelTop = false }: { src: string; alt: string; label: string; className: string; imgClass?: string; sizes: string; delay?: number; labelTop?: boolean }) {
  return (
    <Reveal delay={delay} className={className}>
      <figure className="group relative h-full overflow-hidden rounded-[2rem] bg-cream-soft">
        <Image src={src} alt={alt} fill sizes={sizes} quality={90} className={clsx("object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]", imgClass)} />
        <figcaption className={clsx("absolute start-4 rounded-full", labelTop ? "top-4" : "bottom-4", "bg-white/95 px-3.5 py-1.5 text-sm font-medium text-ink")}>{label}</figcaption>
      </figure>
    </Reveal>
  );
}

/** "Made for every kind of trip": an asymmetric photo layout, different sizes and offsets per image. */
export default function TravelMoments() {
  const t = useTranslations("homeRedesign");
  const tAlt = useTranslations("imageAlt");
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  return (
    <section className="container-page py-16 sm:py-24">
      <div className="grid gap-5 md:grid-cols-12 md:gap-6">
        <Reveal className="md:col-span-5 md:self-center md:pb-10">
          <Eyebrow>{t("videoEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("videoTitle", { hl })}</h2>
          <p className="mt-4 max-w-sm text-ink/65">{t("videoSubtitle")}</p>
        </Reveal>
        <Reveal className="aspect-video md:col-span-7">
          <ExplainerVideo />
        </Reveal>

        <Reveal className="md:col-span-5 md:self-end md:pb-10">
          <Eyebrow>{t("tripsEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("momentsTitle", { hl })}</h2>
          <p className="mt-4 max-w-sm text-ink/65">{t("momentsSubtitle")}</p>
        </Reveal>
        <Moment src="/home/friends-santorini.webp" alt={tAlt("friends")} label={t("tripFriends")} className="aspect-[4/3] md:col-span-7" sizes="(min-width: 768px) 58vw, 100vw" />

        <Moment src="/home/solo-colosseum.webp" alt={tAlt("solo")} label={t("tripSolo")} className="aspect-[4/5] md:col-span-4 md:aspect-[3/4]" imgClass="object-[center_30%]" sizes="(min-width: 768px) 33vw, 100vw" />
        <Moment src="/home/airport-departure.webp" alt={tAlt("onTheWay")} label={t("tripOnTheWay")} delay={120} className="aspect-[4/5] md:col-span-5 md:mt-20 md:aspect-[4/5]" imgClass="object-[center_25%]" sizes="(min-width: 768px) 42vw, 100vw" />
        <Moment src="/home/santorini-arrival.webp" alt={tAlt("cultures")} label={t("tripCultures")} labelTop delay={240} className="aspect-[4/5] md:col-span-3 md:mt-40 md:aspect-[3/4]" imgClass="object-[40%_center]" sizes="(min-width: 768px) 25vw, 100vw" />
      </div>
    </section>
  );
}

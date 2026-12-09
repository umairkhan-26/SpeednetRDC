"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "@/components/ui/Reveal";

/** Photo card with a caption on a soft dark fade, for the travel-moments grid. */
function Moment({ src, alt, caption, className, sizes, imgClass = "" }: { src: string; alt: string; caption: string; className: string; sizes: string; imgClass?: string }) {
  return (
    <figure className={`group relative overflow-hidden rounded-3xl shadow-lg shadow-ink/10 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${imgClass} transition-transform duration-700 group-hover:scale-105`} />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/70 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-5 text-base font-medium leading-snug text-white sm:p-6 sm:text-lg">{caption}</figcaption>
    </figure>
  );
}

/** Photos of people travelling, Saily-style, so the page feels lived-in. */
export default function TravelMoments() {
  const t = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;

  return (
    <section className="container-page py-12 sm:py-16">
      <Reveal>
        <h2 className="mx-auto max-w-xl text-center text-3xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("momentsTitle", { hl })}</h2>
        <p className="mx-auto mt-4 max-w-md text-center text-sm text-muted">{t("momentsSubtitle")}</p>
      </Reveal>

      <div className="mt-12 grid auto-rows-[15rem] gap-4 sm:auto-rows-[17rem] md:grid-cols-4">
        <Reveal className="md:col-span-2 md:row-span-2">
          <Moment src="/home/group-selfie.webp" alt="" caption={t("momentFriends")} className="h-full" sizes="(min-width: 768px) 50vw, 100vw" />
        </Reveal>
        <Reveal delay={120} className="md:row-span-2">
          <Moment src="/home/plane-scarf.webp" alt="" imgClass="object-[53%_center]" caption={t("momentFlight")} className="h-full" sizes="(min-width: 768px) 25vw, 100vw" />
        </Reveal>
        <Reveal delay={240}>
          <Moment src="/home/hiker-lake.webp" alt="" imgClass="object-[30%_center]" caption={t("momentStreet")} className="h-full" sizes="(min-width: 768px) 25vw, 100vw" />
        </Reveal>
        <Reveal delay={360}>
          <Moment src="/home/aquarium-group.webp" alt="" imgClass="object-[70%_center]" caption={t("momentExplore")} className="h-full" sizes="(min-width: 768px) 25vw, 100vw" />
        </Reveal>
      </div>
    </section>
  );
}

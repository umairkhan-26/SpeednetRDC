"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { countries } from "@/data/countries";
import { useNames } from "@/i18n/use-names";
import Eyebrow from "@/components/ui/Eyebrow";
import Flag from "@/components/ui/Flag";
import Reveal from "@/components/ui/Reveal";
import Sphere from "@/components/ui/Sphere";

const ROWS = 3;
const PER_ROW = 12;

/** Coverage: a minimal globe and rows of flag pills drifting past, best sellers first. */
export default function GlobeMarquee({ bestSellers = [] }: { bestSellers?: string[] }) {
  const t = useTranslations("homeRedesign");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;
  const rank = (slug: string) => {
    const i = bestSellers.indexOf(slug);
    return i === -1 ? Infinity : i;
  };
  // Best sellers first, then the curated popular countries, then the rest.
  const list = [...countries]
    .sort((a, b) => rank(a.slug) - rank(b.slug) || Number(!!b.popular) - Number(!!a.popular))
    .slice(0, ROWS * PER_ROW);
  const rows = Array.from({ length: ROWS }, (_, r) => list.filter((_, i) => i % ROWS === r));

  return (
    <section className="overflow-hidden py-16 sm:py-28">
      <div className="container-page grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <Reveal>
          <Eyebrow>{t("coverageEyebrow")}</Eyebrow>
          <h2 className="mt-4 max-w-xl text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("globeTitle", { hl })}</h2>
          <p className="mt-4 max-w-md text-ink/65">{t("globeSubtitle")}</p>
        </Reveal>
        <Reveal delay={150} className="hidden md:block">
          <Sphere className="relative size-48 lg:size-56" />
        </Reveal>
      </div>

      <div className="mt-12 space-y-3 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, r) => (
          <div
            key={r}
            className="flex w-max gap-3 motion-safe:animate-[marquee_60s_linear_infinite] motion-reduce:flex-wrap"
            style={{ animationDirection: r % 2 ? "reverse" : "normal", animationDuration: `${55 + r * 10}s` }}
          >
            {[...row, ...row, ...row].map((c, i) => (
              <Link
                key={`${c.slug}-${i}`}
                href={`/destinations/${c.slug}`}
                className="flex shrink-0 items-center gap-2.5 rounded-full border border-transparent bg-panel px-4 py-2.5 text-sm font-medium text-ink shadow-[0_6px_20px_-14px_rgba(10,10,10,0.4)] transition-colors hover:border-orange/50 hover:text-orange"
              >
                <Flag iso={c.iso} className="h-4 w-6 rounded-[3px]" />
                {names.country(c)}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

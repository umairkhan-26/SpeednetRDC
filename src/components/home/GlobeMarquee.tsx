"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { countries } from "@/data/countries";
import { useNames } from "@/i18n/use-names";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import SignalBars from "@/components/ui/SignalBars";
import Sphere from "@/components/ui/Sphere";

const ROWS = 2;
const PER_ROW = 14;

/** Coverage: a minimal globe and destination names drifting past in large type. */
export default function GlobeMarquee() {
  const t = useTranslations("homeRedesign");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;
  // The most popular countries first, dealt out over the rows.
  const list = [...countries].filter((c) => c.popular).concat(countries.filter((c) => !c.popular)).slice(0, ROWS * PER_ROW);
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
          <Sphere className="relative size-56 lg:size-64" />
        </Reveal>
      </div>

      <div className="mt-14 space-y-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        {rows.map((row, r) => (
          <div
            key={r}
            className="flex w-max items-center motion-safe:animate-[marquee_80s_linear_infinite] motion-reduce:flex-wrap"
            style={{ animationDirection: r % 2 ? "reverse" : "normal", animationDuration: `${80 + r * 20}s` }}
          >
            {[...row, ...row, ...row].map((c, i) => (
              <span key={`${c.slug}-${i}`} className="flex shrink-0 items-center">
                <Link
                  href={`/destinations/${c.slug}`}
                  className="px-5 text-3xl font-light tracking-tight text-ink/25 transition-colors hover:text-orange sm:text-5xl"
                >
                  {names.country(c)}
                </Link>
                <SignalBars className="h-3 w-3.5 text-ink" barClassName="bg-orange/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

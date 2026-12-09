"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { countries } from "@/data/countries";
import { useNames } from "@/i18n/use-names";
import Flag from "@/components/ui/Flag";
import Reveal from "@/components/ui/Reveal";

const ROWS = 3;
const PER_ROW = 10;

export default function GlobeMarquee() {
  const t = useTranslations("homeRedesign");
  const names = useNames();
  const hl = (c: React.ReactNode) => <span className="font-medium text-orange">{c}</span>;
  // The most popular countries first, dealt out over the rows.
  const list = [...countries].filter((c) => c.popular).concat(countries.filter((c) => !c.popular)).slice(0, ROWS * PER_ROW);
  const rows = Array.from({ length: ROWS }, (_, r) => list.filter((_, i) => i % ROWS === r));

  return (
    <section className="py-12 sm:py-16">
      <Reveal className="container-page">
        <h2 className="max-w-lg text-3xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("globeTitle", { hl })}</h2>
        <p className="mt-3 max-w-md text-sm text-muted">{t("globeSubtitle")}</p>
      </Reveal>

      <div className="mt-8 space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        {rows.map((row, r) => (
          <div key={r} className="flex w-max gap-3 motion-safe:animate-[marquee_60s_linear_infinite] motion-reduce:flex-wrap" style={{ animationDirection: r % 2 ? "reverse" : "normal", animationDuration: `${50 + r * 10}s` }}>
            {[...row, ...row, ...row].map((c, i) => (
              <Link
                key={`${c.slug}-${i}`}
                href={`/destinations/${c.slug}`}
                className="flex shrink-0 items-center gap-2.5 rounded-full border border-white bg-white/80 px-4 py-2.5 text-sm font-medium text-ink shadow-sm transition-colors hover:border-orange/50 hover:text-orange"
              >
                <Flag iso={c.iso} className="h-4 w-6" />
                {names.country(c)}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

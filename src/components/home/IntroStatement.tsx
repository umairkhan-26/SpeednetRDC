import { getTranslations } from "next-intl/server";
import Reveal from "@/components/ui/Reveal";
import SignalBars from "@/components/ui/SignalBars";

/** Typography-only brand statement: no cards, no imagery, just the promise. */
export default async function IntroStatement() {
  const t = await getTranslations("homeRedesign");
  return (
    <section className="container-page py-16 sm:py-24">
      <Reveal className="mx-auto max-w-5xl">
        <SignalBars className="h-6 w-7 text-ink" />
        <p className="mt-8 text-3xl font-light leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-6xl">
          {t.rich("statement", { hl: (c) => <span className="text-orange">{c}</span> })}
        </p>
      </Reveal>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import SignalBars from "@/components/ui/SignalBars";

/** Closing call to action: big type on cream, the signal bars lighting up. */
export default async function CtaBand() {
  const t = await getTranslations("homeRedesign");
  return (
    <section className="container-page py-24 text-center sm:py-36">
      <Reveal>
        <SignalBars animate className="mx-auto h-10 w-12 text-ink" />
        <h2 className="mx-auto mt-10 max-w-4xl text-5xl font-light leading-[1.05] tracking-tight text-ink sm:text-7xl">
          {t.rich("ctaHeadline", { hl: (c) => <span className="block text-orange">{c}</span> })}
        </h2>
        <p className="mx-auto mt-6 max-w-md text-ink/65">{t("ctaSubtitle")}</p>
        <LinkButton href="/destinations" size="lg" className="mt-10">
          {t("ctaButton")} <ArrowRight className="size-4 rtl:-scale-x-100" />
        </LinkButton>
      </Reveal>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import DeviceCompatibilityChecker from "@/components/device-compat/DeviceCompatibilityChecker";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";

/** The real eSIM compatibility checker, right on the homepage, before people buy. */
export default async function CompatSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "homeRedesign" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;
  return (
    <section className="container-page py-16 sm:py-24">
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <Eyebrow>{t("compatEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("compatTitle", { hl })}</h2>
          <p className="mt-5 max-w-md text-ink/65">{t("compatText")}</p>
          <Link href="/physical-sim" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-orange">
            {tNav("physicalSim")} <ArrowRight className="size-3.5 rtl:-scale-x-100" />
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <DeviceCompatibilityChecker />
        </Reveal>
      </div>
    </section>
  );
}

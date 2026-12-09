import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import OrangeSky from "./OrangeSky";

export default async function CtaBand() {
  const t = await getTranslations("homeRedesign");
  const th = await getTranslations("home.hero");
  return (
    <section className="relative isolate overflow-hidden py-20 text-center sm:py-28">
      <OrangeSky />
      <Reveal className="container-page">
        <h2 className="mx-auto max-w-2xl text-4xl font-light tracking-tight text-white sm:text-6xl">{t("ctaTitle")}</h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-white/85">{t("ctaSubtitle")}</p>
        <Link
          href="/esim-store"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-orange shadow-lg shadow-[#a33a00]/30 transition-transform hover:-translate-y-0.5"
        >
          {th("explorePlans")} <ArrowRight className="size-4 rtl:-scale-x-100" />
        </Link>
      </Reveal>
    </section>
  );
}

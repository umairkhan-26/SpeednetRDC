import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/Button";

export default async function CtaBand() {
  const t = await getTranslations("homeRedesign");
  const th = await getTranslations("home.hero");
  return (
    <section className="bg-gradient-to-b from-cream via-orange/20 to-orange/35 py-16 text-center sm:py-24">
      <div className="container-page">
        <h2 className="mx-auto max-w-xl text-3xl font-light tracking-tight text-ink sm:text-5xl">{t("ctaTitle")}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink/70">{t("ctaSubtitle")}</p>
        <div className="mt-7">
          <LinkButton href="/esim-store" size="lg">{th("explorePlans")}</LinkButton>
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import Reveal from "@/components/ui/Reveal";

export default async function IntroStatement() {
  const t = await getTranslations("homeRedesign");
  return (
    <section className="container-page py-16 text-center sm:py-24">
      <Reveal>
      <p className="mx-auto max-w-4xl text-3xl font-light leading-snug tracking-tight text-ink sm:text-5xl">
        {t.rich("introLead", { hl: (c) => <span className="font-medium text-orange">{c}</span> })}
      </p>
      </Reveal>
    </section>
  );
}

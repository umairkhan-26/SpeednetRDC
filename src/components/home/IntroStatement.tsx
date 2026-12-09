import { getTranslations } from "next-intl/server";

export default async function IntroStatement() {
  const t = await getTranslations("homeRedesign");
  return (
    <section className="container-page py-16 text-center sm:py-24">
      <p className="mx-auto max-w-4xl text-2xl font-light leading-snug text-ink sm:text-4xl">
        {t.rich("introLead", { hl: (c) => <span className="font-medium text-orange">{c}</span> })}
      </p>
    </section>
  );
}

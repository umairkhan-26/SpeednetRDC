import { getTranslations } from "next-intl/server";
import { Mail } from "lucide-react";
import { BRAND_COLORS, BrandMark } from "@/components/ui/BrandLogos";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { SOCIAL_LINKS, SUPPORT_EMAIL, SUPPORT_PHONE, supportWhatsappUrl } from "@/lib/contact";
import SocialIcon from "@/components/layout/SocialIcon";
import Eyebrow from "@/components/ui/Eyebrow";
import PaymentBadges from "@/components/ui/PaymentBadges";
import Reveal from "@/components/ui/Reveal";

const card = "rounded-[2rem] bg-panel p-7";

/** "A real team, easy to reach": who runs the shop, how to reach a person, how payment is protected. */
export default async function RealTeam({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "homeRedesign" });
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;

  return (
    <section className="container-page py-16 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <Eyebrow>{t("realEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{t.rich("realTitle", { hl })}</h2>
          <p className="mt-5 max-w-md text-ink/65">{t("realText")}</p>

          <p className="mt-8 text-sm font-medium text-ink">{t("followUs")}</p>
          <div className="mt-3 flex gap-2">
            {SOCIAL_LINKS.map(({ network, href }) => (
              <a
                key={network}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={network}
                className="flex size-11 items-center justify-center rounded-full bg-panel text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <SocialIcon network={network} className="size-5" />
              </a>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          <Reveal>
            <a href={supportWhatsappUrl("Hello SpeedNetRDC")} target="_blank" rel="noopener noreferrer" className={`group block h-full ${card} transition-colors hover:bg-ink`}>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#25D366] text-white">
                <WhatsAppIcon className="size-6" />
              </span>
              <p className="mt-8 text-sm text-ink/55 group-hover:text-white/60">{t("contactWhatsapp")}</p>
              <p dir="ltr" className="mt-1 text-xl font-medium text-ink group-hover:text-white">{SUPPORT_PHONE}</p>
            </a>
          </Reveal>
          <Reveal delay={100}>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`group block h-full ${card} transition-colors hover:bg-ink`}>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-white">
                <Mail className="size-5" />
              </span>
              <p className="mt-8 text-sm text-ink/55 group-hover:text-white/60">{t("contactEmail")}</p>
              <p className="mt-1 text-lg font-medium sm:text-base xl:text-lg text-ink group-hover:text-white">{SUPPORT_EMAIL}</p>
            </a>
          </Reveal>
          <Reveal delay={200} className="sm:col-span-2">
            <div className={`${card} flex flex-col gap-6`}>
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: BRAND_COLORS.stripe }}>
                  <BrandMark name="stripe" color="#fff" className="size-5" />
                </span>
                <div>
                  <p className="text-lg font-medium text-ink">{t("payTitle")}</p>
                  <p className="mt-1 max-w-md text-sm text-ink/65">{t("payText")}</p>
                </div>
              </div>
              <PaymentBadges className="sm:ps-15" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

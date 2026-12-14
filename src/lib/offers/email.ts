import { getTranslations } from "next-intl/server";
import { layout, plain, type EmailContent } from "@/lib/email/templates";
import { textDirection } from "@/i18n/routing";
import { COMPANY } from "@/lib/legal";
import { planHref } from "@/lib/plan-href";
import { SITE_URL } from "@/lib/site";
import type { Plan } from "@/lib/types";
import { offerToken } from "./tokens";

/** Who sends it, as commercial emails must say. */
const sender = () => `${COMPANY.legalName} · ${COMPANY.address}`;

export async function confirmationEmail(id: number, locale: string): Promise<EmailContent | null> {
  const token = offerToken("confirm", id);
  if (!token) return null;
  const t = await getTranslations({ locale, namespace: "offers.email" });
  const url = `${SITE_URL}/${locale}/offers/${token}`;
  return {
    subject: t("subject"),
    html: layout({ heading: t("subject"), paragraphs: [t("body")], button: { label: t("button"), url }, footnote: `${t("ignore")} ${sender()}`, dir: textDirection(locale) }),
    text: plain([t("body"), `${t("button")}: ${url}`, t("ignore"), sender()]),
  };
}

/** The admin's own words, with a button to the store and a link to stop. */
export async function offerEmail(
  id: number,
  locale: string,
  offer: { subject: string; message: string; code: string | null }
): Promise<(EmailContent & { stopUrl: string }) | null> {
  const token = offerToken("stop", id);
  if (!token) return null;
  const t = await getTranslations({ locale, namespace: "offers.email" });
  const stopUrl = `${SITE_URL}/${locale}/offers/${token}`;
  const url = `${SITE_URL}/${locale}/esim-store`;
  const paragraphs = [...offer.message.split(/\r?\n\r?\n/).filter(Boolean), ...(offer.code ? [t("code", { code: offer.code })] : [])];
  return {
    subject: offer.subject,
    html: layout({
      heading: offer.subject,
      paragraphs,
      button: { label: t("shop"), url },
      footnote: `${t("why")} ${sender()}`,
      footerLink: { label: t("stop"), url: stopUrl },
      dir: textDirection(locale),
    }),
    text: plain([...paragraphs, `${t("shop")}: ${url}`, t("why"), `${t("stop")}: ${stopUrl}`, sender()]),
    stopUrl,
  };
}

/** The automatic offer, in the subscriber's language. */
export async function autoOfferEmail(
  id: number,
  locale: string,
  offer: { code: string; percent: number; expiresOn: string; plan: Plan | null }
): Promise<(EmailContent & { stopUrl: string }) | null> {
  const token = offerToken("stop", id);
  if (!token) return null;
  const t = await getTranslations({ locale, namespace: "offers.email" });
  const stopUrl = `${SITE_URL}/${locale}/offers/${token}`;
  const url = `${SITE_URL}/${locale}${offer.plan ? planHref(offer.plan) : "/esim-store"}`;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${offer.expiresOn}T00:00:00Z`));
  const subject = t("autoSubject", { percent: offer.percent });
  const paragraphs = [
    offer.plan ? t("autoPlan", { plan: offer.plan.name, percent: offer.percent }) : t("autoGeneral", { percent: offer.percent }),
    t("autoTerms", { code: offer.code, date }),
  ];
  const button = offer.plan ? t("autoButton") : t("shop");
  return {
    subject,
    html: layout({
      heading: subject,
      paragraphs,
      button: { label: button, url },
      footnote: `${t("why")} ${sender()}`,
      footerLink: { label: t("stop"), url: stopUrl },
      dir: textDirection(locale),
    }),
    text: plain([...paragraphs, `${button}: ${url}`, t("why"), `${t("stop")}: ${stopUrl}`, sender()]),
    stopUrl,
  };
}

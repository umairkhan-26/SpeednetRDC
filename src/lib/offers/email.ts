import { getTranslations } from "next-intl/server";
import { layout, plain, type EmailContent } from "@/lib/email/templates";
import { textDirection } from "@/i18n/routing";
import { COMPANY } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";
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

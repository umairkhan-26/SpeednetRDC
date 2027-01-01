// Email content: every message has an HTML and a plain-text version.
// Interpolated values are always HTML-escaped. Plain tables and inline
// styles only, for email-client compatibility. Customer emails come in the
// customer's language (words in order-texts.ts); staff emails are in English.

import { formatTag, textDirection, type AppLocale } from "@/i18n/routing";
import { ORDER_TEXTS } from "./order-texts";
import { SITE_URL } from "@/lib/site";

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

interface EmailSection {
  title: string;
  /** A plain sentence under the title. */
  text?: string;
  /** Numbered steps, shown as a list. */
  steps?: string[];
  /** A link under the text. */
  link?: { label: string; url: string };
  /** Several links, one per line. */
  links?: { label: string; url: string }[];
}

export function layout(opts: {
  heading: string;
  paragraphs: string[];
  sections?: EmailSection[];
  button?: { label: string; url: string };
  /** An outlined button under the main one. */
  secondButton?: { label: string; url: string };
  /** Leave out the "copy this link" line under the button. */
  hideLinkText?: boolean;
  /** That line in the customer's language; English when left out. */
  copyLinkText?: string;
  footnote?: string;
  /** A small link at the very end (e.g. to stop these emails). */
  footerLink?: { label: string; url: string };
  /** "rtl" for Arabic. */
  dir?: "ltr" | "rtl";
}): string {
  const paragraphs = opts.paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#0a0a0a;">${escapeHtml(p)}</p>`)
    .join("");
  const sections = (opts.sections ?? [])
    .map((sec) => {
      const text = sec.text ? `<p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#0a0a0a;">${escapeHtml(sec.text)}</p>` : "";
      const steps = sec.steps?.length
        ? `<ol style="margin:0;padding-${opts.dir === "rtl" ? "right" : "left"}:20px;font-size:14px;line-height:1.6;color:#0a0a0a;">${sec.steps.map((x) => `<li style="margin:0 0 4px;">${escapeHtml(x)}</li>`).join("")}</ol>`
        : "";
      const link = sec.link
        ? `<p style="margin:0;font-size:14px;"><a href="${escapeHtml(sec.link.url)}" style="color:#f06104;font-weight:600;">${escapeHtml(sec.link.label)}</a></p>`
        : "";
      const links = (sec.links ?? [])
        .map((l) => `<p style="margin:0 0 6px;font-size:14px;"><a href="${escapeHtml(l.url)}" style="color:#f06104;font-weight:600;">${escapeHtml(l.label)}</a></p>`)
        .join("");
      return `<div style="margin:0 0 16px;padding:14px 16px;background:#fcf0e6;border-radius:12px;"><p style="margin:0 0 6px;font-size:14px;font-weight:700;color:#0a0a0a;">${escapeHtml(sec.title)}</p>${text}${steps}${link}${links}</div>`;
    })
    .join("");
  const linkText =
    opts.button && !opts.hideLinkText
      ? `<p style="margin:0 0 16px;font-size:12px;line-height:1.5;color:#6b6b6b;">${escapeHtml(opts.copyLinkText ?? ORDER_TEXTS.en.copyLink)}<br><span style="word-break:break-all;">${escapeHtml(opts.button.url)}</span></p>`
      : "";
  const button = opts.button
    ? `<p style="margin:24px 0;"><a href="${escapeHtml(opts.button.url)}" style="display:inline-block;background:#f06104;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:999px;">${escapeHtml(opts.button.label)}</a></p>
       ${linkText}`
    : "";
  const secondButton = opts.secondButton
    ? `<p style="margin:0 0 24px;"><a href="${escapeHtml(opts.secondButton.url)}" style="display:inline-block;border:2px solid #f06104;color:#f06104;text-decoration:none;font-weight:600;font-size:15px;padding:10px 20px;border-radius:999px;">${escapeHtml(opts.secondButton.label)}</a></p>`
    : "";
  const footerLink = opts.footerLink
    ? `<p style="margin:12px 0 0;font-size:12px;"><a href="${escapeHtml(opts.footerLink.url)}" style="color:#6b6b6b;">${escapeHtml(opts.footerLink.label)}</a></p>`
    : "";
  const footnote = opts.footnote
    ? `<p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#6b6b6b;">${escapeHtml(opts.footnote)}</p>`
    : "";
  const dir = opts.dir === "rtl" ? ' dir="rtl"' : "";
  return `<!doctype html><html${dir}><body${dir} style="margin:0;padding:0;background:#fcf0e6;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fcf0e6;padding:32px 16px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px;">
<tr><td>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="padding:${opts.dir === "rtl" ? "0 0 0 10px" : "0 10px 0 0"};vertical-align:middle;"><img src="${SITE_URL}/email/logo-mark.png" width="40" height="40" alt="" style="display:block;border:0;width:40px;height:40px;"></td><td style="vertical-align:middle;font-size:18px;font-weight:700;color:#0a0a0a;">SpeedNet<span style="color:#f06104;">RDC</span></td></tr></table>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0a0a0a;">${escapeHtml(opts.heading)}</h1>
${paragraphs}${sections}${button}${secondButton}${footnote}${footerLink}
</td></tr></table></td></tr></table></body></html>`;
}

export function plain(lines: (string | false | null | undefined)[]): string {
  return lines.filter(Boolean).join("\n\n") + "\n\n— SpeedNetRDC\n";
}

export interface EmailRewards {
  /** Coins this order earned (0: only the invite is mentioned). */
  coins: number;
  inviteUrl: string;
}

/** An amount in euros for a number of coins (100 coins = €1). */
const coinValue = (coins: number, locale: AppLocale) => new Intl.NumberFormat(formatTag(locale), { style: "currency", currency: "EUR" }).format(coins / 100);

function rewardsText(r: EmailRewards, locale: AppLocale): string {
  const t = ORDER_TEXTS[locale].rewards;
  return r.coins > 0 ? `${t.earned(r.coins, coinValue(r.coins, locale))} ${t.invite}` : t.invite;
}

const rewardsSections = (r: EmailRewards | undefined, locale: AppLocale): EmailSection[] =>
  r ? [{ title: "SpeedNet Coins", text: rewardsText(r, locale), link: { label: ORDER_TEXTS[locale].rewards.inviteLink, url: r.inviteUrl } }] : [];

const rewardsPlain = (r: EmailRewards | undefined, locale: AppLocale) => r && `${rewardsText(r, locale)}\n${ORDER_TEXTS[locale].rewards.inviteLink}: ${r.inviteUrl}`;

export function referralOrderedEmail(opts: { locale: AppLocale; coins: number; accountUrl: string }): EmailContent {
  const t = ORDER_TEXTS[opts.locale];
  const intro = t.referral.body(opts.coins, coinValue(opts.coins, opts.locale));
  return {
    subject: t.referral.subject,
    html: layout({ dir: textDirection(opts.locale), heading: t.referral.heading, paragraphs: [intro], button: { label: t.referral.button, url: opts.accountUrl }, copyLinkText: t.copyLink }),
    text: plain([intro, `${t.referral.button}: ${opts.accountUrl}`]),
  };
}

export function orderReadyEmail(opts: {
  locale: AppLocale;
  /** Set only when rewards are on. */
  rewards?: EmailRewards;
  customerName: string;
  planName: string;
  orderNumber: number;
  orderUrl: string;
  /** Where "Report a problem" lives (the customer account's support section). */
  reportProblemUrl?: string;
  /** Every place the plan works in, as one list in the customer's language. Left out when unknown. */
  covered?: { count: number; names: string };
  /** Set when the customer gave the checkout's withdrawal-right consent: confirmed here, as EU law requires. */
  withdrawalConsentAt?: string | null;
}): EmailContent {
  const texts = ORDER_TEXTS[opts.locale];
  const t = texts.ready;
  const order = `ORD-${opts.orderNumber}`;
  const intro = t.intro(opts.customerName, opts.planName, order);
  const { covered } = opts;
  const where: EmailSection | undefined = covered
    ? {
        title: t.whereTitle,
        text: covered.count === 1 ? t.whereOne(covered.names) : t.whereMany(covered.count, covered.names),
      }
    : undefined;
  const consent = opts.withdrawalConsentAt ? t.consent : undefined;
  const footnote = consent ? `${t.warn} ${consent}` : t.warn;
  const sections: EmailSection[] = [
    ...(where ? [where] : []),
    { title: t.noInternetTitle, steps: t.noInternet },
    { title: t.keepTitle, text: t.keep },
    ...(opts.reportProblemUrl ? [{ title: t.reportTitle, text: t.report, link: { label: t.reportTitle, url: opts.reportProblemUrl } }] : []),
    ...rewardsSections(opts.rewards, opts.locale),
  ];
  return {
    subject: t.subject(order),
    html: layout({
      dir: textDirection(opts.locale),
      heading: t.heading,
      paragraphs: [intro, t.how],
      sections,
      button: { label: t.button, url: opts.orderUrl },
      copyLinkText: texts.copyLink,
      footnote,
    }),
    text: plain([
      intro,
      t.how,
      `${t.button}: ${opts.orderUrl}`,
      where && `${where.title}\n${where.text}`,
      `${t.noInternetTitle}\n${t.noInternet.map((x, i) => `${i + 1}. ${x}`).join("\n")}`,
      t.keep,
      opts.reportProblemUrl && `${t.report}\n${t.reportTitle}: ${opts.reportProblemUrl}`,
      rewardsPlain(opts.rewards, opts.locale),
      t.warn,
      consent,
    ]),
  };
}

export function customerLoginEmail(opts: { locale: AppLocale; url: string }): EmailContent {
  const { login: t, copyLink } = ORDER_TEXTS[opts.locale];
  return {
    subject: t.subject,
    html: layout({ dir: textDirection(opts.locale), heading: t.heading, paragraphs: [t.body], button: { label: t.button, url: opts.url }, copyLinkText: copyLink, footnote: t.ignore }),
    text: plain([t.body, `${t.button}: ${opts.url}`, t.ignore]),
  };
}

export function staffInviteEmail(opts: { name: string; inviterName: string; role: "admin" | "staff"; url: string }): EmailContent {
  const intro = `Hi ${opts.name}, ${opts.inviterName} has invited you to the SpeedNetRDC ${opts.role === "admin" ? "admin panel" : "staff portal"}.`;
  const next = "Use the button below to choose your password and sign in. The link works once and expires in 24 hours.";
  const ignore = "If you weren't expecting this invitation, you can ignore this email.";
  return {
    subject: "You've been invited to SpeedNetRDC",
    html: layout({ heading: "You're invited", paragraphs: [intro, next], button: { label: "Set my password", url: opts.url }, footnote: ignore }),
    text: plain([intro, next, `Set your password: ${opts.url}`, ignore]),
  };
}

export function passwordResetEmail(opts: { url: string }): EmailContent {
  const intro = "Someone (hopefully you) asked to reset the password for your SpeedNetRDC team account.";
  const next = "Use the button below to choose a new one. The link works once and expires in 1 hour.";
  const ignore = "If you didn't ask for this, ignore this email — your password stays the same.";
  return {
    subject: "Reset your SpeedNetRDC password",
    html: layout({ heading: "Reset your password", paragraphs: [intro, next], button: { label: "Choose a new password", url: opts.url }, footnote: ignore }),
    text: plain([intro, next, `Reset your password: ${opts.url}`, ignore]),
  };
}

export function emailChangeConfirmEmail(opts: { url: string; newEmail: string }): EmailContent {
  const intro = `Confirm that you want to use ${opts.newEmail} for your SpeedNetRDC team account.`;
  const next = "Your email only changes once you open this link. It works once and expires in 24 hours.";
  const ignore = "If you didn't ask for this, ignore this email and nothing will change.";
  return {
    subject: "Confirm your new SpeedNetRDC email address",
    html: layout({ heading: "Confirm your new email", paragraphs: [intro, next], button: { label: "Confirm this address", url: opts.url }, footnote: ignore }),
    text: plain([intro, next, `Confirm: ${opts.url}`, ignore]),
  };
}

export function emailChangedNoticeEmail(opts: { newEmail: string }): EmailContent {
  const intro = `The email address for your SpeedNetRDC team account was just changed to ${opts.newEmail}. You won't receive account emails at this address anymore.`;
  const warn = "If you didn't make this change, contact another SpeedNetRDC admin immediately — your account may be compromised.";
  return {
    subject: "Your SpeedNetRDC email address was changed",
    html: layout({ heading: "Your email address was changed", paragraphs: [intro, warn] }),
    text: plain([intro, warn]),
  };
}

export function passwordChangedNoticeEmail(): EmailContent {
  const intro = "The password for your SpeedNetRDC team account was just changed, and you were signed out on your other devices.";
  const warn = "If you didn't make this change, reset your password from the sign-in page and tell another admin right away.";
  return {
    subject: "Your SpeedNetRDC password was changed",
    html: layout({ heading: "Your password was changed", paragraphs: [intro, warn] }),
    text: plain([intro, warn]),
  };
}

// --- Physical SIM cards and top-ups ------------------------------------------

export function simOnItsWayEmail(opts: {
  locale: AppLocale;
  rewards?: EmailRewards;
  customerName: string;
  orderNumber: number;
  orderUrl: string;
  returnsText: string;
}): EmailContent {
  const { simPreparing: t, viewOrder, copyLink } = ORDER_TEXTS[opts.locale];
  const order = `ORD-${opts.orderNumber}`;
  const intro = t.intro(opts.customerName, order);
  return {
    subject: t.subject(order),
    html: layout({
      dir: textDirection(opts.locale),
      heading: t.heading,
      paragraphs: [intro, t.when, t.next],
      sections: rewardsSections(opts.rewards, opts.locale),
      button: { label: viewOrder, url: opts.orderUrl },
      copyLinkText: copyLink,
      footnote: opts.returnsText,
    }),
    text: plain([intro, t.when, t.next, `${viewOrder}: ${opts.orderUrl}`, rewardsPlain(opts.rewards, opts.locale), opts.returnsText]),
  };
}

export function simShippedEmail(opts: { locale: AppLocale; customerName: string; orderNumber: number; orderUrl: string; trackingNumber: string | null }): EmailContent {
  const { simShipped: t, viewOrder, copyLink } = ORDER_TEXTS[opts.locale];
  const order = `ORD-${opts.orderNumber}`;
  const paragraphs = [t.intro(opts.customerName, order), ...(opts.trackingNumber ? [t.tracking(opts.trackingNumber)] : []), t.next];
  return {
    subject: t.subject(order),
    html: layout({ dir: textDirection(opts.locale), heading: t.heading, paragraphs, button: { label: viewOrder, url: opts.orderUrl }, copyLinkText: copyLink }),
    text: plain([...paragraphs, `${viewOrder}: ${opts.orderUrl}`]),
  };
}

export function topUpReadyEmail(opts: {
  locale: AppLocale;
  rewards?: EmailRewards;
  customerName: string;
  planName: string;
  orderNumber: number;
  simEnding: string;
  orderUrl: string;
  startWindowText: string;
  withdrawalConsentAt?: string | null;
}): EmailContent {
  const { topUp: t, viewOrder, copyLink } = ORDER_TEXTS[opts.locale];
  const order = `ORD-${opts.orderNumber}`;
  const intro = t.intro(opts.customerName, opts.planName, order, opts.simEnding);
  const how = t.how(opts.startWindowText);
  const consent = opts.withdrawalConsentAt ? t.consent : undefined;
  return {
    subject: t.subject(order),
    html: layout({
      dir: textDirection(opts.locale),
      heading: t.heading,
      paragraphs: [intro, how],
      sections: rewardsSections(opts.rewards, opts.locale),
      button: { label: viewOrder, url: opts.orderUrl },
      copyLinkText: copyLink,
      footnote: consent,
    }),
    text: plain([intro, how, `${viewOrder}: ${opts.orderUrl}`, rewardsPlain(opts.rewards, opts.locale), consent]),
  };
}

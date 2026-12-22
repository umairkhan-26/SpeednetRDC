import { hasLocale } from "next-intl";
import { routing, textDirection, type AppLocale } from "@/i18n/routing";
import { SUPPORT_EMAIL, supportWhatsappUrl } from "@/lib/contact";
import { layout, plain, type EmailContent } from "@/lib/email/templates";

// Emails an admin sends by hand from the Reviews page (and from the SIMs page
// for a SIM seen outside its plan's coverage). The "any issues?" email is
// ready in every language, picked from the order's language. Nothing else is
// in it: no mention of where the SIM was used, only the ways to reach us.

interface IssuesTexts {
  subject: (product: string) => string;
  heading: (product: string) => string;
  hi: (name: string) => string;
  body: (plan: string, order: string) => string;
  support: string;
  whatsapp: string;
  footnote: (email: string) => string;
}

const ISSUES: Record<AppLocale, IssuesTexts> = {
  en: {
    subject: (p) => `Any issues with your SpeedNetRDC ${p}?`,
    heading: (p) => `Are you having any issues with your ${p}?`,
    hi: (n) => `Hi ${n},`,
    body: (plan, order) => `we are checking in on your order ${order} (${plan}). If anything is not working, we are here to help: reach us through support or chat with us on WhatsApp.`,
    support: "Contact support",
    whatsapp: "Chat on WhatsApp",
    footnote: (e) => `You can also reply to this email or write to ${e}.`,
  },
  fr: {
    subject: (p) => `Un souci avec votre ${p} SpeedNetRDC ?`,
    heading: (p) => `Rencontrez-vous un problème avec votre ${p} ?`,
    hi: (n) => `Bonjour ${n},`,
    body: (plan, order) => `nous prenons des nouvelles de votre commande ${order} (${plan}). Si quelque chose ne fonctionne pas, nous sommes là pour vous aider : contactez le support ou écrivez-nous sur WhatsApp.`,
    support: "Contacter le support",
    whatsapp: "Discuter sur WhatsApp",
    footnote: (e) => `Vous pouvez aussi répondre à cet e-mail ou écrire à ${e}.`,
  },
  es: {
    subject: (p) => `¿Algún problema con tu ${p} de SpeedNetRDC?`,
    heading: (p) => `¿Tienes algún problema con tu ${p}?`,
    hi: (n) => `Hola ${n},`,
    body: (plan, order) => `queremos saber cómo va tu pedido ${order} (${plan}). Si algo no funciona, estamos para ayudarte: contacta con soporte o escríbenos por WhatsApp.`,
    support: "Contactar con soporte",
    whatsapp: "Chatear por WhatsApp",
    footnote: (e) => `También puedes responder a este correo o escribir a ${e}.`,
  },
  pt: {
    subject: (p) => `Algum problema com o seu ${p} SpeedNetRDC?`,
    heading: (p) => `Está a ter algum problema com o seu ${p}?`,
    hi: (n) => `Olá ${n},`,
    body: (plan, order) => `queremos saber como está a correr a sua encomenda ${order} (${plan}). Se algo não funcionar, estamos aqui para ajudar: contacte o suporte ou fale connosco no WhatsApp.`,
    support: "Contactar o suporte",
    whatsapp: "Conversar no WhatsApp",
    footnote: (e) => `Também pode responder a este e-mail ou escrever para ${e}.`,
  },
  nl: {
    subject: (p) => `Problemen met je SpeedNetRDC ${p}?`,
    heading: (p) => `Heb je problemen met je ${p}?`,
    hi: (n) => `Hallo ${n},`,
    body: (plan, order) => `we informeren even hoe het gaat met je bestelling ${order} (${plan}). Werkt er iets niet, dan helpen we je graag: neem contact op met support of chat met ons via WhatsApp.`,
    support: "Contact met support",
    whatsapp: "Chat via WhatsApp",
    footnote: (e) => `Je kunt ook antwoorden op deze e-mail of mailen naar ${e}.`,
  },
  de: {
    subject: (p) => `Probleme mit Ihrer SpeedNetRDC ${p}?`,
    heading: (p) => `Haben Sie Probleme mit Ihrer ${p}?`,
    hi: (n) => `Hallo ${n},`,
    body: (plan, order) => `wir erkundigen uns, wie es mit Ihrer Bestellung ${order} (${plan}) läuft. Wenn etwas nicht funktioniert, helfen wir Ihnen gern: Kontaktieren Sie den Support oder schreiben Sie uns über WhatsApp.`,
    support: "Support kontaktieren",
    whatsapp: "Per WhatsApp chatten",
    footnote: (e) => `Sie können auch auf diese E-Mail antworten oder an ${e} schreiben.`,
  },
  it: {
    subject: (p) => `Problemi con la tua ${p} SpeedNetRDC?`,
    heading: (p) => `Hai qualche problema con la tua ${p}?`,
    hi: (n) => `Ciao ${n},`,
    body: (plan, order) => `volevamo sapere come sta andando il tuo ordine ${order} (${plan}). Se qualcosa non funziona, siamo qui per aiutarti: contatta l’assistenza o scrivici su WhatsApp.`,
    support: "Contatta l’assistenza",
    whatsapp: "Scrivici su WhatsApp",
    footnote: (e) => `Puoi anche rispondere a questa email o scrivere a ${e}.`,
  },
  ar: {
    subject: (p) => `هل تواجه مشكلة مع ${p} من SpeedNetRDC؟`,
    heading: (p) => `هل تواجه أي مشكلة مع ${p}؟`,
    hi: (n) => `مرحباً ${n}،`,
    body: (plan, order) => `نطمئن على طلبك ${order} (${plan}). إذا كان هناك ما لا يعمل فنحن هنا لمساعدتك: تواصل مع الدعم أو راسلنا عبر واتساب.`,
    support: "تواصل مع الدعم",
    whatsapp: "تحدث معنا على واتساب",
    footnote: (e) => `يمكنك أيضاً الرد على هذه الرسالة أو مراسلتنا على ${e}.`,
  },
  zh: {
    subject: (p) => `您的 SpeedNetRDC ${p} 使用有问题吗？`,
    heading: (p) => `您的 ${p} 遇到问题了吗？`,
    hi: (n) => `${n}，您好：`,
    body: (plan, order) => `我们想了解您的订单 ${order}（${plan}）使用得如何。如有任何无法使用的情况，我们随时为您提供帮助：请联系客服，或通过 WhatsApp 与我们聊天。`,
    support: "联系客服",
    whatsapp: "通过 WhatsApp 聊天",
    footnote: (e) => `您也可以直接回复此邮件，或写信至 ${e}。`,
  },
  ja: {
    subject: (p) => `SpeedNetRDCの${p}に問題はありませんか？`,
    heading: (p) => `${p}に問題はありませんか？`,
    hi: (n) => `${n}様`,
    body: (plan, order) => `ご注文 ${order}（${plan}）の状況を確認させてください。うまく使えない点がありましたら、サポートへのお問い合わせか、WhatsAppでご連絡ください。`,
    support: "サポートに問い合わせる",
    whatsapp: "WhatsAppでチャットする",
    footnote: (e) => `このメールへの返信、または ${e} までご連絡いただくこともできます。`,
  },
  ko: {
    subject: (p) => `SpeedNetRDC ${p}에 문제가 있으신가요?`,
    heading: (p) => `${p} 사용에 문제가 있으신가요?`,
    hi: (n) => `${n}님, 안녕하세요.`,
    body: (plan, order) => `주문 ${order}(${plan})은 잘 사용하고 계신가요? 작동하지 않는 부분이 있다면 도와 드리겠습니다. 고객지원에 문의하시거나 WhatsApp으로 채팅해 주세요.`,
    support: "고객지원 문의",
    whatsapp: "WhatsApp으로 채팅",
    footnote: (e) => `이 이메일에 회신하거나 ${e}(으)로 문의하셔도 됩니다.`,
  },
};

const asLocale = (value: string | null): AppLocale => (hasLocale(routing.locales, value) ? value : routing.defaultLocale);

/** "Are you having any issues?": support link and WhatsApp, nothing else. */
export function issuesEmail(opts: { locale: string | null; customerName: string; planName: string; orderNumber: number; isSimCard: boolean; supportUrl: string }): EmailContent {
  const locale = asLocale(opts.locale);
  const t = ISSUES[locale];
  const product = opts.isSimCard ? "SIM" : "eSIM";
  const order = `ORD-${opts.orderNumber}`;
  const greeting = t.hi(opts.customerName);
  const body = t.body(opts.planName, order);
  const whatsapp = supportWhatsappUrl(`SpeedNetRDC ${order}`);
  const foot = t.footnote(SUPPORT_EMAIL);
  return {
    subject: t.subject(product),
    html: layout({
      dir: textDirection(locale),
      heading: t.heading(product),
      paragraphs: [`${greeting} ${body}`],
      button: { label: t.support, url: opts.supportUrl },
      secondButton: { label: t.whatsapp, url: whatsapp },
      hideLinkText: true,
      footnote: foot,
    }),
    text: plain([`${greeting} ${body}`, `${t.support}: ${opts.supportUrl}`, `${t.whatsapp}: ${whatsapp}`, foot]),
  };
}

/** An email the admin wrote: sent exactly as typed (no machine translation), in the same frame as our other emails. */
export function customEmail(opts: { locale: string | null; customerName: string; subject: string; message: string }): EmailContent {
  const locale = asLocale(opts.locale);
  const paragraphs = opts.message
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    subject: opts.subject,
    html: layout({
      dir: textDirection(locale),
      heading: opts.subject,
      paragraphs: [opts.customerName ? `${opts.customerName},` : "", ...paragraphs].filter(Boolean),
    }),
    text: plain(paragraphs),
  };
}

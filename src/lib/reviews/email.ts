import { hasLocale } from "next-intl";
import { routing, textDirection, type AppLocale } from "@/i18n/routing";
import { layout, plain, type EmailContent } from "@/lib/email/templates";

// The email that asks a customer for a review (and one reminder a few days
// later), in the language they bought in. Everyone gets the same two links whatever their experience:
// nothing is offered in exchange.

interface Texts {
  subject: string;
  heading: string;
  hi: (name: string) => string;
  intro: (plan: string, order: string) => string;
  ask: string;
  askWithGoogle: string;
  website: string;
  google: string;
  help: (email: string) => string;
  why: string;
  stop: string;
  /** The word put before the subject of the one reminder. */
  reminder: string;
  /** The small print of the reminder: it says this is the last time. */
  whyReminder: string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    subject: "How was your SpeedNetRDC data plan?",
    heading: "How did it go?",
    hi: (name) => `Hi ${name},`,
    intro: (plan, order) => `thank you for buying ${plan} from us (order ${order}).`,
    ask: "Would you tell us how it went? A few lines are enough, and honest feedback, good or bad, helps other travellers.",
    askWithGoogle: "Would you tell us how it went? You can write a review on our website, on our Google profile, or both. A few lines are enough, and honest feedback, good or bad, helps other travellers.",
    website: "Review on our website",
    google: "Review on Google",
    help: (email) => `Something not working? Write to ${email} and we will help you.`,
    why: "You are receiving this because you bought from SpeedNetRDC. We send one request and at most one reminder.",
    stop: "Stop review emails",
    reminder: "Reminder",
    whyReminder: "You are receiving this because you bought from SpeedNetRDC. This is our one reminder, and we will not ask again.",
  },
  fr: {
    subject: "Comment s’est passé votre forfait SpeedNetRDC ?",
    heading: "Comment cela s’est-il passé ?",
    hi: (name) => `Bonjour ${name},`,
    intro: (plan, order) => `merci d’avoir acheté ${plan} chez nous (commande ${order}).`,
    ask: "Pouvez-vous nous dire comment cela s’est passé ? Quelques lignes suffisent, et un avis sincère, positif ou négatif, aide les autres voyageurs.",
    askWithGoogle: "Pouvez-vous nous dire comment cela s’est passé ? Vous pouvez laisser un avis sur notre site, sur notre profil Google, ou les deux. Quelques lignes suffisent, et un avis sincère, positif ou négatif, aide les autres voyageurs.",
    website: "Donner mon avis sur le site",
    google: "Donner mon avis sur Google",
    help: (email) => `Un problème ? Écrivez à ${email} et nous vous aiderons.`,
    why: "Vous recevez cet e-mail parce que vous avez acheté chez SpeedNetRDC. Nous envoyons une demande et, au plus, un rappel.",
    stop: "Ne plus recevoir ces demandes d’avis",
    reminder: "Rappel",
    whyReminder: "Vous recevez cet e-mail parce que vous avez acheté chez SpeedNetRDC. C’est notre seul rappel, nous ne le redemanderons pas.",
  },
  es: {
    subject: "¿Qué tal tu plan de datos SpeedNetRDC?",
    heading: "¿Qué tal te fue?",
    hi: (name) => `Hola ${name},`,
    intro: (plan, order) => `gracias por comprarnos ${plan} (pedido ${order}).`,
    ask: "¿Nos cuentas cómo te fue? Bastan unas líneas, y una opinión sincera, buena o mala, ayuda a otros viajeros.",
    askWithGoogle: "¿Nos cuentas cómo te fue? Puedes dejar una opinión en nuestra web, en nuestro perfil de Google o en ambos. Bastan unas líneas, y una opinión sincera, buena o mala, ayuda a otros viajeros.",
    website: "Opinar en nuestra web",
    google: "Opinar en Google",
    help: (email) => `¿Algo no funciona? Escribe a ${email} y te ayudaremos.`,
    why: "Recibes este correo porque compraste en SpeedNetRDC. Enviamos una petición y, como máximo, un recordatorio.",
    stop: "No recibir más peticiones de opinión",
    reminder: "Recordatorio",
    whyReminder: "Recibes este correo porque compraste en SpeedNetRDC. Es nuestro único recordatorio y no volveremos a pedirlo.",
  },
  pt: {
    subject: "Como correu o seu plano de dados SpeedNetRDC?",
    heading: "Como correu?",
    hi: (name) => `Olá ${name},`,
    intro: (plan, order) => `obrigado por nos ter comprado ${plan} (encomenda ${order}).`,
    ask: "Pode contar-nos como correu? Bastam algumas linhas, e uma opinião sincera, boa ou má, ajuda outros viajantes.",
    askWithGoogle: "Pode contar-nos como correu? Pode deixar uma opinião no nosso site, no nosso perfil Google, ou em ambos. Bastam algumas linhas, e uma opinião sincera, boa ou má, ajuda outros viajantes.",
    website: "Opinar no nosso site",
    google: "Opinar no Google",
    help: (email) => `Algo não funciona? Escreva para ${email} e ajudamos.`,
    why: "Recebe este e-mail porque fez uma compra na SpeedNetRDC. Enviamos um pedido e, no máximo, um lembrete.",
    stop: "Não receber mais pedidos de opinião",
    reminder: "Lembrete",
    whyReminder: "Recebe este e-mail porque fez uma compra na SpeedNetRDC. É o nosso único lembrete e não voltaremos a pedir.",
  },
  nl: {
    subject: "Hoe beviel je datapakket van SpeedNetRDC?",
    heading: "Hoe ging het?",
    hi: (name) => `Hallo ${name},`,
    intro: (plan, order) => `bedankt dat je ${plan} bij ons hebt gekocht (bestelling ${order}).`,
    ask: "Wil je ons laten weten hoe het ging? Een paar regels zijn genoeg, en een eerlijke mening, goed of slecht, helpt andere reizigers.",
    askWithGoogle: "Wil je ons laten weten hoe het ging? Je kunt een review schrijven op onze website, op ons Google-profiel, of allebei. Een paar regels zijn genoeg, en een eerlijke mening, goed of slecht, helpt andere reizigers.",
    website: "Review op onze website",
    google: "Review op Google",
    help: (email) => `Werkt er iets niet? Mail ${email} en we helpen je.`,
    why: "Je krijgt deze e-mail omdat je bij SpeedNetRDC hebt gekocht. We sturen één verzoek en hooguit één herinnering.",
    stop: "Geen reviewverzoeken meer ontvangen",
    reminder: "Herinnering",
    whyReminder: "Je krijgt deze e-mail omdat je bij SpeedNetRDC hebt gekocht. Dit is onze enige herinnering, we vragen het daarna niet meer.",
  },
  de: {
    subject: "Wie war Ihr Datentarif von SpeedNetRDC?",
    heading: "Wie ist es gelaufen?",
    hi: (name) => `Hallo ${name},`,
    intro: (plan, order) => `vielen Dank für Ihren Kauf von ${plan} (Bestellung ${order}).`,
    ask: "Erzählen Sie uns, wie es gelaufen ist? Ein paar Zeilen genügen, und eine ehrliche Meinung, ob gut oder schlecht, hilft anderen Reisenden.",
    askWithGoogle: "Erzählen Sie uns, wie es gelaufen ist? Sie können eine Bewertung auf unserer Website, in unserem Google-Profil oder auf beiden abgeben. Ein paar Zeilen genügen, und eine ehrliche Meinung, ob gut oder schlecht, hilft anderen Reisenden.",
    website: "Auf unserer Website bewerten",
    google: "Bei Google bewerten",
    help: (email) => `Etwas funktioniert nicht? Schreiben Sie an ${email}, wir helfen Ihnen.`,
    why: "Sie erhalten diese E-Mail, weil Sie bei SpeedNetRDC gekauft haben. Wir senden eine Anfrage und höchstens eine Erinnerung.",
    stop: "Keine Bewertungsanfragen mehr erhalten",
    reminder: "Erinnerung",
    whyReminder: "Sie erhalten diese E-Mail, weil Sie bei SpeedNetRDC gekauft haben. Dies ist unsere einzige Erinnerung, danach fragen wir nicht mehr.",
  },
  it: {
    subject: "Com’è andato il tuo piano dati SpeedNetRDC?",
    heading: "Com’è andata?",
    hi: (name) => `Ciao ${name},`,
    intro: (plan, order) => `grazie per aver acquistato ${plan} da noi (ordine ${order}).`,
    ask: "Ci racconti com’è andata? Bastano poche righe, e un parere sincero, positivo o negativo, aiuta altri viaggiatori.",
    askWithGoogle: "Ci racconti com’è andata? Puoi lasciare una recensione sul nostro sito, sul nostro profilo Google o su entrambi. Bastano poche righe, e un parere sincero, positivo o negativo, aiuta altri viaggiatori.",
    website: "Recensisci sul nostro sito",
    google: "Recensisci su Google",
    help: (email) => `Qualcosa non funziona? Scrivi a ${email} e ti aiutiamo.`,
    why: "Ricevi questa e-mail perché hai acquistato da SpeedNetRDC. Inviamo una richiesta e, al massimo, un promemoria.",
    stop: "Non ricevere più richieste di recensione",
    reminder: "Promemoria",
    whyReminder: "Ricevi questa e-mail perché hai acquistato da SpeedNetRDC. È il nostro unico promemoria e non lo chiederemo più.",
  },
  ar: {
    subject: "كيف كانت تجربتك مع باقة بيانات SpeedNetRDC؟",
    heading: "كيف كانت تجربتك؟",
    hi: (name) => `مرحباً ${name}،`,
    intro: (plan, order) => `شكراً لشرائك ${plan} منا (الطلب ${order}).`,
    ask: "هل تخبرنا كيف كانت تجربتك؟ تكفي بضعة أسطر، ورأيك الصادق، إيجابياً كان أم سلبياً، يساعد مسافرين آخرين.",
    askWithGoogle: "هل تخبرنا كيف كانت تجربتك؟ يمكنك كتابة تقييم على موقعنا أو على صفحتنا في Google أو على كليهما. تكفي بضعة أسطر، ورأيك الصادق، إيجابياً كان أم سلبياً، يساعد مسافرين آخرين.",
    website: "قيّمنا على موقعنا",
    google: "قيّمنا على Google",
    help: (email) => `هناك ما لا يعمل؟ راسلنا على ${email} وسنساعدك.`,
    why: "تصلك هذه الرسالة لأنك اشتريت من SpeedNetRDC. نرسل طلباً واحداً وتذكيراً واحداً على الأكثر.",
    stop: "إيقاف رسائل طلب التقييم",
    reminder: "تذكير",
    whyReminder: "تصلك هذه الرسالة لأنك اشتريت من SpeedNetRDC. هذا هو تذكيرنا الوحيد ولن نطلب ذلك مرة أخرى.",
  },
  zh: {
    subject: "您的 SpeedNetRDC 流量套餐用得如何？",
    heading: "体验如何？",
    hi: (name) => `${name}，您好：`,
    intro: (plan, order) => `感谢您向我们购买 ${plan}（订单 ${order}）。`,
    ask: "能告诉我们使用体验吗？几句话就够了。无论好评还是差评，真实的反馈都能帮助其他旅行者。",
    askWithGoogle: "能告诉我们使用体验吗？您可以在我们的网站、Google 商家页面或两处撰写评价。几句话就够了。无论好评还是差评，真实的反馈都能帮助其他旅行者。",
    website: "在我们的网站评价",
    google: "在 Google 上评价",
    help: (email) => `有什么无法使用？请写信至 ${email}，我们会帮助您。`,
    why: "您收到此邮件是因为您在 SpeedNetRDC 购买过产品。我们只发送一次邀请，最多再发一次提醒。",
    stop: "不再接收评价邀请",
    reminder: "提醒",
    whyReminder: "您收到此邮件是因为您在 SpeedNetRDC 购买过产品。这是我们唯一的一次提醒，之后不会再询问。",
  },
  ja: {
    subject: "SpeedNetRDCのデータプランはいかがでしたか？",
    heading: "ご利用はいかがでしたか？",
    hi: (name) => `${name}様`,
    intro: (plan, order) => `このたびは${plan}（注文 ${order}）をご購入いただき、ありがとうございました。`,
    ask: "ご利用の感想をお聞かせください。数行で結構です。良い点も悪い点も、率直なご意見が他の旅行者の役に立ちます。",
    askWithGoogle: "ご利用の感想をお聞かせください。当社サイト、Googleのビジネスページ、または両方にレビューを書けます。数行で結構です。良い点も悪い点も、率直なご意見が他の旅行者の役に立ちます。",
    website: "当社サイトでレビューする",
    google: "Googleでレビューする",
    help: (email) => `うまく使えないことがありましたら、${email}までご連絡ください。サポートいたします。`,
    why: "SpeedNetRDCでご購入いただいたため、このメールをお送りしています。お願いは一度、リマインドは多くても一度だけです。",
    stop: "レビュー依頼メールを停止する",
    reminder: "リマインダー",
    whyReminder: "SpeedNetRDCでご購入いただいたため、このメールをお送りしています。リマインドは今回の一度だけで、以降はお願いしません。",
  },
  ko: {
    subject: "SpeedNetRDC 데이터 요금제는 어떠셨나요?",
    heading: "이용 경험은 어땠나요?",
    hi: (name) => `${name}님, 안녕하세요.`,
    intro: (plan, order) => `${plan} 상품(주문 ${order})을 구매해 주셔서 감사합니다.`,
    ask: "이용 경험을 알려 주시겠어요? 몇 줄이면 충분합니다. 좋은 점이든 아쉬운 점이든 솔직한 의견은 다른 여행자에게 도움이 됩니다.",
    askWithGoogle: "이용 경험을 알려 주시겠어요? 당사 웹사이트, Google 비즈니스 페이지 또는 두 곳 모두에 후기를 남길 수 있습니다. 몇 줄이면 충분합니다. 좋은 점이든 아쉬운 점이든 솔직한 의견은 다른 여행자에게 도움이 됩니다.",
    website: "웹사이트에 후기 남기기",
    google: "Google에 후기 남기기",
    help: (email) => `작동하지 않는 것이 있었나요? ${email}(으)로 알려 주시면 도와 드리겠습니다.`,
    why: "SpeedNetRDC에서 구매하셨기에 이 이메일을 보내 드립니다. 요청은 한 번, 알림은 많아야 한 번만 보냅니다.",
    stop: "후기 요청 이메일 그만 받기",
    reminder: "알림",
    whyReminder: "SpeedNetRDC에서 구매하셨기에 이 이메일을 보내 드립니다. 이번이 유일한 알림이며 다시 요청하지 않습니다.",
  },
};

export function reviewRequestEmail(opts: {
  locale: string | null;
  customerName: string;
  planName: string;
  orderNumber: number;
  /** Our review form for this order. */
  reviewUrl: string;
  /** null while no Google profile link is configured: the email then asks for a website review only. */
  googleUrl: string | null;
  /** The reminder sent a few days after the first email. */
  reminder?: boolean;
  stopUrl: string;
  supportEmail: string;
}): EmailContent {
  const locale: AppLocale = hasLocale(routing.locales, opts.locale) ? opts.locale : routing.defaultLocale;
  const t = TEXTS[locale];
  const greeting = t.hi(opts.customerName);
  const intro = t.intro(opts.planName, `ORD-${opts.orderNumber}`);
  const ask = opts.googleUrl ? t.askWithGoogle : t.ask;
  const help = t.help(opts.supportEmail);
  return {
    subject: opts.reminder ? `${t.reminder}: ${t.subject}` : t.subject,
    html: layout({
      dir: textDirection(locale),
      heading: t.heading,
      paragraphs: [`${greeting} ${intro}`, ask],
      button: { label: t.website, url: opts.reviewUrl },
      secondButton: opts.googleUrl ? { label: t.google, url: opts.googleUrl } : undefined,
      hideLinkText: true,
      footnote: `${help} ${opts.reminder ? t.whyReminder : t.why}`,
      footerLink: { label: t.stop, url: opts.stopUrl },
    }),
    text: plain([
      `${greeting} ${intro}`,
      ask,
      `${t.website}: ${opts.reviewUrl}`,
      opts.googleUrl && `${t.google}: ${opts.googleUrl}`,
      help,
      opts.reminder ? t.whyReminder : t.why,
      `${t.stop}: ${opts.stopUrl}`,
    ]),
  };
}

import { hasLocale } from "next-intl";
import { formatTag, routing, textDirection, type AppLocale } from "@/i18n/routing";
import { layout, plain, type EmailContent } from "@/lib/email/templates";

// "Your coins are waiting": sent once their coins become usable.

interface Texts {
  subject: (coins: number) => string;
  heading: string;
  body: (name: string, coins: number, value: string) => string;
  how: (email: string) => string;
  button: string;
  why: string;
  stop: string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    subject: (c) => `You have ${c} coins waiting to be used`,
    heading: "Your coins are waiting",
    body: (n, c, v) => `Hi ${n}, you have ${c} SpeedNet Coins, worth ${v}, ready to use on your next order.`,
    how: (e) => `Choose a plan and sign in with ${e} at checkout: your coins are already ticked.`,
    button: "Use my coins",
    why: "You are receiving this because you earned coins on an order at SpeedNetRDC.",
    stop: "Stop emails about my coins",
  },
  fr: {
    subject: (c) => `${c} Coins vous attendent`,
    heading: "Vos Coins vous attendent",
    body: (n, c, v) => `Bonjour ${n}, vous avez ${c} SpeedNet Coins, soit ${v}, à utiliser sur votre prochaine commande.`,
    how: (e) => `Choisissez un forfait et connectez-vous avec ${e} au paiement : vos Coins sont déjà cochés.`,
    button: "Utiliser mes Coins",
    why: "Vous recevez cet e-mail parce que vous avez gagné des Coins avec une commande chez SpeedNetRDC.",
    stop: "Ne plus recevoir d’e-mails sur mes Coins",
  },
  de: {
    subject: (c) => `${c} Coins warten auf Sie`,
    heading: "Ihre Coins warten",
    body: (n, c, v) => `Hallo ${n}, Sie haben ${c} SpeedNet Coins im Wert von ${v} für Ihre nächste Bestellung.`,
    how: (e) => `Wählen Sie einen Tarif und melden Sie sich beim Bezahlen mit ${e} an: Ihre Coins sind bereits angehakt.`,
    button: "Coins einlösen",
    why: "Sie erhalten diese E-Mail, weil Sie mit einer Bestellung bei SpeedNetRDC Coins gesammelt haben.",
    stop: "Keine E-Mails mehr zu meinen Coins",
  },
  es: {
    subject: (c) => `Tienes ${c} Coins esperándote`,
    heading: "Tus Coins te esperan",
    body: (n, c, v) => `Hola ${n}, tienes ${c} SpeedNet Coins, equivalentes a ${v}, para tu próximo pedido.`,
    how: (e) => `Elige un plan e inicia sesión con ${e} al pagar: tus Coins ya estarán marcadas.`,
    button: "Usar mis Coins",
    why: "Recibes este correo porque ganaste Coins con un pedido en SpeedNetRDC.",
    stop: "No recibir más correos sobre mis Coins",
  },
  it: {
    subject: (c) => `Hai ${c} Coins che ti aspettano`,
    heading: "I tuoi Coins ti aspettano",
    body: (n, c, v) => `Ciao ${n}, hai ${c} SpeedNet Coins, pari a ${v}, da usare sul prossimo ordine.`,
    how: (e) => `Scegli un piano e accedi con ${e} al pagamento: i tuoi Coins sono già selezionati.`,
    button: "Usa i miei Coins",
    why: "Ricevi questa email perché hai guadagnato Coins con un ordine su SpeedNetRDC.",
    stop: "Non ricevere più email sui miei Coins",
  },
  nl: {
    subject: (c) => `Er wachten ${c} Coins op je`,
    heading: "Je Coins wachten op je",
    body: (n, c, v) => `Hallo ${n}, je hebt ${c} SpeedNet Coins ter waarde van ${v} voor je volgende bestelling.`,
    how: (e) => `Kies een bundel en log bij het afrekenen in met ${e}: je Coins staan al aangevinkt.`,
    button: "Mijn Coins gebruiken",
    why: "Je krijgt deze e-mail omdat je met een bestelling bij SpeedNetRDC Coins hebt verdiend.",
    stop: "Geen e-mails meer over mijn Coins",
  },
  pt: {
    subject: (c) => `Tem ${c} Coins à sua espera`,
    heading: "As suas Coins esperam por si",
    body: (n, c, v) => `Olá ${n}, tem ${c} SpeedNet Coins, no valor de ${v}, para a próxima encomenda.`,
    how: (e) => `Escolha um plano e inicie sessão com ${e} no pagamento: as suas Coins já estão assinaladas.`,
    button: "Usar as minhas Coins",
    why: "Recebe este e-mail porque ganhou Coins numa encomenda na SpeedNetRDC.",
    stop: "Deixar de receber e-mails sobre as minhas Coins",
  },
  ar: {
    subject: (c) => `لديك ${c} عملة في انتظارك`,
    heading: "عملاتك في انتظارك",
    body: (n, c, v) => `مرحباً ${n}، لديك ${c} من عملات SpeedNet بقيمة ${v} لاستخدامها في طلبك القادم.`,
    how: (e) => `اختر باقة وسجّل الدخول بالبريد ${e} عند الدفع: ستجد خيار العملات مفعّلًا.`,
    button: "استخدم عملاتي",
    why: "تصلك هذه الرسالة لأنك ربحت عملات من طلب لدى SpeedNetRDC.",
    stop: "إيقاف الرسائل عن عملاتي",
  },
  zh: {
    subject: (c) => `您有 ${c} 个金币待使用`,
    heading: "您的金币正在等您",
    body: (n, c, v) => `${n}，您好：您有 ${c} 个 SpeedNet Coins（价值 ${v}），下次下单即可使用。`,
    how: (e) => `选择套餐，结账时用 ${e} 登录：金币已默认勾选。`,
    button: "使用我的金币",
    why: "您收到此邮件是因为您在 SpeedNetRDC 的订单中获得了金币。",
    stop: "不再接收金币邮件",
  },
  ja: {
    subject: (c) => `${c}コインがご利用いただけます`,
    heading: "コインが使えるようになりました",
    body: (n, c, v) => `${n}様、SpeedNet Coinsが${c}枚（${v}分）あります。次回のご注文でご利用ください。`,
    how: (e) => `プランを選び、お支払い時に ${e} でログインしてください。コインは最初から選択されています。`,
    button: "コインを使う",
    why: "SpeedNetRDCのご注文でコインを獲得されたため、このメールをお送りしています。",
    stop: "コインに関するメールを停止する",
  },
  ko: {
    subject: (c) => `사용할 수 있는 코인 ${c}개가 있습니다`,
    heading: "코인이 기다리고 있습니다",
    body: (n, c, v) => `${n}님, 다음 주문에 사용할 수 있는 SpeedNet Coins ${c}개(${v})가 있습니다.`,
    how: (e) => `요금제를 고르고 결제 시 ${e}(으)로 로그인하세요. 코인이 이미 선택되어 있습니다.`,
    button: "코인 사용하기",
    why: "SpeedNetRDC 주문에서 코인을 적립하셨기에 이 이메일을 보내 드립니다.",
    stop: "코인 관련 이메일 받지 않기",
  },
};

export function coinReminderEmail(opts: { locale: string | null; customerName: string; email: string; coins: number; baseUrl: string; stopUrl: string }): EmailContent {
  const locale: AppLocale = hasLocale(routing.locales, opts.locale) ? opts.locale : routing.defaultLocale;
  const t = TEXTS[locale];
  const value = new Intl.NumberFormat(formatTag(locale), { style: "currency", currency: "EUR" }).format(opts.coins / 100);
  const body = t.body(opts.customerName, opts.coins, value);
  const how = t.how(opts.email);
  const url = `${opts.baseUrl}/${locale}/esim-store`;
  return {
    subject: t.subject(opts.coins),
    html: layout({
      dir: textDirection(locale),
      heading: t.heading,
      paragraphs: [body, how],
      button: { label: t.button, url },
      hideLinkText: true,
      footnote: t.why,
      footerLink: { label: t.stop, url: opts.stopUrl },
    }),
    text: plain([body, how, `${t.button}: ${url}`, t.why, `${t.stop}: ${opts.stopUrl}`]),
  };
}

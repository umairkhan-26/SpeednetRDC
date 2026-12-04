// The Privacy Policy's wording about customer reviews and the email that asks
// for one. Plain statements of what the code does (src/lib/reviews): keep the
// two in step.

import type { AppLocale } from "@/i18n/routing";

interface Texts {
  reviewTitle: string;
  review: string;
  requestTitle: string;
  request: string;
  retention: string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    reviewTitle: "Reviews:",
    review: "if you write a review, your rating, your text, the name you choose to show and the order it belongs to. After we check it, we publish the rating, text and name on this site with the destination or plan, the month and any reply from us. Legal basis: your consent; you can ask us to remove it at any time. If you also write a review on Google, Google's own privacy policy applies to it.",
    requestTitle: "Asking for a review:",
    request: "after a purchase we may email you once to ask how it went, using your name, email address and order. Every such email has a link to stop them. Legal basis: legitimate interests (improving our service).",
    retention: "Reviews: until you ask us to remove them. The record that we asked you for a review, or that you asked us to stop (your email address): for as long as we keep the order, and after that only what is needed to respect your choice.",
  },
  fr: {
    reviewTitle: "Avis :",
    review: "si vous laissez un avis, votre note, votre texte, le nom que vous choisissez d'afficher et la commande concernée. Après vérification, nous publions la note, le texte et le nom sur ce site, avec la destination ou le forfait, le mois et notre éventuelle réponse. Base légale : votre consentement ; vous pouvez demander le retrait de votre avis à tout moment. Si vous laissez aussi un avis sur Google, la politique de confidentialité de Google s'y applique.",
    requestTitle: "Demande d'avis :",
    request: "après un achat, nous pouvons vous envoyer une fois un e-mail pour savoir comment cela s'est passé, à l'aide de votre nom, de votre adresse e-mail et de votre commande. Chacun de ces e-mails contient un lien pour ne plus en recevoir. Base légale : intérêts légitimes (améliorer notre service).",
    retention: "Avis : jusqu'à ce que vous demandiez leur retrait. La trace de notre demande d'avis ou de votre refus (votre adresse e-mail) : aussi longtemps que nous conservons la commande, puis uniquement ce qui est nécessaire pour respecter votre choix.",
  },
  es: {
    reviewTitle: "Opiniones:",
    review: "si escribes una opinión, tu valoración, tu texto, el nombre que elijas mostrar y el pedido al que corresponde. Tras revisarla, publicamos en este sitio la valoración, el texto y el nombre, junto con el destino o el plan, el mes y nuestra respuesta, si la hay. Base jurídica: tu consentimiento; puedes pedirnos que la retiremos en cualquier momento. Si además opinas en Google, se aplica la política de privacidad de Google.",
    requestTitle: "Petición de opinión:",
    request: "después de una compra podemos enviarte un único correo para preguntarte cómo te fue, usando tu nombre, tu correo y tu pedido. Cada uno de estos correos incluye un enlace para no recibirlos. Base jurídica: interés legítimo (mejorar nuestro servicio).",
    retention: "Opiniones: hasta que pidas que las retiremos. El registro de que te pedimos una opinión, o de que pediste no recibir más (tu correo): mientras conservemos el pedido, y después solo lo necesario para respetar tu elección.",
  },
  pt: {
    reviewTitle: "Opiniões:",
    review: "se escrever uma opinião, a sua classificação, o texto, o nome que escolher apresentar e a encomenda a que respeita. Depois de a verificarmos, publicamos neste site a classificação, o texto e o nome, com o destino ou o plano, o mês e a nossa resposta, se existir. Base legal: o seu consentimento; pode pedir-nos que a retiremos a qualquer momento. Se também opinar no Google, aplica-se a política de privacidade da Google.",
    requestTitle: "Pedido de opinião:",
    request: "depois de uma compra podemos enviar-lhe um único e-mail a perguntar como correu, usando o seu nome, o endereço de e-mail e a encomenda. Cada um destes e-mails inclui uma ligação para deixar de os receber. Base legal: interesse legítimo (melhorar o nosso serviço).",
    retention: "Opiniões: até nos pedir que as retiremos. O registo de que lhe pedimos uma opinião, ou de que pediu para parar (o seu e-mail): enquanto conservarmos a encomenda e, depois disso, apenas o necessário para respeitar a sua escolha.",
  },
  nl: {
    reviewTitle: "Reviews:",
    review: "als je een review schrijft: je beoordeling, je tekst, de naam die je wilt tonen en de bestelling waar die bij hoort. Na controle publiceren we de beoordeling, de tekst en de naam op deze site, met de bestemming of het pakket, de maand en onze eventuele reactie. Rechtsgrond: je toestemming; je kunt ons altijd vragen de review te verwijderen. Schrijf je ook een review op Google, dan geldt daarvoor het privacybeleid van Google.",
    requestTitle: "Om een review vragen:",
    request: "na een aankoop kunnen we je één keer mailen om te vragen hoe het ging, met je naam, e-mailadres en bestelling. Elke e-mail van dit type bevat een link om ze te stoppen. Rechtsgrond: gerechtvaardigd belang (onze dienst verbeteren).",
    retention: "Reviews: totdat je ons vraagt ze te verwijderen. De registratie dat we je om een review hebben gevraagd, of dat je daarmee wilde stoppen (je e-mailadres): zolang we de bestelling bewaren, en daarna alleen wat nodig is om je keuze te respecteren.",
  },
  de: {
    reviewTitle: "Bewertungen:",
    review: "Wenn Sie eine Bewertung schreiben: Ihre Note, Ihren Text, den Namen, den Sie anzeigen möchten, und die zugehörige Bestellung. Nach unserer Prüfung veröffentlichen wir Note, Text und Namen auf dieser Website, zusammen mit Reiseziel oder Tarif, dem Monat und gegebenenfalls unserer Antwort. Rechtsgrundlage: Ihre Einwilligung; Sie können jederzeit die Entfernung verlangen. Schreiben Sie auch eine Bewertung bei Google, gilt dafür die Datenschutzerklärung von Google.",
    requestTitle: "Bitte um eine Bewertung:",
    request: "Nach einem Kauf können wir Ihnen einmal per E-Mail die Frage stellen, wie es gelaufen ist; dafür verwenden wir Ihren Namen, Ihre E-Mail-Adresse und Ihre Bestellung. Jede solche E-Mail enthält einen Link zum Abbestellen. Rechtsgrundlage: berechtigtes Interesse (Verbesserung unseres Dienstes).",
    retention: "Bewertungen: bis Sie ihre Entfernung verlangen. Der Vermerk, dass wir Sie um eine Bewertung gebeten haben oder dass Sie keine solchen E-Mails mehr wünschen (Ihre E-Mail-Adresse): so lange, wie wir die Bestellung aufbewahren, danach nur, soweit zur Beachtung Ihrer Wahl nötig.",
  },
  it: {
    reviewTitle: "Recensioni:",
    review: "se scrivi una recensione, il voto, il testo, il nome che scegli di mostrare e l'ordine a cui si riferisce. Dopo il controllo pubblichiamo su questo sito voto, testo e nome, con la destinazione o il piano, il mese e l'eventuale nostra risposta. Base giuridica: il tuo consenso; puoi chiederci di rimuoverla in qualsiasi momento. Se scrivi una recensione anche su Google, si applica l'informativa sulla privacy di Google.",
    requestTitle: "Richiesta di recensione:",
    request: "dopo un acquisto possiamo inviarti una sola email per chiederti com'è andata, usando il tuo nome, l'indirizzo email e l'ordine. Ogni email di questo tipo contiene un link per non riceverne più. Base giuridica: legittimo interesse (migliorare il servizio).",
    retention: "Recensioni: finché non ci chiedi di rimuoverle. La traccia che ti abbiamo chiesto una recensione, o che hai chiesto di smettere (il tuo indirizzo email): finché conserviamo l'ordine e, in seguito, solo quanto serve a rispettare la tua scelta.",
  },
  ar: {
    reviewTitle: "التقييمات:",
    review: "إذا كتبت تقييماً: عدد النجوم والنص والاسم الذي تختار إظهاره والطلب المرتبط به. بعد مراجعته ننشر على هذا الموقع التقييم والنص والاسم مع الوجهة أو الباقة والشهر وردنا إن وجد. الأساس القانوني: موافقتك، ويمكنك أن تطلب منا إزالته في أي وقت. وإذا كتبت تقييماً على Google أيضاً فتسري عليه سياسة الخصوصية الخاصة بـ Google.",
    requestTitle: "طلب التقييم:",
    request: "بعد الشراء قد نرسل إليك رسالة واحدة نسألك فيها عن تجربتك، مستخدمين اسمك وبريدك الإلكتروني وطلبك. تتضمن كل رسالة من هذا النوع رابطاً لإيقافها. الأساس القانوني: المصلحة المشروعة (تحسين خدمتنا).",
    retention: "التقييمات: إلى أن تطلب منا إزالتها. سجل طلبنا منك تقييماً أو طلبك إيقاف ذلك (بريدك الإلكتروني): طوال مدة احتفاظنا بالطلب، وبعدها بالقدر اللازم فقط لاحترام اختيارك.",
  },
  zh: {
    reviewTitle: "评价：",
    review: "如果您撰写评价，我们会处理您的评分、文字、您选择显示的名称以及所属订单。审核后，我们将评分、文字和名称连同目的地或套餐、月份及我们的回复发布在本站。法律依据：您的同意；您可随时要求删除。如果您同时在 Google 上撰写评价，还适用 Google 自己的隐私政策。",
    requestTitle: "邀请评价：",
    request: "购买后，我们可能使用您的姓名、电子邮箱和订单信息发送一次邮件询问使用体验。每封此类邮件都有停止接收的链接。法律依据：正当利益（改进我们的服务）。",
    retention: "评价：保存至您要求我们删除。曾向您邀请评价或您要求停止的记录（您的邮箱地址）：保存期限与订单相同，之后只保留为尊重您的选择所必需的内容。",
  },
  ja: {
    reviewTitle: "レビュー：",
    review: "レビューを書くと、評価、本文、表示用に選んだ名前、対象の注文を処理します。確認後、評価、本文、名前を、渡航先またはプラン、月、当社の返信とともに当サイトに掲載します。法的根拠：お客様の同意。削除はいつでも請求できます。Googleにもレビューを書く場合は、Google自身のプライバシーポリシーも適用されます。",
    requestTitle: "レビューのお願い：",
    request: "購入後、氏名、メールアドレス、注文情報を使って、ご感想を伺うメールを1通お送りすることがあります。このメールには必ず停止用のリンクがあります。法的根拠：正当な利益（サービスの改善）。",
    retention: "レビュー：削除の請求があるまで。レビューを依頼した記録や停止の希望の記録（メールアドレス）：注文と同じ期間保管し、その後はお客様の選択を尊重するのに必要な範囲のみ残します。",
  },
  ko: {
    reviewTitle: "후기:",
    review: "후기를 작성하면 평점, 내용, 표시용으로 선택한 이름, 해당 주문을 처리합니다. 확인 후 평점, 내용, 이름을 여행지 또는 요금제, 해당 월, 당사의 답변과 함께 웹사이트에 게시합니다. 법적 근거: 고객의 동의. 언제든 삭제를 요청할 수 있습니다. Google에도 후기를 남기면 Google의 개인정보 처리방침도 적용됩니다.",
    requestTitle: "후기 요청:",
    request: "구매 후 이름, 이메일, 주문 정보를 사용해 이용 경험을 묻는 이메일을 한 번 보낼 수 있습니다. 이런 이메일에는 항상 수신 중단 링크가 있습니다. 법적 근거: 정당한 이익(서비스 개선).",
    retention: "후기: 삭제를 요청할 때까지. 후기를 요청한 기록이나 중단 요청 기록(이메일 주소): 주문과 같은 기간 보관하며, 이후에는 고객의 선택을 지키는 데 필요한 범위만 남깁니다.",
  },
};

export function ReviewsData({ locale }: { locale: AppLocale }) {
  const t = TEXTS[locale];
  return (
    <>
      <li>
        <strong>{t.reviewTitle}</strong> {t.review}
      </li>
      <li>
        <strong>{t.requestTitle}</strong> {t.request}
      </li>
    </>
  );
}

export function ReviewsRetention({ locale }: { locale: AppLocale }) {
  return <li>{TEXTS[locale].retention}</li>;
}

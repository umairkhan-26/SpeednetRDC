import { hasLocale } from "next-intl";
import { routing, textDirection, type AppLocale } from "@/i18n/routing";
import { whatsappUrl, SUPPORT_PHONE } from "@/lib/contact";
import { layout, plain, type EmailContent } from "@/lib/email/templates";

// "Is everything all right?": sent when a SIM hasn't been used 3 days after delivery.

interface Texts {
  subject: string;
  heading: string;
  hello: (name: string, plan: string) => string;
  ask: string;
  later: string;
  whatsapp: string;
  whatsappMessage: (order: string) => string;
  order: string;
  installTitle: string;
  iphone: string;
  android: string;
  insert: string;
  roaming: string;
  guideInstall: string;
  guidesTitle: string;
  guideWhat: string;
  guideData: string;
  guidePhone: string;
  guideAll: string;
  why: (order: string) => string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    subject: "Is everything all right with your SIM?",
    heading: "Is everything all right?",
    hello: (n, p) => `Hi ${n}, we noticed your ${p} hasn’t been used yet.`,
    ask: "If something isn’t working, please contact us. For priority help, message us on WhatsApp.",
    later: "If you’re simply not travelling yet, there is nothing to do. Your plan works only in the countries it covers.",
    whatsapp: "Get priority help on WhatsApp",
    whatsappMessage: (o) => `Hello SpeedNetRDC, I need help with order ${o}.`,
    order: "Open my order",
    installTitle: "How to set it up",
    iphone: "iPhone: Settings > Mobile/Cellular > Add eSIM > Use QR code. The QR code is on your order page.",
    android: "Android: Settings > Network & internet > SIMs > Add eSIM (wording varies by brand).",
    insert: "Switch your phone off, put the SIM card in, and switch it on again.",
    roaming: "When you arrive, choose this SIM for mobile data and turn on data roaming.",
    guideInstall: "Step-by-step installation guide",
    guidesTitle: "Guides",
    guideWhat: "What is an eSIM?",
    guideData: "How much data do you need on holiday?",
    guidePhone: "Check that your phone is compatible",
    guideAll: "See all our guides",
    why: (o) => `You are receiving this because of your order ${o} at SpeedNetRDC.`,
  },
  fr: {
    subject: "Tout va bien avec votre SIM ?",
    heading: "Tout va bien ?",
    hello: (n, p) => `Bonjour ${n}, nous avons remarqué que votre forfait ${p} n’a pas encore été utilisé.`,
    ask: "Si quelque chose ne fonctionne pas, contactez-nous. Pour une aide prioritaire, écrivez-nous sur WhatsApp.",
    later: "Si vous ne voyagez pas encore, vous n’avez rien à faire. Votre forfait ne fonctionne que dans les pays qu’il couvre.",
    whatsapp: "Aide prioritaire sur WhatsApp",
    whatsappMessage: (o) => `Bonjour SpeedNetRDC, j’ai besoin d’aide pour la commande ${o}.`,
    order: "Ouvrir ma commande",
    installTitle: "Comment l’installer",
    iphone: "iPhone : Réglages > Données cellulaires > Ajouter une eSIM > Utiliser un code QR. Le code QR est sur la page de votre commande.",
    android: "Android : Paramètres > Réseau et Internet > Cartes SIM > Ajouter une eSIM (le libellé varie selon la marque).",
    insert: "Éteignez votre téléphone, insérez la carte SIM et rallumez-le.",
    roaming: "À votre arrivée, choisissez cette SIM pour les données mobiles et activez l’itinérance des données.",
    guideInstall: "Guide d’installation pas à pas",
    guidesTitle: "Guides",
    guideWhat: "Qu’est-ce qu’une eSIM ?",
    guideData: "De combien de données avez-vous besoin en vacances ?",
    guidePhone: "Vérifier la compatibilité de votre téléphone",
    guideAll: "Voir tous nos guides",
    why: (o) => `Vous recevez ce message au sujet de votre commande ${o} chez SpeedNetRDC.`,
  },
  de: {
    subject: "Ist mit Ihrer SIM alles in Ordnung?",
    heading: "Ist alles in Ordnung?",
    hello: (n, p) => `Hallo ${n}, uns ist aufgefallen, dass Ihr Tarif ${p} noch nicht genutzt wurde.`,
    ask: "Falls etwas nicht funktioniert, melden Sie sich bitte. Für bevorzugte Hilfe schreiben Sie uns per WhatsApp.",
    later: "Falls Sie einfach noch nicht verreist sind, müssen Sie nichts tun. Ihr Tarif funktioniert nur in den abgedeckten Ländern.",
    whatsapp: "Schnelle Hilfe per WhatsApp",
    whatsappMessage: (o) => `Hallo SpeedNetRDC, ich brauche Hilfe zur Bestellung ${o}.`,
    order: "Meine Bestellung öffnen",
    installTitle: "So richten Sie sie ein",
    iphone: "iPhone: Einstellungen > Mobilfunk > eSIM hinzufügen > QR-Code verwenden. Den QR-Code finden Sie auf Ihrer Bestellseite.",
    android: "Android: Einstellungen > Netzwerk & Internet > SIM-Karten > eSIM hinzufügen (je nach Marke anders benannt).",
    insert: "Schalten Sie das Handy aus, legen Sie die SIM-Karte ein und schalten Sie es wieder ein.",
    roaming: "Wählen Sie bei der Ankunft diese SIM für mobile Daten und aktivieren Sie das Datenroaming.",
    guideInstall: "Installationsanleitung Schritt für Schritt",
    guidesTitle: "Ratgeber",
    guideWhat: "Was ist eine eSIM?",
    guideData: "Wie viel Datenvolumen braucht man im Urlaub?",
    guidePhone: "Prüfen, ob Ihr Handy kompatibel ist",
    guideAll: "Alle Ratgeber ansehen",
    why: (o) => `Sie erhalten diese E-Mail zu Ihrer Bestellung ${o} bei SpeedNetRDC.`,
  },
  es: {
    subject: "¿Va todo bien con tu SIM?",
    heading: "¿Va todo bien?",
    hello: (n, p) => `Hola ${n}, hemos visto que todavía no has usado tu plan ${p}.`,
    ask: "Si algo no funciona, contáctanos. Para ayuda prioritaria, escríbenos por WhatsApp.",
    later: "Si todavía no has viajado, no tienes que hacer nada. Tu plan solo funciona en los países que cubre.",
    whatsapp: "Ayuda prioritaria por WhatsApp",
    whatsappMessage: (o) => `Hola SpeedNetRDC, necesito ayuda con el pedido ${o}.`,
    order: "Abrir mi pedido",
    installTitle: "Cómo configurarla",
    iphone: "iPhone: Ajustes > Datos móviles > Añadir eSIM > Usar código QR. El código QR está en la página de tu pedido.",
    android: "Android: Ajustes > Red e Internet > SIM > Añadir eSIM (el nombre varía según la marca).",
    insert: "Apaga el teléfono, coloca la tarjeta SIM y vuelve a encenderlo.",
    roaming: "Al llegar, elige esta SIM para los datos móviles y activa la itinerancia de datos.",
    guideInstall: "Guía de instalación paso a paso",
    guidesTitle: "Guías",
    guideWhat: "¿Qué es una eSIM?",
    guideData: "¿Cuántos datos necesitas en vacaciones?",
    guidePhone: "Comprueba si tu teléfono es compatible",
    guideAll: "Ver todas nuestras guías",
    why: (o) => `Recibes este mensaje por tu pedido ${o} en SpeedNetRDC.`,
  },
  it: {
    subject: "Va tutto bene con la tua SIM?",
    heading: "Va tutto bene?",
    hello: (n, p) => `Ciao ${n}, abbiamo notato che non hai ancora usato il tuo piano ${p}.`,
    ask: "Se qualcosa non funziona, contattaci. Per un aiuto prioritario, scrivici su WhatsApp.",
    later: "Se semplicemente non sei ancora partito, non devi fare nulla. Il tuo piano funziona solo nei paesi coperti.",
    whatsapp: "Aiuto prioritario su WhatsApp",
    whatsappMessage: (o) => `Ciao SpeedNetRDC, mi serve aiuto per l’ordine ${o}.`,
    order: "Apri il mio ordine",
    installTitle: "Come configurarla",
    iphone: "iPhone: Impostazioni > Cellulare > Aggiungi eSIM > Usa codice QR. Il codice QR è nella pagina del tuo ordine.",
    android: "Android: Impostazioni > Rete e Internet > SIM > Aggiungi eSIM (il nome varia in base alla marca).",
    insert: "Spegni il telefono, inserisci la SIM e riaccendilo.",
    roaming: "All’arrivo, scegli questa SIM per i dati mobili e attiva il roaming dati.",
    guideInstall: "Guida all’installazione passo per passo",
    guidesTitle: "Guide",
    guideWhat: "Che cos’è una eSIM?",
    guideData: "Quanti dati servono in vacanza?",
    guidePhone: "Verifica che il tuo telefono sia compatibile",
    guideAll: "Vedi tutte le guide",
    why: (o) => `Ricevi questa e-mail per il tuo ordine ${o} su SpeedNetRDC.`,
  },
  nl: {
    subject: "Is alles in orde met je simkaart?",
    heading: "Is alles in orde?",
    hello: (n, p) => `Hallo ${n}, we zagen dat je pakket ${p} nog niet is gebruikt.`,
    ask: "Werkt er iets niet, neem dan contact met ons op. Voor snelle hulp stuur je ons een WhatsApp-bericht.",
    later: "Ben je gewoon nog niet op reis, dan hoef je niets te doen. Je pakket werkt alleen in de gedekte landen.",
    whatsapp: "Snelle hulp via WhatsApp",
    whatsappMessage: (o) => `Hallo SpeedNetRDC, ik heb hulp nodig bij bestelling ${o}.`,
    order: "Mijn bestelling openen",
    installTitle: "Zo stel je hem in",
    iphone: "iPhone: Instellingen > Mobiel netwerk > Voeg eSIM toe > Gebruik QR-code. De QR-code staat op je bestelpagina.",
    android: "Android: Instellingen > Netwerk en internet > Simkaarten > eSIM toevoegen (de benaming verschilt per merk).",
    insert: "Zet je telefoon uit, plaats de simkaart en zet hem weer aan.",
    roaming: "Kies bij aankomst deze sim voor mobiele data en zet dataroaming aan.",
    guideInstall: "Installatiegids stap voor stap",
    guidesTitle: "Gidsen",
    guideWhat: "Wat is een eSIM?",
    guideData: "Hoeveel data heb je nodig op vakantie?",
    guidePhone: "Controleer of je telefoon geschikt is",
    guideAll: "Bekijk al onze gidsen",
    why: (o) => `Je ontvangt deze e-mail over je bestelling ${o} bij SpeedNetRDC.`,
  },
  pt: {
    subject: "Está tudo bem com o seu SIM?",
    heading: "Está tudo bem?",
    hello: (n, p) => `Olá ${n}, reparámos que o seu plano ${p} ainda não foi utilizado.`,
    ask: "Se algo não estiver a funcionar, contacte-nos. Para ajuda prioritária, envie-nos uma mensagem no WhatsApp.",
    later: "Se ainda não viajou, não precisa de fazer nada. O seu plano funciona apenas nos países abrangidos.",
    whatsapp: "Ajuda prioritária no WhatsApp",
    whatsappMessage: (o) => `Olá SpeedNetRDC, preciso de ajuda com a encomenda ${o}.`,
    order: "Abrir a minha encomenda",
    installTitle: "Como configurar",
    iphone: "iPhone: Definições > Dados móveis > Adicionar eSIM > Usar código QR. O código QR está na página da sua encomenda.",
    android: "Android: Definições > Rede e Internet > SIM > Adicionar eSIM (o nome varia consoante a marca).",
    insert: "Desligue o telemóvel, insira o cartão SIM e volte a ligá-lo.",
    roaming: "À chegada, escolha este SIM para os dados móveis e ative o roaming de dados.",
    guideInstall: "Guia de instalação passo a passo",
    guidesTitle: "Guias",
    guideWhat: "O que é um eSIM?",
    guideData: "De quantos dados precisa nas férias?",
    guidePhone: "Confirme se o seu telemóvel é compatível",
    guideAll: "Ver todos os guias",
    why: (o) => `Recebe este e-mail devido à sua encomenda ${o} na SpeedNetRDC.`,
  },
  ar: {
    subject: "هل كل شيء على ما يرام مع شريحتك؟",
    heading: "هل كل شيء على ما يرام؟",
    hello: (n, p) => `مرحبًا ${n}، لاحظنا أنك لم تستخدم باقتك ${p} بعد.`,
    ask: "إذا كان هناك ما لا يعمل، فتواصل معنا. للحصول على مساعدة ذات أولوية، راسلنا على واتساب.",
    later: "إذا كنت لم تسافر بعد، فلا داعي لفعل أي شيء. تعمل باقتك في الدول المشمولة فقط.",
    whatsapp: "مساعدة ذات أولوية على واتساب",
    whatsappMessage: (o) => `مرحبًا SpeedNetRDC، أحتاج إلى مساعدة في الطلب ${o}.`,
    order: "فتح طلبي",
    installTitle: "طريقة الإعداد",
    iphone: "آيفون: الإعدادات > خلوي > إضافة eSIM > استخدام رمز QR. تجد الرمز في صفحة طلبك.",
    android: "أندرويد: الإعدادات > الشبكة والإنترنت > شرائح SIM > إضافة eSIM (تختلف التسمية حسب العلامة).",
    insert: "أطفئ هاتفك، وأدخل شريحة SIM، ثم شغّله من جديد.",
    roaming: "عند وصولك، اختر هذه الشريحة لبيانات الجوال وفعّل تجوال البيانات.",
    guideInstall: "دليل التثبيت خطوة بخطوة",
    guidesTitle: "أدلة",
    guideWhat: "ما هي شريحة eSIM؟",
    guideData: "كم تحتاج من البيانات في العطلة؟",
    guidePhone: "تأكد من توافق هاتفك",
    guideAll: "عرض كل الأدلة",
    why: (o) => `تصلك هذه الرسالة بخصوص طلبك ${o} لدى SpeedNetRDC.`,
  },
  zh: {
    subject: "您的 SIM 卡一切正常吗？",
    heading: "一切正常吗？",
    hello: (n, p) => `${n}，您好！我们注意到您的 ${p} 尚未使用。`,
    ask: "如果遇到任何问题，请联系我们。如需优先帮助，请通过 WhatsApp 给我们发消息。",
    later: "如果您只是还没出行，则无需任何操作。套餐仅在覆盖的国家和地区可用。",
    whatsapp: "WhatsApp 优先帮助",
    whatsappMessage: (o) => `您好 SpeedNetRDC，订单 ${o} 需要帮助。`,
    order: "查看我的订单",
    installTitle: "设置方法",
    iphone: "iPhone：设置 > 蜂窝网络 > 添加 eSIM > 使用二维码。二维码在您的订单页面上。",
    android: "Android：设置 > 网络和互联网 > SIM 卡 > 添加 eSIM（不同品牌名称可能不同）。",
    insert: "关机后插入 SIM 卡，再重新开机。",
    roaming: "抵达后，将此卡设为移动数据卡，并开启数据漫游。",
    guideInstall: "分步安装指南",
    guidesTitle: "指南",
    guideWhat: "什么是 eSIM？",
    guideData: "度假需要多少流量？",
    guidePhone: "检查您的手机是否兼容",
    guideAll: "查看全部指南",
    why: (o) => `您收到此邮件是因为您在 SpeedNetRDC 的订单 ${o}。`,
  },
  ja: {
    subject: "SIMのご利用で問題はありませんか？",
    heading: "問題はありませんか？",
    hello: (n, p) => `${n}様、${p}がまだ使われていないようです。`,
    ask: "うまく動作しない場合はご連絡ください。優先サポートはWhatsAppで承ります。",
    later: "まだ旅行前でしたら、何もする必要はありません。プランは対象の国・地域でのみ利用できます。",
    whatsapp: "WhatsAppで優先サポート",
    whatsappMessage: (o) => `SpeedNetRDC様、注文${o}についてサポートをお願いします。`,
    order: "注文ページを開く",
    installTitle: "設定方法",
    iphone: "iPhone：設定 > モバイル通信 > eSIMを追加 > QRコードを使用。QRコードは注文ページにあります。",
    android: "Android：設定 > ネットワークとインターネット > SIM > eSIMを追加（メーカーにより表記が異なります）。",
    insert: "電源を切ってSIMカードを入れ、再び電源を入れてください。",
    roaming: "到着したら、このSIMをモバイルデータに設定し、データローミングをオンにしてください。",
    guideInstall: "インストール手順ガイド",
    guidesTitle: "ガイド",
    guideWhat: "eSIMとは？",
    guideData: "旅行にはどのくらいのデータが必要？",
    guidePhone: "お使いの端末の対応を確認",
    guideAll: "すべてのガイドを見る",
    why: (o) => `このメールはSpeedNetRDCでのご注文${o}に関してお送りしています。`,
  },
  ko: {
    subject: "SIM 사용에 문제가 없으신가요?",
    heading: "문제가 없으신가요?",
    hello: (n, p) => `${n}님, ${p}을(를) 아직 사용하지 않으신 것 같습니다.`,
    ask: "작동하지 않는 부분이 있으면 연락해 주세요. 우선 지원은 WhatsApp으로 메시지를 보내 주세요.",
    later: "아직 여행 전이라면 아무것도 하실 필요가 없습니다. 요금제는 해당 국가에서만 작동합니다.",
    whatsapp: "WhatsApp 우선 지원",
    whatsappMessage: (o) => `안녕하세요 SpeedNetRDC, 주문 ${o} 관련 도움이 필요합니다.`,
    order: "내 주문 열기",
    installTitle: "설정 방법",
    iphone: "iPhone: 설정 > 셀룰러 > eSIM 추가 > QR 코드 사용. QR 코드는 주문 페이지에 있습니다.",
    android: "Android: 설정 > 네트워크 및 인터넷 > SIM > eSIM 추가(제조사마다 명칭이 다를 수 있습니다).",
    insert: "휴대전화를 끄고 SIM 카드를 넣은 다음 다시 켜세요.",
    roaming: "도착하면 이 SIM을 모바일 데이터로 선택하고 데이터 로밍을 켜세요.",
    guideInstall: "단계별 설치 가이드",
    guidesTitle: "가이드",
    guideWhat: "eSIM이란?",
    guideData: "여행에는 데이터가 얼마나 필요할까요?",
    guidePhone: "내 휴대전화 호환 여부 확인",
    guideAll: "모든 가이드 보기",
    why: (o) => `SpeedNetRDC 주문 ${o} 관련하여 보내 드리는 메일입니다.`,
  },
};

export function unusedSimEmail(opts: {
  locale: string | null;
  customerName: string;
  planName: string;
  orderNumber: string;
  accessToken: string | null;
  physical: boolean;
  baseUrl: string;
}): EmailContent {
  const locale: AppLocale = hasLocale(routing.locales, opts.locale) ? opts.locale : routing.defaultLocale;
  const t = TEXTS[locale];
  const page = (path: string) => `${opts.baseUrl}/${locale}${path}`;

  const paragraphs = [t.hello(opts.customerName, opts.planName), t.ask, t.later];
  const steps = opts.physical ? [t.insert, t.roaming] : [t.iphone, t.android, t.roaming];
  const orderUrl = opts.accessToken ? page(`/order/${opts.accessToken}`) : page("/account");
  const guides = [
    ...(opts.physical ? [] : [{ label: t.guideInstall, url: page("/blog/how-to-install-an-esim") }, { label: t.guideWhat, url: page("/blog/what-is-an-esim") }, { label: t.guidePhone, url: page("/device-compatibility") }]),
    { label: t.guideData, url: page("/blog/how-much-data-on-holiday") },
    { label: t.guideAll, url: page("/blog") },
  ];
  const whatsapp = whatsappUrl(t.whatsappMessage(opts.orderNumber));
  return {
    subject: t.subject,
    html: layout({
      dir: textDirection(locale),
      heading: t.heading,
      paragraphs,
      sections: [
        { title: t.installTitle, steps, link: { label: t.order, url: orderUrl } },
        { title: t.guidesTitle, links: guides },
      ],
      button: { label: t.whatsapp, url: whatsapp },
      hideLinkText: true,
      footnote: `${t.why(opts.orderNumber)} WhatsApp: ${SUPPORT_PHONE}`,
    }),
    text: plain([
      ...paragraphs,
      `${t.whatsapp}: ${whatsapp}`,
      t.installTitle,
      ...steps,
      `${t.order}: ${orderUrl}`,
      t.guidesTitle,
      ...guides.map((g) => `${g.label}: ${g.url}`),
      t.why(opts.orderNumber),
    ]),
  };
}

// "Your plan works only in its countries": sent when a SIM is seen outside them.

const OUTSIDE: Record<AppLocale, { subject: string; heading: string; body: (name: string, plan: string) => string; how: string }> = {
  en: {
    subject: "Your plan works only in the countries it covers",
    heading: "A note about where your plan works",
    body: (n, p) => `Hi ${n}, your SIM with the plan ${p} was seen in a country the plan doesn’t cover.`,
    how: "Outside the covered countries you won’t have internet with it. This is not a fault with the SIM, and there is nothing to replace. The covered countries are listed on your order page.",
  },
  fr: {
    subject: "Votre forfait ne fonctionne que dans les pays couverts",
    heading: "Où fonctionne votre forfait",
    body: (n, p) => `Bonjour ${n}, votre SIM avec le forfait ${p} a été détectée dans un pays que ce forfait ne couvre pas.`,
    how: "En dehors des pays couverts, vous n’aurez pas Internet avec elle. Ce n’est pas un défaut de la SIM et il n’y a rien à remplacer. La liste des pays couverts figure sur la page de votre commande.",
  },
  de: {
    subject: "Ihr Tarif funktioniert nur in den abgedeckten Ländern",
    heading: "Wo Ihr Tarif funktioniert",
    body: (n, p) => `Hallo ${n}, Ihre SIM mit dem Tarif ${p} wurde in einem Land erkannt, das der Tarif nicht abdeckt.`,
    how: "Außerhalb der abgedeckten Länder haben Sie damit kein Internet. Das ist kein Fehler der SIM und sie muss nicht ersetzt werden. Die abgedeckten Länder finden Sie auf Ihrer Bestellseite.",
  },
  es: {
    subject: "Tu plan solo funciona en los países que cubre",
    heading: "Dónde funciona tu plan",
    body: (n, p) => `Hola ${n}, hemos detectado tu SIM con el plan ${p} en un país que el plan no cubre.`,
    how: "Fuera de los países cubiertos no tendrás internet con ella. No es un fallo de la SIM y no hay que sustituirla. Los países cubiertos aparecen en la página de tu pedido.",
  },
  it: {
    subject: "Il tuo piano funziona solo nei paesi coperti",
    heading: "Dove funziona il tuo piano",
    body: (n, p) => `Ciao ${n}, la tua SIM con il piano ${p} è stata rilevata in un paese non coperto dal piano.`,
    how: "Fuori dai paesi coperti non avrai internet con questa SIM. Non è un guasto e non serve sostituirla. I paesi coperti sono elencati nella pagina del tuo ordine.",
  },
  nl: {
    subject: "Je pakket werkt alleen in de gedekte landen",
    heading: "Waar je pakket werkt",
    body: (n, p) => `Hallo ${n}, je simkaart met het pakket ${p} is gezien in een land dat niet onder het pakket valt.`,
    how: "Buiten de gedekte landen heb je er geen internet mee. Dat is geen storing en de simkaart hoeft niet vervangen te worden. De gedekte landen staan op je bestelpagina.",
  },
  pt: {
    subject: "O seu plano funciona apenas nos países abrangidos",
    heading: "Onde funciona o seu plano",
    body: (n, p) => `Olá ${n}, o seu SIM com o plano ${p} foi detetado num país que o plano não abrange.`,
    how: "Fora dos países abrangidos não terá internet com ele. Não é uma avaria do SIM e não é preciso substituí-lo. Os países abrangidos estão indicados na página da sua encomenda.",
  },
  ar: {
    subject: "تعمل باقتك في الدول المشمولة فقط",
    heading: "أين تعمل باقتك",
    body: (n, p) => `مرحبًا ${n}، رُصدت شريحتك ذات الباقة ${p} في دولة لا تشملها الباقة.`,
    how: "خارج الدول المشمولة لن يتوفر لك الإنترنت عبرها. هذا ليس عطلًا في الشريحة ولا حاجة لاستبدالها. تجد قائمة الدول المشمولة في صفحة طلبك.",
  },
  zh: {
    subject: "您的套餐仅在覆盖的国家和地区可用",
    heading: "套餐的适用范围",
    body: (n, p) => `${n}，您好！我们发现使用 ${p} 套餐的 SIM 卡目前位于套餐未覆盖的国家或地区。`,
    how: "在覆盖范围之外，此卡无法上网。这不是 SIM 卡故障，无需更换。覆盖的国家和地区列在您的订单页面上。",
  },
  ja: {
    subject: "プランは対象の国・地域でのみ使えます",
    heading: "ご利用いただける地域について",
    body: (n, p) => `${n}様、${p}のSIMがプランの対象外の国で確認されました。`,
    how: "対象外の地域では、このSIMでインターネットに接続できません。SIMの不具合ではないため、交換の必要はありません。対象の国は注文ページでご確認いただけます。",
  },
  ko: {
    subject: "요금제는 해당 국가에서만 작동합니다",
    heading: "요금제 이용 가능 지역 안내",
    body: (n, p) => `${n}님, ${p} 요금제 SIM이 해당 요금제가 지원하지 않는 국가에서 확인되었습니다.`,
    how: "지원 국가 밖에서는 이 SIM으로 인터넷을 사용할 수 없습니다. SIM 고장이 아니며 교체할 필요가 없습니다. 지원 국가는 주문 페이지에서 확인하실 수 있습니다.",
  },
};

export function outsideCoverageEmail(opts: { locale: string | null; customerName: string; planName: string; orderNumber: string; accessToken: string | null; baseUrl: string }): EmailContent {
  const locale: AppLocale = hasLocale(routing.locales, opts.locale) ? opts.locale : routing.defaultLocale;
  const t = TEXTS[locale];
  const o = OUTSIDE[locale];
  const orderUrl = `${opts.baseUrl}/${locale}${opts.accessToken ? `/order/${opts.accessToken}` : "/account"}`;
  const whatsapp = whatsappUrl(t.whatsappMessage(opts.orderNumber));
  const paragraphs = [o.body(opts.customerName, opts.planName), o.how, t.roaming];
  return {
    subject: o.subject,
    html: layout({
      dir: textDirection(locale),
      heading: o.heading,
      paragraphs,
      button: { label: t.order, url: orderUrl },
      secondButton: { label: t.whatsapp, url: whatsapp },
      hideLinkText: true,
      footnote: `${t.why(opts.orderNumber)} WhatsApp: ${SUPPORT_PHONE}`,
    }),
    text: plain([...paragraphs, `${t.order}: ${orderUrl}`, `${t.whatsapp}: ${whatsapp}`, t.why(opts.orderNumber)]),
  };
}

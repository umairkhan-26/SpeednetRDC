// The Privacy Policy's wording about Google and TikTok. It appears only when
// their IDs are set (src/lib/tracking/vendors.ts); with Meta alone the policy
// reads exactly as written in the privacy-*.tsx files. Plain statements of what
// the site's code sends (src/lib/tracking): keep the two in step.

import type { ReactNode } from "react";
import { P, UL } from "@/components/legal/LegalPage";
import { languageTag, type AppLocale } from "@/i18n/routing";
import { enabledVendors, GA_ID, GOOGLE_ADS_ID, VENDOR_NAMES } from "@/lib/tracking/vendors";

interface Texts {
  noSale: (partners: string) => string;
  consentCookie: string;
  /** `cookies`: how long each tool's cookies last. */
  retention: (cookies: string) => string;
  lasts: (company: string, duration: string) => string;
  durations: { meta: string; google: string; tiktok: string };
  googleTitle: string;
  tiktokTitle: string;
  onlyIfAccept: string;
  nothingLoaded: (company: string) => string;
  /** Google only: what the tag does before the visitor chooses (advanced Consent Mode). */
  googleCookieless: string;
  noSaleGoogle: string;
  sets: (tool: string, cookies: string) => string;
  receives: (company: string) => string;
  items: [string, string, string];
  technical: (company: string) => string;
  basis: (company: string, address: string) => string;
  together: string;
  shareGoogle: string;
  shareTiktok: string;
  googleTool: string;
  tiktokTool: string;
  upTo: { twoYears: string; ninetyDays: string; thirteenMonths: string };
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    noSale: (p) => `We do not sell your personal data. Only if you accept advertising and analytics cookies do we share limited information with ${p} to measure and improve our ads (see section 3).`,
    consentCookie: "remembers whether you accepted or rejected advertising and analytics cookies, for 6 months.",
    retention: (c) => `Your cookie choice: 6 months, then we ask again. Advertising and analytics cookies, until they expire or you reject them: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "up to 90 days", google: "up to 2 years", tiktok: "up to 13 months" },
    googleTitle: "Google advertising and analytics cookies",
    tiktokTitle: "TikTok advertising cookies",
    onlyIfAccept: "(only if you accept).",
    nothingLoaded: (c) => `Nothing from ${c} is loaded until you click “Accept”.`,
    googleCookieless: "Before you choose, and if you reject, the Google tag still loads in a limited mode: it sets no cookies, and Google receives only cookieless signals (that a page was viewed, a checkout started or a purchase made, with the order value, currency and number, and with ad click identifiers removed), which it uses to estimate ad results in total. Legal basis for these signals: our legitimate interest in measuring whether our ads work.",
    noSaleGoogle: "Google also receives limited cookieless signals before you choose (see section 3).",
    sets: (tool, cookies) => `If you accept, ${tool} sets cookies such as ${cookies}.`,
    receives: (c) => `${c} then receives:`,
    items: ["the pages you visit and basic actions on them, such as scrolling or clicking links;", "when you start checking out;", "when you buy: the order value, currency, plan and order number."],
    technical: (c) => `As with any request from your browser, ${c} also receives your IP address and browser details. We do not send ${c} your name or email address.`,
    basis: (c, address) => `Legal basis: your consent. What ${c} does with this information is covered by its own privacy policy (${address}).`,
    together: "“Accept” and “Reject” cover all of these tools together. Choosing “Reject” later also removes their cookies from your browser; information already sent stays with these companies.",
    shareGoogle: "Google Ireland Limited (advertising and analytics measurement): cookieless signals on every visit, and measurement with cookies only if you accept them;",
    shareTiktok: "TikTok Technology Limited (advertising measurement), only if you accept these cookies;",
    googleTool: "the Google tag",
    tiktokTool: "the TikTok Pixel",
    upTo: { twoYears: "up to 2 years", ninetyDays: "90 days", thirteenMonths: "up to 13 months" },
  },
  fr: {
    noSale: (p) => `Nous ne vendons pas vos données personnelles. Nous ne partageons des informations limitées avec ${p}, pour mesurer et améliorer nos publicités, que si vous acceptez les cookies publicitaires et de mesure d’audience (voir l’article 3).`,
    consentCookie: "mémorise si vous avez accepté ou refusé les cookies publicitaires et de mesure d’audience, pendant 6 mois.",
    retention: (c) => `Votre choix de cookies : 6 mois, après quoi nous vous le redemandons. Cookies publicitaires et de mesure d’audience, jusqu’à leur expiration ou à votre refus : ${c}.`,
    lasts: (company, d) => `${company} : ${d}`,
    durations: { meta: "jusqu’à 90 jours", google: "jusqu’à 2 ans", tiktok: "jusqu’à 13 mois" },
    googleTitle: "Cookies publicitaires et de mesure d’audience Google",
    tiktokTitle: "Cookies publicitaires TikTok",
    onlyIfAccept: "(uniquement si vous les acceptez).",
    nothingLoaded: (c) => `Rien de ${c} n’est chargé tant que vous n’avez pas cliqué sur « Accepter ».`,
    googleCookieless: "Avant votre choix, et si vous refusez, la balise Google se charge quand même dans un mode limité : elle ne dépose aucun cookie, et Google ne reçoit que des signaux sans cookies (une page consultée, un paiement commencé ou un achat effectué, avec le montant, la devise et le numéro de commande, sans les identifiants de clic publicitaire), qu’il utilise pour estimer les résultats des publicités dans leur ensemble. Base légale de ces signaux : notre intérêt légitime à mesurer l’efficacité de nos publicités.",
    noSaleGoogle: "Google reçoit aussi des signaux limités sans cookies avant votre choix (voir la section 3).",
    sets: (tool, cookies) => `Si vous acceptez, ${tool} dépose des cookies tels que ${cookies}.`,
    receives: (c) => `${c} reçoit alors :`,
    items: ["les pages que vous visitez et vos actions de base sur celles-ci, comme le défilement ou les clics sur des liens ;", "le moment où vous commencez le paiement ;", "lors d’un achat : la valeur de la commande, la devise, le forfait et le numéro de commande."],
    technical: (c) => `Comme pour toute requête de votre navigateur, ${c} reçoit aussi votre adresse IP et des informations sur votre navigateur. Nous n’envoyons à ${c} ni votre nom ni votre adresse e-mail.`,
    basis: (c, address) => `Base légale : votre consentement. L’usage que ${c} fait de ces informations relève de sa propre politique de confidentialité (${address}).`,
    together: "« Accepter » et « Refuser » portent sur tous ces outils ensemble. Si vous choisissez « Refuser » par la suite, leurs cookies sont aussi supprimés de votre navigateur ; les informations déjà envoyées restent chez ces entreprises.",
    shareGoogle: "Google Ireland Limited (mesure publicitaire et d’audience) : des signaux sans cookies à chaque visite, et une mesure avec cookies uniquement si vous les acceptez ;",
    shareTiktok: "TikTok Technology Limited (mesure publicitaire), uniquement si vous acceptez ces cookies ;",
    googleTool: "la balise Google",
    tiktokTool: "le Pixel TikTok",
    upTo: { twoYears: "2 ans au maximum", ninetyDays: "90 jours", thirteenMonths: "13 mois au maximum" },
  },
  es: {
    noSale: (p) => `No vendemos tus datos personales. Solo si aceptas las cookies publicitarias y de análisis compartimos información limitada con ${p} para medir y mejorar nuestros anuncios (consulta el apartado 3).`,
    consentCookie: "recuerda si aceptaste o rechazaste las cookies publicitarias y de análisis, durante 6 meses.",
    retention: (c) => `Tu elección de cookies: 6 meses; después volvemos a preguntarte. Cookies publicitarias y de análisis, hasta que caduquen o las rechaces: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "hasta 90 días", google: "hasta 2 años", tiktok: "hasta 13 meses" },
    googleTitle: "Cookies publicitarias y de análisis de Google",
    tiktokTitle: "Cookies publicitarias de TikTok",
    onlyIfAccept: "(solo si las aceptas).",
    nothingLoaded: (c) => `No se carga nada de ${c} hasta que pulsas «Aceptar».`,
    googleCookieless: "Antes de que elijas, y si rechazas, la etiqueta de Google se carga igualmente en un modo limitado: no instala cookies y Google solo recibe señales sin cookies (que se vio una página, se inició un pago o se hizo una compra, con el importe, la moneda y el número del pedido, y sin identificadores de clic en anuncios), que usa para estimar los resultados de los anuncios en conjunto. Base legal de estas señales: nuestro interés legítimo en medir si nuestros anuncios funcionan.",
    noSaleGoogle: "Google también recibe señales limitadas sin cookies antes de que elijas (ver la sección 3).",
    sets: (tool, cookies) => `Si aceptas, ${tool} instala cookies como ${cookies}.`,
    receives: (c) => `${c} recibe entonces:`,
    items: ["las páginas que visitas y acciones básicas en ellas, como desplazarte o pulsar enlaces;", "cuándo empiezas el pago;", "cuando compras: el importe del pedido, la moneda, el plan y el número de pedido."],
    technical: (c) => `Como en cualquier petición de tu navegador, ${c} recibe además tu dirección IP y datos del navegador. No enviamos a ${c} tu nombre ni tu correo electrónico.`,
    basis: (c, address) => `Base legal: tu consentimiento. Lo que ${c} haga con esta información se rige por su propia política de privacidad (${address}).`,
    together: "«Aceptar» y «Rechazar» se aplican a todas estas herramientas a la vez. Si más adelante eliges «Rechazar», sus cookies también se borran de tu navegador; la información ya enviada permanece en esas empresas.",
    shareGoogle: "Google Ireland Limited (medición publicitaria y de audiencia): señales sin cookies en cada visita, y medición con cookies solo si las aceptas;",
    shareTiktok: "TikTok Technology Limited (medición publicitaria), solo si aceptas estas cookies;",
    googleTool: "la etiqueta de Google",
    tiktokTool: "el píxel de TikTok",
    upTo: { twoYears: "hasta 2 años", ninetyDays: "90 días", thirteenMonths: "hasta 13 meses" },
  },
  pt: {
    noSale: (p) => `Não vendemos os seus dados pessoais. Só se aceitar os cookies de publicidade e de análise partilhamos informações limitadas com ${p} para medir e melhorar os nossos anúncios (ver secção 3).`,
    consentCookie: "memoriza se aceitou ou recusou os cookies de publicidade e de análise, durante 6 meses.",
    retention: (c) => `A sua escolha de cookies: 6 meses; depois voltamos a perguntar. Cookies de publicidade e de análise, até expirarem ou até os rejeitar: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "até 90 dias", google: "até 2 anos", tiktok: "até 13 meses" },
    googleTitle: "Cookies de publicidade e de análise da Google",
    tiktokTitle: "Cookies de publicidade do TikTok",
    onlyIfAccept: "(apenas se aceitar).",
    nothingLoaded: (c) => `Nada de ${c} é carregado até clicar em «Aceitar».`,
    googleCookieless: "Antes de escolher, e se recusar, a etiqueta da Google carrega na mesma num modo limitado: não instala cookies e a Google só recebe sinais sem cookies (que uma página foi vista, um pagamento iniciado ou uma compra feita, com o valor, a moeda e o número da encomenda, e sem identificadores de clique em anúncios), que usa para estimar os resultados dos anúncios no total. Fundamento jurídico destes sinais: o nosso interesse legítimo em medir se os nossos anúncios funcionam.",
    noSaleGoogle: "A Google também recebe sinais limitados sem cookies antes de escolher (ver a secção 3).",
    sets: (tool, cookies) => `Se aceitar, ${tool} instala cookies como ${cookies}.`,
    receives: (c) => `${c} recebe então:`,
    items: ["as páginas que visita e ações básicas nelas, como deslocar-se ou clicar em ligações;", "quando começa o pagamento;", "quando compra: o valor da encomenda, a moeda, o plano e o número da encomenda."],
    technical: (c) => `Como em qualquer pedido do seu navegador, ${c} recebe também o seu endereço IP e dados do navegador. Não enviamos a ${c} o seu nome nem o seu e-mail.`,
    basis: (c, address) => `Fundamento jurídico: o seu consentimento. O que ${c} faz com estas informações é regido pela sua própria política de privacidade (${address}).`,
    together: "«Aceitar» e «Rejeitar» aplicam-se a todas estas ferramentas em conjunto. Se mais tarde escolher «Rejeitar», os respetivos cookies são também removidos do seu navegador; as informações já enviadas permanecem nessas empresas.",
    shareGoogle: "Google Ireland Limited (medição publicitária e de audiências): sinais sem cookies em cada visita, e medição com cookies apenas se os aceitar;",
    shareTiktok: "TikTok Technology Limited (medição publicitária), apenas se aceitar estes cookies;",
    googleTool: "a etiqueta Google",
    tiktokTool: "o Pixel do TikTok",
    upTo: { twoYears: "até 2 anos", ninetyDays: "90 dias", thirteenMonths: "até 13 meses" },
  },
  nl: {
    noSale: (p) => `We verkopen je persoonsgegevens niet. Alleen als je advertentie- en analysecookies accepteert, delen we beperkte informatie met ${p} om onze advertenties te meten en te verbeteren (zie onderdeel 3).`,
    consentCookie: "onthoudt 6 maanden of je advertentie- en analysecookies hebt aanvaard of geweigerd.",
    retention: (c) => `Je cookiekeuze: 6 maanden, daarna vragen we het opnieuw. Advertentie- en analysecookies, tot ze verlopen of tot je ze weigert: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "maximaal 90 dagen", google: "maximaal 2 jaar", tiktok: "maximaal 13 maanden" },
    googleTitle: "Advertentie- en analysecookies van Google",
    tiktokTitle: "Advertentiecookies van TikTok",
    onlyIfAccept: "(alleen als je accepteert).",
    nothingLoaded: (c) => `Er wordt niets van ${c} geladen totdat je op “Accepteren” klikt.`,
    googleCookieless: "Voordat je kiest, en als je weigert, laadt de Google-tag toch in een beperkte modus: hij plaatst geen cookies en Google ontvangt alleen signalen zonder cookies (dat een pagina is bekeken, een betaling is gestart of een aankoop is gedaan, met bedrag, valuta en bestelnummer, en zonder klik-ID’s van advertenties), die Google gebruikt om advertentieresultaten in totaal te schatten. Rechtsgrond voor deze signalen: ons gerechtvaardigd belang om te meten of onze advertenties werken.",
    noSaleGoogle: "Google ontvangt ook beperkte signalen zonder cookies voordat je kiest (zie sectie 3).",
    sets: (tool, cookies) => `Als je accepteert, plaatst ${tool} cookies zoals ${cookies}.`,
    receives: (c) => `${c} ontvangt dan:`,
    items: ["de pagina’s die je bezoekt en eenvoudige handelingen daarop, zoals scrollen of op links klikken;", "wanneer je begint met afrekenen;", "wanneer je koopt: het orderbedrag, de valuta, het pakket en het ordernummer."],
    technical: (c) => `Zoals bij elk verzoek van je browser ontvangt ${c} ook je IP-adres en browsergegevens. We sturen ${c} niet je naam of e-mailadres.`,
    basis: (c, address) => `Rechtsgrond: je toestemming. Wat ${c} met deze informatie doet, valt onder het eigen privacybeleid van dat bedrijf (${address}).`,
    together: "“Accepteren” en “Weigeren” gelden voor al deze hulpmiddelen samen. Kies je later “Weigeren”, dan worden hun cookies ook uit je browser verwijderd; reeds verzonden informatie blijft bij deze bedrijven.",
    shareGoogle: "Google Ireland Limited (meting van advertenties en bezoek): signalen zonder cookies bij elk bezoek, en meting met cookies alleen als je ze accepteert;",
    shareTiktok: "TikTok Technology Limited (advertentiemeting), alleen als je deze cookies accepteert;",
    googleTool: "de Google-tag",
    tiktokTool: "de TikTok-pixel",
    upTo: { twoYears: "maximaal 2 jaar", ninetyDays: "90 dagen", thirteenMonths: "maximaal 13 maanden" },
  },
  de: {
    noSale: (p) => `Wir verkaufen Ihre personenbezogenen Daten nicht. Nur wenn Sie Werbe- und Analyse-Cookies akzeptieren, teilen wir begrenzte Informationen mit ${p}, um unsere Anzeigen zu messen und zu verbessern (siehe Abschnitt 3).`,
    consentCookie: "merkt sich 6 Monate lang, ob Sie Werbe- und Analyse-Cookies akzeptiert oder abgelehnt haben.",
    retention: (c) => `Ihre Cookie-Wahl: 6 Monate, danach fragen wir erneut. Werbe- und Analyse-Cookies, bis sie ablaufen oder Sie sie ablehnen: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "bis zu 90 Tage", google: "bis zu 2 Jahre", tiktok: "bis zu 13 Monate" },
    googleTitle: "Werbe- und Analyse-Cookies von Google",
    tiktokTitle: "Werbe-Cookies von TikTok",
    onlyIfAccept: "(nur wenn Sie akzeptieren).",
    nothingLoaded: (c) => `Von ${c} wird nichts geladen, bevor Sie auf „Akzeptieren“ klicken.`,
    googleCookieless: "Bevor Sie wählen und wenn Sie ablehnen, wird das Google-Tag trotzdem in einem eingeschränkten Modus geladen: Es setzt keine Cookies, und Google erhält nur cookielose Signale (dass eine Seite aufgerufen, ein Bezahlvorgang begonnen oder ein Kauf getätigt wurde, mit Bestellwert, Währung und Bestellnummer, ohne Anzeigen-Klick-IDs), mit denen Google Anzeigenergebnisse insgesamt schätzt. Rechtsgrundlage für diese Signale: unser berechtigtes Interesse, die Wirkung unserer Anzeigen zu messen.",
    noSaleGoogle: "Google erhält außerdem eingeschränkte cookielose Signale, bevor Sie wählen (siehe Abschnitt 3).",
    sets: (tool, cookies) => `Wenn Sie akzeptieren, setzt ${tool} Cookies wie ${cookies}.`,
    receives: (c) => `${c} erhält dann:`,
    items: ["die Seiten, die Sie besuchen, und einfache Aktionen darauf, etwa Scrollen oder Klicks auf Links;", "den Beginn Ihres Bezahlvorgangs;", "bei einem Kauf: Bestellwert, Währung, Tarif und Bestellnummer."],
    technical: (c) => `Wie bei jeder Anfrage Ihres Browsers erhält ${c} auch Ihre IP-Adresse und Angaben zu Ihrem Browser. Wir senden ${c} weder Ihren Namen noch Ihre E-Mail-Adresse.`,
    basis: (c, address) => `Rechtsgrundlage: Ihre Einwilligung. Was ${c} mit diesen Informationen tut, richtet sich nach der eigenen Datenschutzerklärung des Unternehmens (${address}).`,
    together: "„Akzeptieren“ und „Ablehnen“ gelten für alle diese Werkzeuge zusammen. Wählen Sie später „Ablehnen“, werden auch deren Cookies aus Ihrem Browser entfernt; bereits gesendete Informationen verbleiben bei diesen Unternehmen.",
    shareGoogle: "Google Ireland Limited (Werbe- und Reichweitenmessung): cookielose Signale bei jedem Besuch, und Messung mit Cookies nur, wenn Sie diese akzeptieren;",
    shareTiktok: "TikTok Technology Limited (Werbemessung), nur wenn Sie diese Cookies akzeptieren;",
    googleTool: "das Google-Tag",
    tiktokTool: "das TikTok-Pixel",
    upTo: { twoYears: "bis zu 2 Jahre", ninetyDays: "90 Tage", thirteenMonths: "bis zu 13 Monate" },
  },
  it: {
    noSale: (p) => `Non vendiamo i tuoi dati personali. Solo se accetti i cookie pubblicitari e di analisi condividiamo informazioni limitate con ${p} per misurare e migliorare le nostre pubblicità (vedi la sezione 3).`,
    consentCookie: "ricorda per 6 mesi se hai accettato o rifiutato i cookie pubblicitari e di analisi.",
    retention: (c) => `La tua scelta sui cookie: 6 mesi, poi te la chiediamo di nuovo. Cookie pubblicitari e di analisi, fino alla scadenza o al tuo rifiuto: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "fino a 90 giorni", google: "fino a 2 anni", tiktok: "fino a 13 mesi" },
    googleTitle: "Cookie pubblicitari e di analisi di Google",
    tiktokTitle: "Cookie pubblicitari di TikTok",
    onlyIfAccept: "(solo se li accetti).",
    nothingLoaded: (c) => `Nulla di ${c} viene caricato finché non clicchi su “Accetta”.`,
    googleCookieless: "Prima della tua scelta, e se rifiuti, il tag di Google si carica comunque in una modalità limitata: non imposta cookie e Google riceve solo segnali senza cookie (che una pagina è stata vista, un pagamento avviato o un acquisto effettuato, con importo, valuta e numero dell’ordine, senza identificatori di clic sugli annunci), che usa per stimare i risultati degli annunci nel complesso. Base giuridica di questi segnali: il nostro legittimo interesse a misurare se i nostri annunci funzionano.",
    noSaleGoogle: "Google riceve anche segnali limitati senza cookie prima della tua scelta (vedi la sezione 3).",
    sets: (tool, cookies) => `Se accetti, ${tool} installa cookie come ${cookies}.`,
    receives: (c) => `${c} riceve quindi:`,
    items: ["le pagine che visiti e le azioni di base su di esse, come lo scorrimento o i clic sui link;", "quando inizi il pagamento;", "quando acquisti: il valore dell’ordine, la valuta, il piano e il numero dell’ordine."],
    technical: (c) => `Come per ogni richiesta del tuo browser, ${c} riceve anche il tuo indirizzo IP e i dati del browser. Non inviamo a ${c} il tuo nome né la tua e-mail.`,
    basis: (c, address) => `Base giuridica: il tuo consenso. L’uso che ${c} fa di queste informazioni è disciplinato dalla sua informativa sulla privacy (${address}).`,
    together: "“Accetta” e “Rifiuta” valgono per tutti questi strumenti insieme. Se in seguito scegli “Rifiuta”, anche i loro cookie vengono rimossi dal tuo browser; le informazioni già inviate restano a queste aziende.",
    shareGoogle: "Google Ireland Limited (misurazione pubblicitaria e delle visite): segnali senza cookie a ogni visita, e misurazione con cookie solo se li accetti;",
    shareTiktok: "TikTok Technology Limited (misurazione pubblicitaria), solo se accetti questi cookie;",
    googleTool: "il tag Google",
    tiktokTool: "il Pixel di TikTok",
    upTo: { twoYears: "fino a 2 anni", ninetyDays: "90 giorni", thirteenMonths: "fino a 13 mesi" },
  },
  ar: {
    noSale: (p) => `نحن لا نبيع بياناتك الشخصية. ولا نشارك معلومات محدودة مع ${p} لقياس إعلاناتنا وتحسينها إلا إذا قبلت ملفات تعريف ارتباط الإعلانات والتحليلات (انظر القسم 3).`,
    consentCookie: "يتذكر لمدة 6 أشهر قبولك أو رفضك ملفات تعريف ارتباط الإعلانات والتحليلات.",
    retention: (c) => `اختيارك لملفات تعريف الارتباط: 6 أشهر، ثم نسألك من جديد. ملفات تعريف ارتباط الإعلانات والتحليلات، حتى انتهاء صلاحيتها أو رفضك لها: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "حتى 90 يومًا", google: "حتى سنتين", tiktok: "حتى 13 شهرًا" },
    googleTitle: "ملفات تعريف ارتباط الإعلانات والتحليلات من Google",
    tiktokTitle: "ملفات تعريف ارتباط الإعلانات من TikTok",
    onlyIfAccept: "(فقط إذا قبلت).",
    nothingLoaded: (c) => `لا يُحمَّل أي شيء من ${c} قبل أن تنقر «قبول».`,
    googleCookieless: "قبل أن تختار، وإذا رفضت، يُحمَّل وسم Google رغم ذلك في وضع محدود: لا يحفظ أي ملفات تعريف ارتباط، ولا تتلقى Google سوى إشارات بدون ملفات تعريف الارتباط (أنه تمت مشاهدة صفحة أو بدء دفع أو إتمام شراء، مع قيمة الطلب وعملته ورقمه، ومن دون معرّفات النقر على الإعلانات)، وتستخدمها لتقدير نتائج الإعلانات إجمالًا. الأساس القانوني لهذه الإشارات: مصلحتنا المشروعة في قياس فعالية إعلاناتنا.",
    noSaleGoogle: "تتلقى Google أيضًا إشارات محدودة بدون ملفات تعريف الارتباط قبل أن تختار (انظر القسم 3).",
    sets: (tool, cookies) => `إذا قبلت، تضع ${tool} ملفات تعريف ارتباط مثل ${cookies}.`,
    receives: (c) => `وتتلقى ${c} عندئذ:`,
    items: ["الصفحات التي تزورها وتصرفاتك الأساسية فيها، مثل التمرير أو النقر على الروابط؛", "وقت بدئك الدفع؛", "عند الشراء: قيمة الطلب والعملة والباقة ورقم الطلب."],
    technical: (c) => `كما في أي طلب من متصفحك، تتلقى ${c} أيضًا عنوان IP الخاص بك وبيانات المتصفح. ولا نرسل إلى ${c} اسمك أو بريدك الإلكتروني.`,
    basis: (c, address) => `الأساس القانوني: موافقتك. ويخضع ما تفعله ${c} بهذه المعلومات لسياسة الخصوصية الخاصة بها (${address}).`,
    together: "ينطبق «قبول» و«رفض» على جميع هذه الأدوات معًا. وإذا اخترت «رفض» لاحقًا فستُحذف أيضًا ملفات تعريف الارتباط الخاصة بها من متصفحك؛ أما المعلومات التي أُرسلت بالفعل فتبقى لدى هذه الشركات.",
    shareGoogle: "Google Ireland Limited (قياس الإعلانات والزيارات): إشارات بدون ملفات تعريف الارتباط في كل زيارة، وقياس باستخدام ملفات تعريف الارتباط فقط إذا قبلتها؛",
    shareTiktok: "TikTok Technology Limited (قياس الإعلانات)، فقط إذا قبلت هذه الملفات؛",
    googleTool: "علامة Google",
    tiktokTool: "بكسل TikTok",
    upTo: { twoYears: "حتى سنتين", ninetyDays: "90 يومًا", thirteenMonths: "حتى 13 شهرًا" },
  },
  zh: {
    noSale: (p) => `我们不出售您的个人数据。只有在您接受广告和分析 Cookie 时，我们才会与 ${p} 共享有限信息，用于衡量和改进广告（见第 3 条）。`,
    consentCookie: "记住您接受还是拒绝了广告和分析 Cookie，为期 6 个月。",
    retention: (c) => `您的 Cookie 选择：6 个月，之后我们会再次询问。广告和分析 Cookie 保存至过期或您拒绝：${c}。`,
    lasts: (company, d) => `${company}：${d}`,
    durations: { meta: "最长 90 天", google: "最长 2 年", tiktok: "最长 13 个月" },
    googleTitle: "Google 广告和分析 Cookie",
    tiktokTitle: "TikTok 广告 Cookie",
    onlyIfAccept: "（仅在您接受时）。",
    nothingLoaded: (c) => `在您点击“接受”之前，不会加载任何来自 ${c} 的内容。`,
    googleCookieless: "在您做出选择之前，以及您拒绝后，Google 代码仍会以受限模式加载：它不设置任何 Cookie，Google 只会收到不使用 Cookie 的信号（某个页面被浏览、开始结账或完成购买，以及订单金额、币种和编号，并去除广告点击标识符），用于估算广告的总体效果。这些信号的法律依据：我们衡量广告效果的正当利益。",
    noSaleGoogle: "在您做出选择之前，Google 也会收到有限的、不使用 Cookie 的信号（见第 3 节）。",
    sets: (tool, cookies) => `如果您接受，${tool} 会设置 ${cookies} 等 Cookie。`,
    receives: (c) => `之后 ${c} 会收到：`,
    items: ["您访问的页面以及在页面上的基本操作，例如滚动或点击链接；", "您开始结账的时间；", "当您购买时：订单金额、货币、套餐和订单号。"],
    technical: (c) => `与您浏览器发出的任何请求一样，${c} 还会收到您的 IP 地址和浏览器信息。我们不会向 ${c} 发送您的姓名或邮箱地址。`,
    basis: (c, address) => `法律依据：您的同意。${c} 如何处理这些信息适用其自己的隐私政策（${address}）。`,
    together: "“接受”和“拒绝”同时适用于所有这些工具。之后选择“拒绝”也会从您的浏览器删除它们的 Cookie；已经发送的信息仍保留在这些公司。",
    shareGoogle: "Google Ireland Limited（广告和分析衡量）：每次访问时发送不使用 Cookie 的信号，仅在您接受时才进行使用 Cookie 的衡量；",
    shareTiktok: "TikTok Technology Limited（广告衡量），仅在您接受这些 Cookie 时；",
    googleTool: "Google 代码",
    tiktokTool: "TikTok Pixel",
    upTo: { twoYears: "最长 2 年", ninetyDays: "90 天", thirteenMonths: "最长 13 个月" },
  },
  ja: {
    noSale: (p) => `当社は個人データを販売しません。広告・分析Cookieに同意した場合に限り、広告の効果測定と改善のために限定された情報を${p}と共有します（第3条参照）。`,
    consentCookie: "広告・分析Cookieに同意したか拒否したかを6か月間記憶します。",
    retention: (c) => `Cookieの選択：6か月（その後あらためてお尋ねします）。広告・分析Cookieは期限切れか拒否まで保持します：${c}。`,
    lasts: (company, d) => `${company}：${d}`,
    durations: { meta: "最長90日", google: "最長2年", tiktok: "最長13か月" },
    googleTitle: "Googleの広告・分析Cookie",
    tiktokTitle: "TikTokの広告Cookie",
    onlyIfAccept: "（同意した場合のみ）。",
    nothingLoaded: (c) => `「同意する」を押すまで、${c}のものは一切読み込まれません。`,
    googleCookieless: "選択する前、また拒否した場合でも、Google タグは制限モードで読み込まれます。Cookie は設定されず、Google が受け取るのは Cookie を使わない信号のみです（ページの閲覧、決済の開始、購入の完了と、注文金額・通貨・注文番号。広告クリックの識別子は除かれます）。Google はこれを広告の成果を全体として推定するために使います。これらの信号の法的根拠：広告の効果を測定するという当社の正当な利益。",
    noSaleGoogle: "選択する前にも、Google は Cookie を使わない限られた信号を受け取ります（第 3 節を参照）。",
    sets: (tool, cookies) => `同意すると、${tool}が${cookies}などのCookieを設定します。`,
    receives: (c) => `その後、${c}は次の情報を受け取ります：`,
    items: ["訪問したページと、スクロールやリンクのクリックなどの基本的な操作。", "購入手続きを始めた時。", "購入時：注文金額、通貨、プラン、注文番号。"],
    technical: (c) => `ブラウザからのあらゆるリクエストと同様に、${c}はIPアドレスとブラウザ情報も受け取ります。氏名やメールアドレスを${c}に送ることはありません。`,
    basis: (c, address) => `法的根拠：お客様の同意。${c}による情報の処理には、同社のプライバシーポリシー（${address}）が適用されます。`,
    together: "「同意する」と「拒否する」はこれらすべてのツールにまとめて適用されます。後で「拒否する」を選ぶと、それらのCookieもブラウザから削除されます。すでに送られた情報は各社に残ります。",
    shareGoogle: "Google Ireland Limited（広告・分析の測定）：訪問のたびに Cookie を使わない信号、Cookie を使う測定は同意した場合のみ",
    shareTiktok: "TikTok Technology Limited（広告の測定）。これらのCookieに同意した場合のみ",
    googleTool: "Googleタグ",
    tiktokTool: "TikTok Pixel",
    upTo: { twoYears: "最長2年", ninetyDays: "90日", thirteenMonths: "最長13か月" },
  },
  ko: {
    noSale: (p) => `당사는 개인정보를 판매하지 않습니다. 광고 및 분석 쿠키에 동의한 경우에만 광고 측정과 개선을 위해 제한된 정보를 ${p}와(과) 공유합니다(제3항 참조).`,
    consentCookie: "광고 및 분석 쿠키 동의 또는 거부 선택을 6개월간 기억합니다.",
    retention: (c) => `쿠키 선택: 6개월(이후 다시 묻습니다). 광고 및 분석 쿠키는 만료되거나 거부할 때까지 유지합니다: ${c}.`,
    lasts: (company, d) => `${company}: ${d}`,
    durations: { meta: "최대 90일", google: "최대 2년", tiktok: "최대 13개월" },
    googleTitle: "Google 광고 및 분석 쿠키",
    tiktokTitle: "TikTok 광고 쿠키",
    onlyIfAccept: "(동의한 경우에만).",
    nothingLoaded: (c) => `‘동의’를 누르기 전에는 ${c}의 어떤 것도 불러오지 않습니다.`,
    googleCookieless: "선택하기 전, 그리고 거부한 경우에도 Google 태그는 제한 모드로 로드됩니다. 쿠키를 설정하지 않으며, Google은 쿠키 없는 신호만 받습니다(페이지 조회, 결제 시작 또는 구매 완료와 주문 금액·통화·번호, 광고 클릭 식별자는 제외). Google은 이를 광고 성과를 전체적으로 추정하는 데 사용합니다. 이 신호의 법적 근거: 광고 효과를 측정하려는 당사의 정당한 이익.",
    noSaleGoogle: "선택하기 전에도 Google은 쿠키 없는 제한된 신호를 받습니다(3절 참조).",
    sets: (tool, cookies) => `동의하면 ${tool}에서 ${cookies} 등의 쿠키를 설정합니다.`,
    receives: (c) => `이후 ${c}에 전달되는 정보:`,
    items: ["방문한 페이지와 스크롤, 링크 클릭 같은 기본 동작.", "결제를 시작한 시점.", "구매 시: 주문 금액, 통화, 요금제, 주문 번호."],
    technical: (c) => `브라우저의 모든 요청과 마찬가지로 ${c}에는 IP 주소와 브라우저 정보도 전달됩니다. 당사는 이름이나 이메일 주소를 ${c}에 보내지 않습니다.`,
    basis: (c, address) => `법적 근거: 고객의 동의. ${c}의 정보 처리에는 해당 업체의 개인정보 처리방침(${address})이 적용됩니다.`,
    together: "‘동의’와 ‘거부’는 이 모든 도구에 함께 적용됩니다. 나중에 ‘거부’를 선택하면 해당 쿠키도 브라우저에서 삭제됩니다. 이미 전송된 정보는 각 업체에 남습니다.",
    shareGoogle: "Google Ireland Limited(광고 및 분석 측정): 방문할 때마다 쿠키 없는 신호, 쿠키를 사용하는 측정은 동의한 경우에만",
    shareTiktok: "TikTok Technology Limited(광고 측정), 해당 쿠키에 동의한 경우에만",
    googleTool: "Google 태그",
    tiktokTool: "TikTok Pixel",
    upTo: { twoYears: "최대 2년", ninetyDays: "90일", thirteenMonths: "최대 13개월" },
  },
};

const textsFor = (locale: string) => TEXTS[locale as AppLocale] ?? TEXTS.en;
const list = (locale: string, items: string[]) => new Intl.ListFormat(languageTag(locale), { type: "conjunction" }).format(items);
const hasMoreThanMeta = () => enabledVendors().some((vendor) => vendor !== "meta");

/** A sentence that names Meta alone, swapped for one covering every tool once Google or TikTok is on. */
export function AdSentence({ locale, name, children }: { locale: string; name: "noSale" | "consentCookie" | "retention"; children: ReactNode }) {
  if (!hasMoreThanMeta()) return <>{children}</>;
  const t = textsFor(locale);
  const vendors = enabledVendors();
  if (name === "noSale") {
    const sale = t.noSale(list(locale, vendors.map((vendor) => VENDOR_NAMES[vendor])));
    return <>{vendors.includes("google") ? `${sale} ${t.noSaleGoogle}` : sale}</>;
  }
  if (name === "retention") {
    return <>{t.retention(vendors.map((vendor) => t.lasts(VENDOR_NAMES[vendor], t.durations[vendor])).join("; "))}</>;
  }
  return (
    <>
      <strong dir="ltr">snrdc_consent</strong> — {t.consentCookie}
    </>
  );
}

/** The cookie section's paragraphs about Google and TikTok. */
export function ExtraAdCookies({ locale }: { locale: string }) {
  if (!hasMoreThanMeta()) return null;
  const t = textsFor(locale);
  const vendors = enabledVendors();

  const googleProducts = [GA_ID ? "Google Analytics" : "", GOOGLE_ADS_ID ? "Google Ads" : ""].filter(Boolean);
  const googleCookies = [
    GA_ID ? `_ga (${t.upTo.twoYears})` : "",
    GOOGLE_ADS_ID ? `_gcl_au (${t.upTo.ninetyDays})` : "",
  ].filter(Boolean);

  const sections = [
    vendors.includes("google") && {
      company: "Google",
      title: t.googleTitle,
      tool: `${t.googleTool} (${list(locale, googleProducts)})`,
      cookies: list(locale, googleCookies),
      address: "policies.google.com/privacy",
    },
    vendors.includes("tiktok") && {
      company: "TikTok",
      title: t.tiktokTitle,
      tool: t.tiktokTool,
      cookies: `_ttp (${t.upTo.thirteenMonths})`,
      address: "tiktok.com/legal/privacy-policy",
    },
  ].filter((section) => section !== false);

  return (
    <>
      {sections.map((s) => (
        <div key={s.company} className="contents">
          <P>
            <strong>{s.title}</strong> {t.onlyIfAccept} {s.company === "Google" ? t.googleCookieless : t.nothingLoaded(s.company)}{" "}
            {t.sets(s.tool, s.cookies)} {t.receives(s.company)}
          </P>
          <UL>
            {t.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </UL>
          <P>
            {t.technical(s.company)} {t.basis(s.company, s.address)}
          </P>
        </div>
      ))}
      <P>{t.together}</P>
    </>
  );
}

/** The extra entries in "Who we share data with". */
export function ExtraAdSharing({ locale }: { locale: string }) {
  const t = textsFor(locale);
  const vendors = enabledVendors();
  return (
    <>
      {vendors.includes("google") && <li>{t.shareGoogle}</li>}
      {vendors.includes("tiktok") && <li>{t.shareTiktok}</li>}
    </>
  );
}

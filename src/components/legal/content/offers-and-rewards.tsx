// The Privacy Policy's wording about offer emails, the cart count, and
// SpeedNet Coins and invitations. Plain statements of what the code does
// (src/lib/offers, src/lib/rewards): keep them in step.

import type { AppLocale } from "@/i18n/routing";
import { isRewardsEnabled } from "@/lib/rewards/repository";

interface Texts {
  offersTitle: string;
  offers: string;
  cartTitle: string;
  cart: string;
  offersRetention: string;
  reminderTitle: string;
  reminder: string;
  rewardsTitle: string;
  rewards: string;
  ref: string;
  rewardsRetention: string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    offersTitle: "Offers by email:",
    offers: "if you tick the box asking for offers and confirm by the link we email you: your email address, your language, the plans you were looking at, and when you signed up, confirmed or stopped. We use this to send you offers and discounts, and we check whether you have ordered since, so we don't send offers meant for people who haven't. Legal basis: your consent. Every offer email has a link to stop, and you can withdraw your consent at any time.",
    reminderTitle: "Reminders about an unfinished order:",
    reminder: "if you enter your email address at checkout and don't pay, we may send you up to three emails with a discount code in the following ten days, unless you tick the box asking us not to. Every one has a link to stop. If you never sign up for offers, we delete your address from this list after 90 days.",
    cartTitle: "Cart count:",
    cart: "when a plan is added to a cart we record the plan and the time, to see which plans interest visitors. The count holds no name, email address, cookie or IP address. To prevent abuse, a scrambled form of the IP address is kept separately for a short time. It also records the country your device's time zone belongs to (not your city or exact location).",
    offersRetention: "Offer emails: until you unsubscribe. Requests never confirmed are deleted after about 30 days. If you unsubscribe, we keep your email address and the date so that your choice is respected.",
    rewardsTitle: "SpeedNet Coins and invitations:",
    rewards: "your email address, the coins you earn and spend and the orders they come from, and your personal invitation code. If you order through a friend's invitation, we record the inviter's and your email addresses, the order, the discount and the date. We use this to run the programme, apply discounts and coins, and prevent abuse such as inviting yourself. To decide whether an invitation discount applies, we check whether your email address has ordered before. When a friend orders with your invitation, we email you that coins are on the way; that email doesn't name your friend. Legal basis: performance of our contract (the programme terms) and our legitimate interest in preventing abuse.",
    ref: "if you arrive through an invitation link, your browser stores the invitation code so the discount can be applied when you order. It stays until it is replaced by another code or you clear your browser data.",
    rewardsRetention: "Coin and invitation records: for as long as we keep the orders they belong to. Your invitation code: until you ask us to delete it. If you ask us to delete your coin data, any unused coins are lost.",
  },
  fr: {
    offersTitle: "Offres par e-mail :",
    offers: "si vous cochez la case demandant des offres et confirmez par le lien que nous vous envoyons : votre adresse e-mail, votre langue, les forfaits que vous consultiez et les dates d'inscription, de confirmation ou d'arrêt. Nous les utilisons pour vous envoyer des offres et des réductions, et nous vérifions si vous avez commandé depuis, pour ne pas vous envoyer des offres destinées à ceux qui ne l'ont pas fait. Base légale : votre consentement. Chaque e-mail d'offre contient un lien pour arrêter, et vous pouvez retirer votre consentement à tout moment.",
    reminderTitle: "Rappels d'une commande non terminée :",
    reminder: "si vous saisissez votre adresse e-mail au paiement sans payer, nous pouvons vous envoyer jusqu'à trois e-mails avec un code de réduction dans les dix jours suivants, sauf si vous cochez la case nous demandant de ne pas le faire. Chacun contient un lien pour arrêter. Si vous ne vous inscrivez pas aux offres, nous supprimons votre adresse de cette liste après 90 jours.",
    cartTitle: "Comptage des paniers :",
    cart: "lorsqu'un forfait est ajouté à un panier, nous enregistrons le forfait et l'heure pour savoir quels forfaits intéressent les visiteurs. Ce comptage ne contient ni nom, ni adresse e-mail, ni cookie, ni adresse IP. Pour éviter les abus, une forme brouillée de l'adresse IP est conservée séparément pendant une courte durée. Il enregistre aussi le pays correspondant au fuseau horaire de votre appareil (ni votre ville ni votre position exacte).",
    offersRetention: "E-mails d'offres : jusqu'à votre désabonnement. Les demandes jamais confirmées sont supprimées après environ 30 jours. Si vous vous désabonnez, nous conservons votre adresse e-mail et la date afin de respecter votre choix.",
    rewardsTitle: "SpeedNet Coins et invitations :",
    rewards: "votre adresse e-mail, les coins gagnés et dépensés et les commandes concernées, ainsi que votre code d'invitation personnel. Si vous commandez grâce à l'invitation d'un ami, nous enregistrons l'adresse e-mail de la personne qui invite et la vôtre, la commande, la réduction et la date. Nous les utilisons pour gérer le programme, appliquer les réductions et les coins et empêcher les abus, par exemple s'inviter soi-même. Pour déterminer si la réduction d'invitation s'applique, nous vérifions si votre adresse e-mail a déjà passé commande. Quand un ami commande avec votre invitation, nous vous annonçons par e-mail que des coins arrivent ; cet e-mail ne nomme pas votre ami. Base légale : exécution de notre contrat (les conditions du programme) et notre intérêt légitime à prévenir les abus.",
    ref: "si vous arrivez par un lien d'invitation, votre navigateur enregistre le code d'invitation pour que la réduction soit appliquée à votre commande. Il reste jusqu'à ce qu'un autre code le remplace ou que vous effaciez les données du navigateur.",
    rewardsRetention: "Données sur les coins et les invitations : aussi longtemps que nous conservons les commandes concernées. Votre code d'invitation : jusqu'à ce que vous demandiez sa suppression. Si vous demandez la suppression de vos données de coins, les coins non utilisés sont perdus.",
  },
  es: {
    offersTitle: "Ofertas por correo:",
    offers: "si marcas la casilla para recibir ofertas y confirmas con el enlace que te enviamos: tu correo, tu idioma, los planes que estabas mirando y las fechas de alta, confirmación o baja. Los usamos para enviarte ofertas y descuentos, y comprobamos si has hecho un pedido desde entonces para no enviarte ofertas pensadas para quien no lo ha hecho. Base jurídica: tu consentimiento. Cada correo de ofertas incluye un enlace de baja y puedes retirar tu consentimiento en cualquier momento.",
    reminderTitle: "Recordatorios de un pedido sin terminar:",
    reminder: "si escribes tu correo al pagar y no pagas, podemos enviarte hasta tres correos con un código de descuento en los diez días siguientes, salvo que marques la casilla para que no lo hagamos. Cada uno incluye un enlace de baja. Si no te das de alta en las ofertas, borramos tu correo de esta lista a los 90 días.",
    cartTitle: "Recuento del carrito:",
    cart: "cuando se añade un plan a un carrito registramos el plan y la hora, para saber qué planes interesan. El recuento no contiene nombre, correo, cookie ni dirección IP. Para evitar abusos, una forma cifrada de la dirección IP se guarda por separado durante poco tiempo. También registra el país al que corresponde la zona horaria de tu dispositivo (no tu ciudad ni tu ubicación exacta).",
    offersRetention: "Correos de ofertas: hasta que te des de baja. Las solicitudes no confirmadas se borran al cabo de unos 30 días. Si te das de baja, conservamos tu correo y la fecha para respetar tu elección.",
    rewardsTitle: "SpeedNet Coins e invitaciones:",
    rewards: "tu correo, las monedas que ganas y gastas y los pedidos de los que proceden, y tu código de invitación personal. Si haces un pedido con la invitación de un amigo, registramos el correo de quien invita y el tuyo, el pedido, el descuento y la fecha. Los usamos para gestionar el programa, aplicar descuentos y monedas y evitar abusos como invitarse a uno mismo. Para decidir si se aplica el descuento de invitación, comprobamos si tu correo ya había hecho pedidos. Cuando un amigo compra con tu invitación, te avisamos por correo de que llegan monedas; ese correo no nombra a tu amigo. Base jurídica: ejecución de nuestro contrato (las condiciones del programa) y nuestro interés legítimo en evitar abusos.",
    ref: "si llegas por un enlace de invitación, tu navegador guarda el código para aplicar el descuento al hacer el pedido. Permanece hasta que otro código lo sustituya o borres los datos del navegador.",
    rewardsRetention: "Registros de monedas e invitaciones: mientras conservemos los pedidos correspondientes. Tu código de invitación: hasta que pidas que lo borremos. Si pides borrar tus datos de monedas, las no utilizadas se pierden.",
  },
  pt: {
    offersTitle: "Ofertas por e-mail:",
    offers: "se assinalar a caixa para receber ofertas e confirmar através da ligação que enviamos: o seu e-mail, o idioma, os planos que estava a ver e as datas de inscrição, confirmação ou cancelamento. Usamos estes dados para lhe enviar ofertas e descontos e verificamos se fez uma encomenda desde então, para não lhe enviar ofertas destinadas a quem não o fez. Base legal: o seu consentimento. Cada e-mail de ofertas tem uma ligação para parar e pode retirar o consentimento a qualquer momento.",
    reminderTitle: "Lembretes de uma encomenda por concluir:",
    reminder: "se indicar o seu e-mail no pagamento e não pagar, podemos enviar-lhe até três e-mails com um código de desconto nos dez dias seguintes, salvo se assinalar a caixa a pedir que não o façamos. Cada um tem uma ligação para parar. Se não se inscrever nas ofertas, apagamos o seu endereço desta lista ao fim de 90 dias.",
    cartTitle: "Contagem do carrinho:",
    cart: "quando um plano é adicionado a um carrinho, registamos o plano e a hora, para saber que planos interessam. A contagem não contém nome, e-mail, cookie nem endereço IP. Para evitar abusos, uma forma cifrada do endereço IP é guardada à parte durante pouco tempo. Regista também o país a que corresponde o fuso horário do seu dispositivo (não a cidade nem a localização exata).",
    offersRetention: "E-mails de ofertas: até cancelar a subscrição. Os pedidos nunca confirmados são apagados ao fim de cerca de 30 dias. Se cancelar, conservamos o seu e-mail e a data para respeitar a sua escolha.",
    rewardsTitle: "SpeedNet Coins e convites:",
    rewards: "o seu e-mail, as moedas que ganha e gasta e as encomendas de onde vêm, e o seu código de convite pessoal. Se encomendar através do convite de um amigo, registamos o e-mail de quem convida e o seu, a encomenda, o desconto e a data. Usamos estes dados para gerir o programa, aplicar descontos e moedas e evitar abusos como convidar-se a si próprio. Para decidir se o desconto de convite se aplica, verificamos se o seu e-mail já fez encomendas. Quando um amigo encomenda com o seu convite, avisamos por e-mail que há moedas a caminho; esse e-mail não identifica o amigo. Base legal: execução do contrato (as condições do programa) e o nosso interesse legítimo em evitar abusos.",
    ref: "se chegar através de uma ligação de convite, o navegador guarda o código para aplicar o desconto na encomenda. Fica até ser substituído por outro código ou até apagar os dados do navegador.",
    rewardsRetention: "Registos de moedas e convites: enquanto conservarmos as encomendas correspondentes. O seu código de convite: até pedir que o apaguemos. Se pedir a eliminação dos dados das moedas, as moedas não usadas perdem-se.",
  },
  nl: {
    offersTitle: "Aanbiedingen per e-mail:",
    offers: "als je het vakje voor aanbiedingen aanvinkt en bevestigt via de link die we mailen: je e-mailadres, je taal, de bundels die je bekeek en wanneer je je aanmeldde, bevestigde of stopte. We gebruiken dit om je aanbiedingen en kortingen te sturen, en we kijken of je sindsdien hebt besteld, zodat je geen aanbiedingen krijgt die bedoeld zijn voor wie dat niet deed. Rechtsgrond: je toestemming. Elke aanbiedingsmail heeft een link om te stoppen en je kunt je toestemming altijd intrekken.",
    reminderTitle: "Herinneringen aan een niet-afgeronde bestelling:",
    reminder: "vul je bij het afrekenen je e-mailadres in en betaal je niet, dan kunnen we je in de tien dagen daarna tot drie e-mails met een kortingscode sturen, tenzij je het vakje aanvinkt om dat niet te doen. Elke mail heeft een link om te stoppen. Meld je je niet aan voor aanbiedingen, dan verwijderen we je adres na 90 dagen uit deze lijst.",
    cartTitle: "Telling van winkelwagens:",
    cart: "als een bundel in een winkelwagen komt, noteren we de bundel en het tijdstip om te zien welke bundels interesse wekken. De telling bevat geen naam, e-mailadres, cookie of IP-adres. Om misbruik te voorkomen wordt apart kort een versleutelde vorm van het IP-adres bewaard. Ook het land dat bij de tijdzone van je apparaat hoort wordt vastgelegd (niet je stad of exacte locatie).",
    offersRetention: "Aanbiedingsmails: totdat je je uitschrijft. Nooit bevestigde aanvragen worden na ongeveer 30 dagen verwijderd. Schrijf je je uit, dan bewaren we je e-mailadres en de datum om je keuze te respecteren.",
    rewardsTitle: "SpeedNet Coins en uitnodigingen:",
    rewards: "je e-mailadres, de coins die je verdient en uitgeeft en de bestellingen waar ze uit komen, en je persoonlijke uitnodigingscode. Bestel je via de uitnodiging van een vriend, dan noteren we het e-mailadres van de uitnodiger en van jou, de bestelling, de korting en de datum. We gebruiken dit om het programma uit te voeren, kortingen en coins toe te passen en misbruik te voorkomen, zoals jezelf uitnodigen. Om te bepalen of de uitnodigingskorting geldt, kijken we of je e-mailadres al eerder heeft besteld. Als een vriend met jouw uitnodiging bestelt, mailen we dat er coins aankomen; die e-mail noemt je vriend niet. Rechtsgrond: uitvoering van onze overeenkomst (de programmavoorwaarden) en ons gerechtvaardigd belang om misbruik te voorkomen.",
    ref: "kom je binnen via een uitnodigingslink, dan bewaart je browser de code zodat de korting bij je bestelling geldt. Die blijft tot een andere code haar vervangt of je de browsergegevens wist.",
    rewardsRetention: "Gegevens over coins en uitnodigingen: zolang we de bijbehorende bestellingen bewaren. Je uitnodigingscode: totdat je vraagt die te verwijderen. Vraag je om verwijdering van je coingegevens, dan vervallen ongebruikte coins.",
  },
  de: {
    offersTitle: "Angebote per E-Mail:",
    offers: "Wenn Sie das Kästchen für Angebote ankreuzen und über den zugesandten Link bestätigen: Ihre E-Mail-Adresse, Ihre Sprache, die angesehenen Tarife sowie die Zeitpunkte von Anmeldung, Bestätigung und Abbestellung. Wir nutzen diese Daten, um Ihnen Angebote und Rabatte zu senden, und prüfen, ob Sie seitdem bestellt haben, damit Sie keine Angebote erhalten, die für Nichtkäufer gedacht sind. Rechtsgrundlage: Ihre Einwilligung. Jede Angebots-E-Mail enthält einen Abmeldelink; Sie können Ihre Einwilligung jederzeit widerrufen.",
    reminderTitle: "Erinnerungen an eine offene Bestellung:",
    reminder: "Wenn Sie beim Bezahlen Ihre E-Mail-Adresse eingeben und nicht bezahlen, senden wir Ihnen in den folgenden zehn Tagen bis zu drei E-Mails mit einem Rabattcode, außer Sie kreuzen das Kästchen an, mit dem Sie dies ablehnen. Jede enthält einen Abmeldelink. Wenn Sie sich nicht für Angebote anmelden, löschen wir Ihre Adresse nach 90 Tagen aus dieser Liste.",
    cartTitle: "Warenkorb-Zählung:",
    cart: "Wird ein Tarif in einen Warenkorb gelegt, speichern wir Tarif und Uhrzeit, um zu sehen, welche Tarife Interesse finden. Die Zählung enthält weder Namen noch E-Mail-Adresse, Cookie oder IP-Adresse. Zum Schutz vor Missbrauch wird getrennt davon kurzzeitig eine verschlüsselte Form der IP-Adresse gespeichert. Außerdem wird das Land erfasst, zu dem die Zeitzone Ihres Geräts gehört (nicht Ihre Stadt oder Ihr genauer Standort).",
    offersRetention: "Angebots-E-Mails: bis zur Abmeldung. Nie bestätigte Anfragen werden nach etwa 30 Tagen gelöscht. Nach einer Abmeldung bewahren wir E-Mail-Adresse und Datum auf, um Ihre Wahl zu beachten.",
    rewardsTitle: "SpeedNet Coins und Einladungen:",
    rewards: "Ihre E-Mail-Adresse, die gesammelten und eingelösten Coins mit den zugehörigen Bestellungen sowie Ihr persönlicher Einladungscode. Bestellen Sie über die Einladung eines Freundes, speichern wir die E-Mail-Adressen der einladenden Person und Ihre, die Bestellung, den Rabatt und das Datum. Wir nutzen dies, um das Programm durchzuführen, Rabatte und Coins anzuwenden und Missbrauch wie Selbsteinladungen zu verhindern. Um zu entscheiden, ob der Einladungsrabatt gilt, prüfen wir, ob mit Ihrer E-Mail-Adresse schon bestellt wurde. Bestellt ein Freund mit Ihrer Einladung, teilen wir Ihnen per E-Mail mit, dass Coins unterwegs sind; die E-Mail nennt den Freund nicht. Rechtsgrundlage: Erfüllung unseres Vertrags (Programmbedingungen) und unser berechtigtes Interesse an der Missbrauchsverhinderung.",
    ref: "Kommen Sie über einen Einladungslink, speichert Ihr Browser den Code, damit der Rabatt bei der Bestellung angewendet wird. Er bleibt, bis ein anderer Code ihn ersetzt oder Sie die Browserdaten löschen.",
    rewardsRetention: "Coin- und Einladungsdaten: so lange, wie wir die zugehörigen Bestellungen aufbewahren. Ihr Einladungscode: bis Sie die Löschung verlangen. Verlangen Sie die Löschung Ihrer Coin-Daten, verfallen nicht eingelöste Coins.",
  },
  it: {
    offersTitle: "Offerte via e-mail:",
    offers: "se spunti la casella per ricevere offerte e confermi con il link che ti inviamo: il tuo indirizzo e-mail, la lingua, i piani che stavi guardando e le date di iscrizione, conferma o disiscrizione. Li usiamo per inviarti offerte e sconti e controlliamo se hai ordinato nel frattempo, per non inviarti offerte pensate per chi non lo ha fatto. Base giuridica: il tuo consenso. Ogni e-mail di offerte contiene un link per interrompere e puoi revocare il consenso in qualsiasi momento.",
    reminderTitle: "Promemoria per un ordine non completato:",
    reminder: "se inserisci il tuo indirizzo e-mail al pagamento e non paghi, possiamo inviarti fino a tre e-mail con un codice sconto nei dieci giorni successivi, a meno che tu non spunti la casella per chiederci di non farlo. Ognuna contiene un link per annullare. Se non ti iscrivi alle offerte, cancelliamo il tuo indirizzo da questo elenco dopo 90 giorni.",
    cartTitle: "Conteggio del carrello:",
    cart: "quando un piano viene aggiunto a un carrello registriamo il piano e l'ora, per capire quali piani interessano. Il conteggio non contiene nome, e-mail, cookie né indirizzo IP. Per evitare abusi, una forma cifrata dell'indirizzo IP è conservata a parte per breve tempo. Registra anche il Paese a cui corrisponde il fuso orario del tuo dispositivo (non la città né la posizione esatta).",
    offersRetention: "E-mail di offerte: fino alla disiscrizione. Le richieste mai confermate vengono cancellate dopo circa 30 giorni. Se ti disiscrivi, conserviamo l'indirizzo e la data per rispettare la tua scelta.",
    rewardsTitle: "SpeedNet Coins e inviti:",
    rewards: "il tuo indirizzo e-mail, le monete che guadagni e spendi e gli ordini da cui derivano, e il tuo codice di invito personale. Se ordini con l'invito di un amico, registriamo l'e-mail di chi invita e la tua, l'ordine, lo sconto e la data. Li usiamo per gestire il programma, applicare sconti e monete e impedire abusi come invitare se stessi. Per stabilire se lo sconto di invito si applica, controlliamo se il tuo indirizzo ha già ordinato. Quando un amico ordina con il tuo invito, ti avvisiamo via e-mail che arrivano delle monete; l'e-mail non nomina l'amico. Base giuridica: esecuzione del contratto (i termini del programma) e il nostro legittimo interesse a prevenire gli abusi.",
    ref: "se arrivi da un link di invito, il browser memorizza il codice per applicare lo sconto quando ordini. Resta finché un altro codice lo sostituisce o cancelli i dati del browser.",
    rewardsRetention: "Dati su monete e inviti: finché conserviamo gli ordini relativi. Il tuo codice di invito: finché non ne chiedi la cancellazione. Se chiedi di cancellare i dati delle monete, quelle non usate vengono perse.",
  },
  ar: {
    offersTitle: "العروض عبر البريد الإلكتروني:",
    offers: "إذا وضعت علامة في مربع طلب العروض وأكدت عبر الرابط الذي نرسله: عنوان بريدك ولغتك والباقات التي كنت تطّلع عليها وتواريخ الاشتراك أو التأكيد أو الإيقاف. نستخدمها لإرسال العروض والخصومات، ونتحقق مما إذا كنت قد طلبت منذ ذلك الحين حتى لا نرسل إليك عروضًا موجهة لمن لم يطلب. الأساس القانوني: موافقتك. تحتوي كل رسالة عروض على رابط للإيقاف، ويمكنك سحب موافقتك في أي وقت.",
    reminderTitle: "تذكيرات بطلب غير مكتمل:",
    reminder: "إذا أدخلت بريدك عند الدفع ولم تدفع، فقد نرسل إليك ما يصل إلى ثلاث رسائل برمز خصم خلال الأيام العشرة التالية، ما لم تحدد المربع الذي يطلب منا عدم ذلك. في كل رسالة رابط لإيقافها. إذا لم تشترك في العروض، نحذف عنوانك من هذه القائمة بعد 90 يومًا.",
    cartTitle: "عدّ السلة:",
    cart: "عند إضافة باقة إلى سلة نسجل الباقة والوقت لمعرفة الباقات التي تهم الزوار. لا يتضمن هذا العدّ اسمًا أو بريدًا أو ملف تعريف ارتباط أو عنوان IP. ولمنع إساءة الاستخدام يُحفظ شكل مشفّر من عنوان IP منفصلًا لمدة قصيرة. ويسجل أيضًا البلد الذي تنتمي إليه المنطقة الزمنية لجهازك (لا مدينتك ولا موقعك الدقيق).",
    offersRetention: "رسائل العروض: إلى أن تلغي اشتراكك. تُحذف الطلبات غير المؤكدة بعد نحو 30 يومًا. وإذا ألغيت الاشتراك نحتفظ بعنوان بريدك والتاريخ احترامًا لاختيارك.",
    rewardsTitle: "عملات SpeedNet والدعوات:",
    rewards: "عنوان بريدك، والعملات التي تكسبها وتنفقها والطلبات المرتبطة بها، ورمز الدعوة الخاص بك. إذا طلبت عبر دعوة صديق نسجل بريد صاحب الدعوة وبريدك والطلب والخصم والتاريخ. نستخدم ذلك لإدارة البرنامج وتطبيق الخصومات والعملات ومنع إساءة الاستخدام مثل دعوة النفس. ولتحديد ما إذا كان خصم الدعوة ينطبق نتحقق مما إذا كان بريدك قد طلب من قبل. وعندما يطلب صديق بدعوتك نخبرك بالبريد أن عملات في الطريق، دون ذكر اسم صديقك. الأساس القانوني: تنفيذ العقد (شروط البرنامج) ومصلحتنا المشروعة في منع إساءة الاستخدام.",
    ref: "إذا وصلت عبر رابط دعوة يحفظ متصفحك رمز الدعوة ليُطبّق الخصم عند الطلب. ويبقى إلى أن يحل محله رمز آخر أو تمسح بيانات المتصفح.",
    rewardsRetention: "سجلات العملات والدعوات: طوال مدة احتفاظنا بالطلبات المرتبطة بها. رمز دعوتك: إلى أن تطلب حذفه. وإذا طلبت حذف بيانات عملاتك تضيع العملات غير المستخدمة.",
  },
  zh: {
    offersTitle: "邮件优惠：",
    offers: "如果您勾选接收优惠并通过我们发送的链接确认，我们会记录您的邮箱、语言、您浏览的套餐，以及订阅、确认或退订的时间。我们用这些信息向您发送优惠和折扣，并查看您此后是否下过单，以免向您发送面向未购买者的优惠。法律依据：您的同意。每封优惠邮件都附有退订链接，您可以随时撤回同意。",
    reminderTitle: "未完成订单提醒：",
    reminder: "如果您在结账时填写了邮箱但未付款，我们可能在随后十天内向您发送最多三封附折扣码的邮件，除非您勾选了不接收的选项。每封邮件都有退订链接。如果您未订阅优惠邮件，我们会在 90 天后将您的地址从此列表中删除。",
    cartTitle: "购物车统计：",
    cart: "当套餐被加入购物车时，我们记录套餐和时间，以了解访客对哪些套餐感兴趣。该统计不含姓名、邮箱、Cookie 或 IP 地址。为防止滥用，IP 地址的加密形式会另行短暂保存。同时记录您设备时区所属的国家/地区（不记录城市或精确位置）。",
    offersRetention: "优惠邮件：直至您退订。从未确认的申请约 30 天后删除。如您退订，我们会保留您的邮箱和日期，以尊重您的选择。",
    rewardsTitle: "SpeedNet 金币与邀请：",
    rewards: "您的邮箱、您获得和使用的金币及其对应订单，以及您的专属邀请码。如果您通过朋友的邀请下单，我们会记录邀请人和您的邮箱、订单、折扣和日期。我们用这些信息运行该计划、应用折扣和金币，并防止邀请自己等滥用行为。为判断邀请折扣是否适用，我们会查看您的邮箱是否下过单。当朋友使用您的邀请下单时，我们会发邮件告知您金币即将到账，邮件中不会提及朋友的姓名。法律依据：履行合同（计划条款）以及我们防止滥用的正当利益。",
    ref: "如果您通过邀请链接访问，浏览器会保存邀请码，以便下单时应用折扣。它会一直保留，直到被另一个邀请码替换或您清除浏览器数据。",
    rewardsRetention: "金币和邀请记录：与相应订单的保存期限相同。您的邀请码：直至您要求删除。如您要求删除金币数据，未使用的金币将失效。",
  },
  ja: {
    offersTitle: "お得な情報メール：",
    offers: "配信のチェックボックスを選び、お送りするリンクで確認した場合：メールアドレス、言語、ご覧になったプラン、登録・確認・停止の日時を保存します。お得な情報や割引の配信に使い、その後ご注文があったかを確認して、未購入の方向けの情報が届かないようにします。法的根拠：お客様の同意。各メールには停止用リンクがあり、同意はいつでも撤回できます。",
    reminderTitle: "未完了の注文のお知らせ：",
    reminder: "お支払い画面でメールアドレスを入力してお支払いがなかった場合、その後10日間に割引コード付きのメールを最大3通お送りすることがあります。不要の欄にチェックを入れた場合は送りません。すべてのメールに配信停止リンクがあります。特典メールに登録されない場合、アドレスは90日後にこのリストから削除します。",
    cartTitle: "カートの集計：",
    cart: "プランがカートに追加されると、関心の高いプランを把握するためにプランと時刻を記録します。この集計には氏名、メールアドレス、Cookie、IPアドレスは含まれません。不正利用防止のため、IPアドレスを暗号化したものを別途短期間保存します。あわせて、端末のタイムゾーンが属する国を記録します（都市や正確な位置は記録しません）。",
    offersRetention: "お得な情報メール：配信停止まで。確認されなかった申し込みは約30日後に削除します。停止した場合は、ご希望を守るためにメールアドレスと日付を保管します。",
    rewardsTitle: "SpeedNetコインと招待：",
    rewards: "メールアドレス、獲得・使用したコインと対象の注文、お客様の招待コードを保存します。お友達の招待で注文した場合は、招待者とお客様のメールアドレス、注文、割引、日付を記録します。プログラムの運営、割引とコインの適用、自分自身の招待などの不正防止に使用します。招待割引の適用可否を判断するため、そのメールアドレスで過去に注文があるかを確認します。お友達が招待を使って注文すると、コインが付与される予定であることをメールでお知らせします（お友達の名前は記載しません）。法的根拠：契約（プログラム規約）の履行と、不正防止という正当な利益。",
    ref: "招待リンクからアクセスした場合、注文時に割引を適用できるよう、ブラウザに招待コードを保存します。別のコードに置き換わるか、ブラウザのデータを消去するまで残ります。",
    rewardsRetention: "コインと招待の記録：対象の注文を保管する期間。招待コード：削除のご依頼があるまで。コインのデータ削除を依頼された場合、未使用のコインは失われます。",
  },
  ko: {
    offersTitle: "이메일 혜택:",
    offers: "혜택 수신란을 선택하고 이메일의 링크로 확인한 경우: 이메일 주소, 언어, 살펴본 요금제, 신청·확인·중단 시각을 저장합니다. 이를 혜택과 할인 안내에 사용하며, 이후 주문했는지 확인해 미구매자용 혜택이 발송되지 않도록 합니다. 법적 근거: 귀하의 동의. 모든 혜택 메일에는 수신 거부 링크가 있으며 언제든지 동의를 철회할 수 있습니다.",
    reminderTitle: "완료되지 않은 주문 알림:",
    reminder: "결제 단계에서 이메일 주소를 입력하고 결제하지 않으면, 이후 10일 동안 할인 코드가 담긴 메일을 최대 세 번 보내 드릴 수 있습니다. 받지 않겠다는 항목을 선택하면 보내지 않습니다. 모든 메일에 수신 거부 링크가 있습니다. 혜택 메일을 신청하지 않으면 90일 후 이 목록에서 주소를 삭제합니다.",
    cartTitle: "장바구니 집계:",
    cart: "요금제가 장바구니에 담기면 어떤 요금제에 관심이 있는지 알기 위해 요금제와 시각을 기록합니다. 이 집계에는 이름, 이메일, 쿠키, IP 주소가 없습니다. 악용을 막기 위해 암호화한 IP 주소를 별도로 잠시 보관합니다. 기기의 시간대가 속한 국가도 기록합니다(도시나 정확한 위치는 기록하지 않습니다).",
    offersRetention: "혜택 메일: 수신 거부 시까지. 확인되지 않은 신청은 약 30일 후 삭제합니다. 수신 거부 시 선택을 존중하기 위해 이메일 주소와 날짜를 보관합니다.",
    rewardsTitle: "SpeedNet 코인 및 초대:",
    rewards: "이메일 주소, 적립·사용한 코인과 해당 주문, 개인 초대 코드를 저장합니다. 친구의 초대로 주문하면 초대한 사람과 귀하의 이메일 주소, 주문, 할인, 날짜를 기록합니다. 프로그램 운영, 할인과 코인 적용, 본인 초대와 같은 악용 방지에 사용합니다. 초대 할인 적용 여부를 판단하기 위해 해당 이메일의 이전 주문 여부를 확인합니다. 친구가 초대로 주문하면 코인이 적립될 예정임을 메일로 알려 드리며, 친구의 이름은 표시하지 않습니다. 법적 근거: 계약(프로그램 약관) 이행 및 악용 방지에 대한 정당한 이익.",
    ref: "초대 링크로 방문하면 주문 시 할인이 적용되도록 브라우저에 초대 코드를 저장합니다. 다른 코드로 바뀌거나 브라우저 데이터를 삭제할 때까지 남습니다.",
    rewardsRetention: "코인 및 초대 기록: 해당 주문을 보관하는 동안. 초대 코드: 삭제를 요청할 때까지. 코인 데이터 삭제를 요청하면 사용하지 않은 코인은 소멸합니다.",
  },
};

/** Section 2, "What we collect". */
export function OffersRewardsData({ locale }: { locale: AppLocale }) {
  const t = TEXTS[locale];
  return (
    <>
      <li>
        <strong>{t.offersTitle}</strong> {t.offers}
      </li>
      <li>
        <strong>{t.reminderTitle}</strong> {t.reminder}
      </li>
      <li>
        <strong>{t.cartTitle}</strong> {t.cart}
      </li>
      {isRewardsEnabled() && (
        <li>
          <strong>{t.rewardsTitle}</strong> {t.rewards}
        </li>
      )}
    </>
  );
}

/** Section 3, the list of what the browser stores. */
export function RewardsStorage({ locale }: { locale: AppLocale }) {
  return isRewardsEnabled() ? (
    <li>
      <strong>snrdc-ref</strong> — {TEXTS[locale].ref}
    </li>
  ) : null;
}

/** Section 5, "How long we keep it". */
export function OffersRewardsRetention({ locale }: { locale: AppLocale }) {
  const t = TEXTS[locale];
  return (
    <>
      <li>{t.offersRetention}</li>
      {isRewardsEnabled() && <li>{t.rewardsRetention}</li>}
    </>
  );
}

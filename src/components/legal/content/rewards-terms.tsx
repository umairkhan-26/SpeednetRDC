import { H2, UL } from "@/components/legal/LegalPage";

// Shown under the terms only while rewards are switched on. The figures match
// src/lib/rewards/rules.ts. Still to be checked by a lawyer.
const TEXT: Record<string, string[]> = {
  "en": [
    "SpeedNet Coins and invitations",
    "You earn coins worth 5% of what you pay for an eSIM or SIM card (100 coins = €1). Orders using a promo code or an invitation discount earn none.",
    "Coins can be used 14 days after your order is delivered and expire 12 months after that. They are tied to your email address, can’t be exchanged for money or transferred, and go towards eSIMs and SIM cards at checkout. At least €0.50 of each order is paid by card.",
    "A friend who orders for the first time through your link gets 10% off a data plan order of €10 or more. The discount is not available on every plan, on SIM cards or together with a promo code. You then get 150 coins, usable 14 days after your friend’s order is delivered. You can’t invite yourself.",
    "If an order is refunded, the coins and invitation rewards it earned are cancelled, and coins spent on it are given back. We may cancel rewards obtained by abuse.",
    "We may change or end the programme. Coins already earned stay usable until they expire."
  ],
  "fr": [
    "Coins SpeedNet et invitations",
    "Vous gagnez des coins d’une valeur de 5 % de ce que vous payez pour une eSIM ou une carte SIM (100 coins = 1 €). Les commandes avec un code promo ou une remise d’invitation n’en rapportent pas.",
    "Les coins sont utilisables 14 jours après la livraison de votre commande et expirent 12 mois plus tard. Ils sont liés à votre adresse e-mail, ne sont ni échangeables contre de l’argent ni transférables, et servent à payer des eSIM et cartes SIM. Au moins 0,50 € de chaque commande est payé par carte.",
    "Un ami qui commande pour la première fois via votre lien obtient 10 % de remise sur une commande de forfait data dès 10 €. La remise n’existe pas sur tous les forfaits, ni sur les cartes SIM, ni avec un code promo. Vous recevez alors 150 coins, utilisables 14 jours après la livraison de sa commande. Il est impossible de s’inviter soi-même.",
    "Si une commande est remboursée, les coins et récompenses d’invitation qu’elle a rapportés sont annulés et les coins dépensés vous sont rendus. Nous pouvons annuler des récompenses obtenues abusivement.",
    "Nous pouvons modifier ou arrêter le programme. Les coins déjà gagnés restent utilisables jusqu’à leur expiration."
  ],
  "es": [
    "Monedas SpeedNet e invitaciones",
    "Ganas monedas por el 5 % de lo que pagas por una eSIM o una tarjeta SIM (100 monedas = 1 €). Los pedidos con código promocional o descuento de invitación no suman.",
    "Las monedas se pueden usar 14 días después de la entrega del pedido y caducan 12 meses después. Están vinculadas a tu correo, no se canjean por dinero ni se transfieren, y sirven para pagar eSIM y tarjetas SIM. Al menos 0,50 € de cada pedido se paga con tarjeta.",
    "Un amigo que pide por primera vez con tu enlace obtiene un 10 % de descuento en un pedido de plan de datos desde 10 €. El descuento no está en todos los planes, ni en tarjetas SIM, ni junto con un código promocional. Tú recibes 150 monedas, utilizables 14 días después de la entrega de su pedido. No puedes invitarte a ti mismo.",
    "Si un pedido se reembolsa, se anulan las monedas y recompensas que generó y se devuelven las monedas gastadas en él. Podemos anular recompensas obtenidas con abusos.",
    "Podemos cambiar o terminar el programa. Las monedas ya ganadas siguen siendo utilizables hasta que caduquen."
  ],
  "de": [
    "SpeedNet Coins und Einladungen",
    "Du erhältst Coins im Wert von 5 % deiner Zahlung für eine eSIM oder SIM-Karte (100 Coins = 1 €). Bestellungen mit Aktionscode oder Einladungsrabatt bringen keine.",
    "Coins sind 14 Tage nach Lieferung der Bestellung einlösbar und verfallen 12 Monate danach. Sie sind an deine E-Mail-Adresse gebunden, nicht auszahlbar oder übertragbar und gelten für eSIMs und SIM-Karten. Mindestens 0,50 € jeder Bestellung werden per Karte bezahlt.",
    "Wer über deinen Link zum ersten Mal bestellt, erhält 10 % Rabatt auf eine Datentarif-Bestellung ab 10 €. Der Rabatt gilt nicht für alle Tarife, nicht für SIM-Karten und nicht zusammen mit einem Aktionscode. Du erhältst dann 150 Coins, einlösbar 14 Tage nach Lieferung dieser Bestellung. Sich selbst einzuladen ist nicht möglich.",
    "Wird eine Bestellung erstattet, entfallen die damit verdienten Coins und Einladungsprämien, und darauf eingelöste Coins werden zurückgegeben. Missbräuchlich erlangte Prämien können wir streichen.",
    "Wir können das Programm ändern oder beenden. Bereits verdiente Coins bleiben bis zum Verfall einlösbar."
  ],
  "it": [
    "Monete SpeedNet e inviti",
    "Guadagni monete pari al 5% di quanto paghi per una eSIM o una SIM (100 monete = 1 €). Gli ordini con codice promo o sconto invito non ne danno.",
    "Le monete si usano da 14 giorni dopo la consegna dell’ordine e scadono 12 mesi dopo. Sono legate alla tua email, non sono convertibili in denaro né trasferibili e valgono per eSIM e SIM. Almeno 0,50 € di ogni ordine si paga con carta.",
    "Un amico che ordina per la prima volta tramite il tuo link ha il 10% di sconto su un ordine di piano dati da 10 €. Lo sconto non vale su tutti i piani, sulle SIM o insieme a un codice promo. Tu ricevi 150 monete, utilizzabili 14 giorni dopo la consegna del suo ordine. Non puoi invitare te stesso.",
    "Se un ordine è rimborsato, monete e premi invito che ha generato sono annullati e le monete spese vengono restituite. Possiamo annullare premi ottenuti con abusi.",
    "Possiamo modificare o chiudere il programma. Le monete già guadagnate restano utilizzabili fino alla scadenza."
  ],
  "nl": [
    "SpeedNet Coins en uitnodigingen",
    "Je verdient coins ter waarde van 5% van wat je betaalt voor een eSIM of simkaart (100 coins = € 1). Bestellingen met een kortingscode of uitnodigingskorting leveren niets op.",
    "Coins zijn te gebruiken vanaf 14 dagen na levering van je bestelling en vervallen 12 maanden daarna. Ze horen bij je e-mailadres, zijn niet inwisselbaar voor geld of overdraagbaar en gelden voor eSIM’s en simkaarten. Minstens € 0,50 van elke bestelling betaal je per kaart.",
    "Een vriend die voor het eerst via jouw link bestelt, krijgt 10% korting op een databundel vanaf € 10. De korting geldt niet op elke bundel, niet op simkaarten en niet samen met een kortingscode. Jij krijgt dan 150 coins, te gebruiken 14 dagen na levering van die bestelling. Jezelf uitnodigen kan niet.",
    "Wordt een bestelling terugbetaald, dan vervallen de coins en beloningen die ze opleverde en krijg je de erop gebruikte coins terug. Door misbruik verkregen beloningen kunnen we annuleren.",
    "We kunnen het programma wijzigen of stopzetten. Al verdiende coins blijven bruikbaar tot ze vervallen."
  ],
  "pt": [
    "Moedas SpeedNet e convites",
    "Você ganha moedas no valor de 5% do que paga por um eSIM ou cartão SIM (100 moedas = 1 €). Pedidos com código promocional ou desconto de convite não geram moedas.",
    "As moedas podem ser usadas 14 dias após a entrega do pedido e expiram 12 meses depois. Ficam ligadas ao seu e-mail, não são trocadas por dinheiro nem transferidas e valem para eSIMs e cartões SIM. Pelo menos 0,50 € de cada pedido é pago com cartão.",
    "Um amigo que compra pela primeira vez pelo seu link ganha 10% de desconto num pedido de plano de dados a partir de 10 €. O desconto não vale para todos os planos, nem para cartões SIM, nem junto com código promocional. Você recebe 150 moedas, utilizáveis 14 dias após a entrega do pedido dele. Não é possível convidar a si mesmo.",
    "Se um pedido for reembolsado, as moedas e recompensas que ele gerou são canceladas e as moedas gastas nele são devolvidas. Podemos cancelar recompensas obtidas por abuso.",
    "Podemos alterar ou encerrar o programa. As moedas já ganhas continuam utilizáveis até expirarem."
  ],
  "ar": [
    "عملات SpeedNet والدعوات",
    "تكسب عملات بقيمة 5% مما تدفعه مقابل شريحة eSIM أو بطاقة SIM (100 عملة = 1 €). الطلبات برمز ترويجي أو بخصم الدعوة لا تكسب عملات.",
    "يمكن استخدام العملات بعد 14 يومًا من تسليم الطلب وتنتهي صلاحيتها بعد 12 شهرًا من ذلك. وهي مرتبطة ببريدك الإلكتروني، ولا تُستبدل بمال ولا تُنقل، وتُستخدم لشراء شرائح eSIM وبطاقات SIM. يُدفع ما لا يقل عن 0.50 € من كل طلب بالبطاقة.",
    "الصديق الذي يطلب لأول مرة عبر رابطك يحصل على خصم 10% على طلب باقة بيانات بقيمة 10 € أو أكثر. لا يشمل الخصم كل الباقات ولا بطاقات SIM ولا يُجمع مع رمز ترويجي. وتحصل أنت على 150 عملة تُستخدم بعد 14 يومًا من تسليم طلب صديقك. لا يمكنك دعوة نفسك.",
    "إذا استُرد مبلغ طلب، تُلغى العملات ومكافآت الدعوة التي كسبها وتُعاد العملات المصروفة عليه. ويجوز لنا إلغاء المكافآت المحصّلة بإساءة الاستخدام.",
    "يجوز لنا تعديل البرنامج أو إنهاؤه. وتبقى العملات المكتسبة صالحة حتى انتهاء مدتها."
  ]
};

export default function RewardsTerms({ locale }: { locale: string }) {
  const [title, ...points] = TEXT[locale] ?? TEXT.en;
  return (
    <>
      <H2 id="rewards">{title}</H2>
      <UL>
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </UL>
    </>
  );
}

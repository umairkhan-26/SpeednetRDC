import type { Names } from "@/i18n/names";
import type { FaqItem, Plan } from "@/lib/types";
import type { BlogPost } from "@/content/blog/types";
import { arubaEsim } from "@/content/blog/esim-aruba";
import { drCongoEsim } from "@/content/blog/esim-dr-congo";
import { egyptEsim } from "@/content/blog/esim-egypt";
import { japanEsim } from "@/content/blog/esim-japan";
import { mexicoEsim } from "@/content/blog/esim-mexico";
import { moroccoEsim } from "@/content/blog/esim-morocco";
import { southAfricaEsim } from "@/content/blog/esim-south-africa";
import { switzerlandEsim } from "@/content/blog/esim-switzerland";
import { thailandEsim } from "@/content/blog/esim-thailand";
import { usaEsim } from "@/content/blog/esim-usa";
import { luxembourgVisitors } from "@/content/blog/internet-luxembourg-visitors";
import { curacao } from "./curacao";
import { dominicanRepublic } from "./dominican-republic";
import { senegal } from "./senegal";
import { suriname } from "./suriname";
import { turkey } from "./turkey";

/** A country page's own text, one per language: what is particular to this destination. */
export type DestinationText = {
  title: string;
  intro: string;
  /** Its answer is written from the plans on sale (COST below), never typed. */
  costQuestion: string;
  items: { question: string; answer: string }[];
};

const TEXTS: Record<string, Record<string, DestinationText>> = {
  curacao,
  "dominican-republic": dominicanRepublic,
  senegal,
  suriname,
  turkey,
};

/**
 * Countries whose guide already answers the local questions: the page shows these sections of it
 * (the heading with this English text, and the paragraph under it), so a fact is corrected in one place.
 */
const FROM_GUIDE: Record<string, { guide: BlogPost; headings: string[] }> = {
  aruba: { guide: arubaEsim, headings: ["What do I need to enter Aruba?", "Will I have internet in Oranjestad and at the beaches?", "Does an Aruba plan also work in Curaçao?"] },
  "congo-democratic-republic": { guide: drCongoEsim, headings: ['Do I need the "Congo" plan or the DR Congo plan?', "Is 1 GB enough?", "Will I have a signal everywhere?", "Should I buy a local SIM instead?"] },
  egypt: { guide: egyptEsim, headings: ["Will I have internet in Hurghada, Cairo and on the Nile?", "Do I need a visa for Egypt?"] },
  japan: { guide: japanEsim, headings: ["Will my eSIM work outside the big cities?", "Does a Japan plan also work in South Korea or Taiwan?", "Do I have to use Visit Japan Web?"] },
  mexico: { guide: mexicoEsim, headings: ["Will I have internet in Cancún, Mexico City and at the ruins?", "Does the plan also work in the United States?", "Do I need a visa for Mexico?"] },
  morocco: { guide: moroccoEsim, headings: ["Will I have internet in Marrakech and other cities?", "Does an eSIM work in the Sahara and the Atlas Mountains?", "Does a Europe plan work in Morocco?"] },
  "south-africa": { guide: southAfricaEsim, headings: ["Will I have a signal on safari in the Kruger National Park?", "Does a South Africa plan also work in Eswatini, Lesotho or Botswana?", "Is there an online form for entering South Africa?"] },
  switzerland: { guide: switzerlandEsim, headings: ["Why can roaming in Switzerland cost extra?", "Which plan do I need if I also visit a neighbouring country?", "Will I have signal in the mountains?"] },
  thailand: { guide: thailandEsim, headings: ["Will my eSIM work on the Thai islands?", "Does a Thailand plan also work in Malaysia, Laos or Cambodia?", "Do I have to fill in an arrival card for Thailand?"] },
  "united-states": { guide: usaEsim, headings: ["Will my phone work in the USA?", "Does a US eSIM work in Canada or Mexico?", "Do I need a visa or an ESTA?"] },
  luxembourg: { guide: luxembourgVisitors, headings: ["Do I need to buy anything at all?", "Can a travel eSIM replace home broadband?"] },
};

/** The guide sections above, in this language. Every language of a guide has the same blocks in the same order. */
function guideItems(slug: string, locale: string): { question: string; answer: string }[] {
  const source = FROM_GUIDE[slug];
  const body = source?.guide.text[locale]?.body;
  if (!body) return [];
  return source.headings.map((heading) => {
    const at = source.guide.text.en.body.findIndex((block) => "h2" in block && block.h2 === heading);
    const [question, answer] = [body[at], body[at + 1]];
    // Fail the build rather than show a country page with a missing answer.
    if (!question || !("h2" in question) || !answer || !("p" in answer)) throw new Error(`Guide section "${heading}" not found (${slug}, ${locale})`);
    return { question: question.h2, answer: answer.p };
  });
}

/** {price} and {plan}: the cheapest plan. {week}: the cheapest 3 GB plan. */
const COST: Record<string, string> = {
  en: "From {price} ({plan}). For about a week of maps, social media and photos, 3 GB is a good guide: {week}. You pay once: no contract, nothing to cancel.",
  de: "Ab {price} ({plan}). Für etwa eine Woche mit Karten, sozialen Netzwerken und Fotos sind 3 GB ein guter Richtwert: {week}. Sie zahlen einmal: kein Vertrag, nichts zu kündigen.",
  fr: "À partir de {price} ({plan}). Pour environ une semaine de cartes, réseaux sociaux et photos, 3 Go sont un bon repère : {week}. Vous payez une seule fois : pas de contrat, rien à résilier.",
  es: "Desde {price} ({plan}). Para una semana de mapas, redes sociales y fotos, 3 GB son una buena referencia: {week}. Pagas una sola vez: sin contrato y sin nada que cancelar.",
  pt: "Desde {price} ({plan}). Para cerca de uma semana de mapas, redes sociais e fotografias, 3 GB são uma boa referência: {week}. Paga uma só vez: sem contrato e sem nada para cancelar.",
  nl: "Vanaf {price} ({plan}). Voor ongeveer een week met kaarten, sociale media en foto’s is 3 GB een goede richtlijn: {week}. Je betaalt één keer: geen contract, niets om op te zeggen.",
  it: "Da {price} ({plan}). Per circa una settimana di mappe, social e foto, 3 GB sono un buon riferimento: {week}. Paghi una sola volta: nessun contratto, niente da disdire.",
  ar: "ابتداءً من {price} ({plan}). لأسبوع تقريباً من الخرائط ووسائل التواصل الاجتماعي والصور، تُعد 3 غيغابايت تقديراً جيداً: {week}. تدفع مرة واحدة: بلا عقد ولا شيء تحتاج إلى إلغائه.",
  zh: "{price} 起（{plan}）。如果使用地图、社交媒体和发送照片，一周约 3 GB 是不错的参考：{week}。一次性付款：无合约，也无需取消。",
  ja: "{price}から（{plan}）。地図、SNS、写真を約1週間使うなら3GBが目安で、{week}です。お支払いは1回だけで、契約も解約手続きもありません。",
  ko: "{price}부터({plan}). 지도, 소셜 미디어, 사진을 약 일주일 쓴다면 3GB가 적당하며 가격은 {week}입니다. 한 번만 결제하고, 약정도 해지할 것도 없습니다.",
};

/**
 * Questions every country page answers from the plans on sale. The country stands on its own before a
 * colon, because many languages would need an article or a case ending inside a sentence.
 * {size}, {plan}, {price}: the plan with the lowest price per gigabyte, at {perGb}.
 */
const GENERAL: Record<string, { title: string; cost: string; once: string; valueQuestion: string; value: string; alsoQuestion: string; also: string }> = {
  en: { title: "{country} eSIM: prices and questions", cost: "{country} eSIM: how much does it cost?", once: "You pay once: no contract, nothing to cancel.", valueQuestion: "Which plan has the lowest price per GB?", value: "{plan} for {price}. That is about {perGb} per GB. Only choose a large plan if you will use the data, because what is left ends with the plan.", alsoQuestion: "What if I visit more than one country?", also: "A plan for one country works only there. These plans cover several countries, including this one: {list}." },
  de: { title: "eSIM {country}: Preise und Fragen", cost: "eSIM {country}: Was kostet sie?", once: "Sie zahlen einmal: kein Vertrag, nichts zu kündigen.", valueQuestion: "Welcher Tarif hat den niedrigsten Preis pro GB?", value: "{plan} für {price}. Das sind etwa {perGb} pro GB. Wählen Sie einen großen Tarif nur, wenn Sie die Daten auch nutzen, denn der Rest verfällt mit dem Ende des Tarifs.", alsoQuestion: "Was gilt, wenn ich mehrere Länder besuche?", also: "Ein Tarif für ein Land gilt nur dort. Diese Tarife decken mehrere Länder ab, auch dieses: {list}." },
  fr: { title: "eSIM {country} : prix et questions", cost: "eSIM {country} : combien ça coûte ?", once: "Vous payez une seule fois : pas de contrat, rien à résilier.", valueQuestion: "Quel forfait a le prix le plus bas par Go ?", value: "{plan} à {price}, soit environ {perGb} par Go. Ne prenez un grand forfait que si vous utiliserez les données : ce qui reste est perdu à la fin du forfait.", alsoQuestion: "Et si je visite plusieurs pays ?", also: "Un forfait pour un pays ne fonctionne que dans ce pays. Ces forfaits couvrent plusieurs pays, dont celui-ci : {list}." },
  es: { title: "eSIM {country}: precios y preguntas", cost: "eSIM {country}: ¿cuánto cuesta?", once: "Pagas una sola vez: sin contrato y sin nada que cancelar.", valueQuestion: "¿Qué plan tiene el precio más bajo por GB?", value: "{plan} por {price}. Son unos {perGb} por GB. Elige un plan grande solo si vas a usar los datos, porque lo que sobra se pierde al terminar el plan.", alsoQuestion: "¿Y si visito más de un país?", also: "Un plan de un país solo funciona en ese país. Estos planes cubren varios países, incluido este: {list}." },
  pt: { title: "eSIM {country}: preços e perguntas", cost: "eSIM {country}: quanto custa?", once: "Paga uma só vez: sem contrato e sem nada para cancelar.", valueQuestion: "Que plano tem o preço mais baixo por GB?", value: "{plan} por {price}. São cerca de {perGb} por GB. Escolha um plano grande só se for usar os dados, porque o que sobra perde-se no fim do plano.", alsoQuestion: "E se visitar mais do que um país?", also: "Um plano de um país só funciona nesse país. Estes planos abrangem vários países, incluindo este: {list}." },
  nl: { title: "eSIM {country}: prijzen en vragen", cost: "eSIM {country}: wat kost het?", once: "Je betaalt één keer: geen contract, niets om op te zeggen.", valueQuestion: "Welk pakket heeft de laagste prijs per GB?", value: "{plan} voor {price}. Dat is ongeveer {perGb} per GB. Kies alleen een groot pakket als je de data ook gebruikt, want wat over is vervalt als het pakket afloopt.", alsoQuestion: "En als ik meer dan één land bezoek?", also: "Een pakket voor één land werkt alleen daar. Deze pakketten dekken meerdere landen, waaronder dit land: {list}." },
  it: { title: "eSIM {country}: prezzi e domande", cost: "eSIM {country}: quanto costa?", once: "Paghi una sola volta: nessun contratto, niente da disdire.", valueQuestion: "Quale piano ha il prezzo più basso per GB?", value: "{plan} a {price}. Sono circa {perGb} per GB. Scegli un piano grande solo se userai i dati, perché quelli che avanzano si perdono alla fine del piano.", alsoQuestion: "E se visito più di un paese?", also: "Un piano per un paese funziona solo lì. Questi piani coprono più paesi, incluso questo: {list}." },
  ar: { title: "eSIM {country}: الأسعار والأسئلة", cost: "eSIM {country}: كم التكلفة؟", once: "تدفع مرة واحدة: بلا عقد ولا شيء تحتاج إلى إلغائه.", valueQuestion: "أي باقة لها أقل سعر لكل غيغابايت؟", value: "{plan} بسعر {price}، أي نحو {perGb} لكل غيغابايت. اختر باقة كبيرة فقط إذا كنت ستستخدم البيانات، لأن المتبقي ينتهي بانتهاء الباقة.", alsoQuestion: "ماذا لو زرت أكثر من دولة؟", also: "باقة الدولة الواحدة تعمل في تلك الدولة فقط. تغطي هذه الباقات عدة دول منها هذه الدولة: {list}." },
  zh: { title: "{country} eSIM：价格与常见问题", cost: "{country} eSIM：多少钱？", once: "一次性付款：无合约，也无需取消。", valueQuestion: "哪个套餐每 GB 价格最低？", value: "{plan}，价格 {price}，约合每 GB {perGb}。用得完流量时再选大套餐，因为剩余流量会随套餐到期而失效。", alsoQuestion: "如果要去多个国家怎么办？", also: "单一国家的套餐只能在该国使用。以下套餐覆盖多个国家，其中包括该国：{list}。" },
  ja: { title: "{country}のeSIM：料金とよくある質問", cost: "{country}のeSIM：料金はいくらですか？", once: "お支払いは1回だけで、契約も解約手続きもありません。", valueQuestion: "1GBあたりの料金が最も安いプランはどれですか？", value: "{plan}（{price}）で、1GBあたり約{perGb}です。残ったデータはプラン終了とともになくなるので、使い切れる場合にだけ大きいプランを選んでください。", alsoQuestion: "複数の国を訪れる場合は？", also: "1か国用のプランはその国だけで使えます。この国を含む複数の国で使えるプランは次のとおりです：{list}。" },
  ko: { title: "{country} eSIM: 가격과 자주 묻는 질문", cost: "{country} eSIM: 얼마인가요?", once: "한 번만 결제하고, 약정도 해지할 것도 없습니다.", valueQuestion: "1GB당 가격이 가장 낮은 요금제는 무엇인가요?", value: "{plan}, 가격은 {price}입니다. 1GB당 약 {perGb}입니다. 남은 데이터는 요금제가 끝나면 사라지므로, 다 쓸 수 있을 때만 큰 요금제를 고르세요.", alsoQuestion: "여러 나라를 방문한다면 어떻게 하나요?", also: "한 나라 요금제는 그 나라에서만 됩니다. 이 나라를 포함해 여러 나라에서 쓸 수 있는 요금제는 다음과 같습니다: {list}." },
};

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);

/**
 * The text for a country page in this language. Countries without a text of their own get the
 * questions answered from their plans. `multiCountry`: the regional and global plans that work there
 * too. Returns null when the country has no plan on sale.
 */
export function getDestinationText(
  country: { slug: string; name: string; iso: string },
  plans: Plan[],
  multiCountry: Plan[],
  names: Names,
): { title: string; intro?: string; faq: FaqItem[] } | null {
  const { slug } = country;
  const own = TEXTS[slug]?.[names.locale];
  const general = GENERAL[names.locale];
  const byPrice = [...plans].sort((a, b) => a.price - b.price);
  const cheapest = byPrice[0];
  if (!cheapest || !general) return null;

  const size = (plan: Plan) => `${names.data(plan.dataAmountGb)} / ${names.validity(plan.validityDays)}`;
  const countryName = names.country(country);
  const week = byPrice.find((plan) => plan.dataAmountGb === 3);
  const cost = week
    ? fill(COST[names.locale], { price: names.price(cheapest.price), plan: size(cheapest), week: names.price(week.price) })
    : `${names.price(cheapest.price)} (${size(cheapest)}). ${general.once}`;
  const items = [{ question: own?.costQuestion ?? fill(general.cost, { country: countryName }), answer: cost }];

  if (own) {
    items.push(...own.items);
  } else {
    const perGb = (plan: Plan) => (typeof plan.dataAmountGb === "number" ? plan.price / plan.dataAmountGb : Infinity);
    const value = byPrice.reduce((best, plan) => (perGb(plan) < perGb(best) ? plan : best));
    if (value !== cheapest) {
      items.push({ question: general.valueQuestion, answer: fill(general.value, { plan: size(value), price: names.price(value.price), perGb: names.price(perGb(value)) }) });
    }
    const fromGuide = guideItems(slug, names.locale);
    items.push(...fromGuide);
    if (!fromGuide.length && multiCountry.length) {
      const list = names.list(multiCountry.map((plan) => `${names.planName(plan)} (${names.price(plan.price)})`));
      items.push({ question: general.alsoQuestion, answer: fill(general.also, { list }) });
    }
  }
  return {
    title: own?.title ?? fill(general.title, { country: countryName }),
    intro: own?.intro,
    faq: items.map((item, i) => ({ id: `${slug}-${i}`, ...item })),
  };
}

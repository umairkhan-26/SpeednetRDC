import type { Names } from "@/i18n/names";
import type { FaqItem, Plan } from "@/lib/types";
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

/** The text for a country page in this language, or null when the country has none yet. */
export function getDestinationText(slug: string, plans: Plan[], names: Names): { title: string; intro: string; faq: FaqItem[] } | null {
  const text = TEXTS[slug]?.[names.locale];
  const byPrice = [...plans].sort((a, b) => a.price - b.price);
  const week = byPrice.find((plan) => plan.dataAmountGb === 3);
  if (!text || !week) return null;
  const cheapest = byPrice[0];
  const cost = COST[names.locale]
    .replace("{price}", names.price(cheapest.price))
    .replace("{plan}", `${names.data(cheapest.dataAmountGb)} / ${names.validity(cheapest.validityDays)}`)
    .replace("{week}", names.price(week.price));
  return {
    title: text.title,
    intro: text.intro,
    faq: [{ question: text.costQuestion, answer: cost }, ...text.items].map((item, i) => ({ id: `${slug}-${i}`, ...item })),
  };
}

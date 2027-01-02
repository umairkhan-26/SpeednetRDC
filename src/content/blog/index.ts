import type { BlogPost } from "./types";
import { bestTimeDominicanRepublic } from "./best-time-dominican-republic";
import { usaEsim } from "./esim-usa";
import { esimNotWorking } from "./esim-not-working";
import { esimOrSim } from "./esim-or-sim-card";
import { phonesWithEsim } from "./phones-with-esim";
import { dataOnHoliday } from "./how-much-data-on-holiday";
import { installEsim } from "./how-to-install-an-esim";
import { whatIsEsim } from "./what-is-an-esim";
import { arubaEsim } from "./esim-aruba";
import { caribbeanEsim } from "./esim-caribbean";
import { curacaoEsim } from "./esim-curacao";
import { dominicanRepublicETicket } from "./dominican-republic-e-ticket";
import { drCongoEsim } from "./esim-dr-congo";
import { dominicanRepublicEsim } from "./esim-dominican-republic";
import { egyptEsim } from "./esim-egypt";
import { luxembourgVisitors } from "./internet-luxembourg-visitors";
import { internetAbroad } from "./internet-abroad";
import { japanEsim } from "./esim-japan";
import { moroccoEsim } from "./esim-morocco";
import { southAfricaEsim } from "./esim-south-africa";
import { switzerlandEsim } from "./esim-switzerland";
import { thailandEsim } from "./esim-thailand";
import { turkeyEsim } from "./esim-turkey";
import { turnOffRoaming } from "./turn-off-data-roaming";
import { warmInWinter } from "./warm-in-january-and-february";
import { whatsappAbroad } from "./whatsapp-abroad";
import { mexicoEsim } from "./esim-mexico";
import { powerBankPlane } from "./power-bank-on-a-plane";
import { warmInMarch } from "./warm-in-march";

const POSTS: BlogPost[] = [powerBankPlane, warmInMarch, mexicoEsim, esimNotWorking, whatsappAbroad, dominicanRepublicETicket, japanEsim, southAfricaEsim, esimOrSim, phonesWithEsim, internetAbroad, thailandEsim, moroccoEsim, switzerlandEsim, turnOffRoaming, bestTimeDominicanRepublic, usaEsim, whatIsEsim, installEsim, dataOnHoliday, drCongoEsim, luxembourgVisitors, caribbeanEsim, dominicanRepublicEsim, warmInWinter, egyptEsim, curacaoEsim, turkeyEsim, arubaEsim];

const visible = (post: BlogPost) => post.published || process.env.NODE_ENV !== "production";

export function getPost(slug: string) {
  return POSTS.find((post) => post.slug === slug && visible(post));
}

/** The posts written in this language, newest first. */
export function getPosts(locale: string) {
  return POSTS.filter((post) => visible(post) && post.text[locale]).sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * The guides to show on a country page, at most three: first the guides about the country
 * itself, then those that link to it by name, then those about its whole region.
 */
export function getPostsForCountry(locale: string, country: { slug: string; region: string }) {
  const closeness = (post: BlogPost) => {
    if (post.countrySlug === country.slug) return 0;
    const blocks = post.text[locale]!.body;
    if (blocks.some((block) => "destinations" in block && block.destinations.includes(country.slug))) return 1;
    if (blocks.some((block) => "ownPlans" in block && block.ownPlans === country.region)) return 2;
    return null;
  };
  return getPosts(locale)
    .flatMap((post) => {
      const rank = closeness(post);
      return rank === null ? [] : [{ post, rank }];
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map(({ post }) => post);
}

export function postLocales(post: BlogPost) {
  return Object.keys(post.text);
}

/** Every language that has at least one post. */
export function blogLocales() {
  return [...new Set(POSTS.filter(visible).flatMap(postLocales))];
}

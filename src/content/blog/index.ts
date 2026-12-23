import type { BlogPost } from "./types";
import { arubaEsim } from "./esim-aruba";
import { caribbeanEsim } from "./esim-caribbean";
import { curacaoEsim } from "./esim-curacao";
import { dominicanRepublicEsim } from "./esim-dominican-republic";
import { egyptEsim } from "./esim-egypt";
import { turkeyEsim } from "./esim-turkey";
import { warmInWinter } from "./warm-in-january-and-february";

const POSTS: BlogPost[] = [caribbeanEsim, dominicanRepublicEsim, warmInWinter, egyptEsim, curacaoEsim, turkeyEsim, arubaEsim];

const visible = (post: BlogPost) => post.published || process.env.NODE_ENV !== "production";

export function getPost(slug: string) {
  return POSTS.find((post) => post.slug === slug && visible(post));
}

/** The posts written in this language, newest first. */
export function getPosts(locale: string) {
  return POSTS.filter((post) => visible(post) && post.text[locale]).sort((a, b) => b.date.localeCompare(a.date));
}

export function postLocales(post: BlogPost) {
  return Object.keys(post.text);
}

/** Every language that has at least one post. */
export function blogLocales() {
  return [...new Set(POSTS.filter(visible).flatMap(postLocales))];
}

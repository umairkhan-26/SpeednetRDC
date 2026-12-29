import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatTag } from "@/i18n/routing";
import Accordion from "@/components/ui/Accordion";
import PlanCard from "@/components/plans/PlanCard";
import { getPost, postLocales } from "@/content/blog";
import { blogMetadata } from "@/content/blog/metadata";
import { countries } from "@/data/countries";
import { getPlansForCountry, getPlansForRegion } from "@/data/plans";
import { getNames } from "@/i18n/get-names";
import { blogPosting, breadcrumbs, faqPage, JsonLd } from "@/lib/jsonld";

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug);
  const text = post?.text[locale];
  if (!post || !text) return {};
  return {
    ...blogMetadata(locale, postLocales(post), `/blog/${slug}`, text.title, text.summary),
    ...(post.published ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function BlogPostPage({ params }: Params) {
  const { locale, slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const text = post.text[locale];
  if (!text) redirect(`/en/blog/${slug}`);

  const t = await getTranslations({ locale, namespace: "blog" });
  const names = await getNames(locale);
  const plans = [
    ...(post.countrySlug ? getPlansForCountry(post.countrySlug) : []),
    ...(post.regionSlug ? getPlansForRegion(post.regionSlug) : []),
  ].sort((a, b) => a.price - b.price);
  const date = new Intl.DateTimeFormat(formatTag(locale), { dateStyle: "long", timeZone: "UTC" }).format(new Date(post.date));

  return (
    <article className="py-10">
      <JsonLd data={breadcrumbs(locale, [{ name: t("title"), path: "/blog" }, { name: text.title, path: `/blog/${slug}` }])} />
      <JsonLd data={blogPosting({ title: text.title, summary: text.summary, path: `/${locale}/blog/${slug}`, locale, date: post.date, image: post.image })} />
      <JsonLd data={faqPage(text.faq)} />
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <Link href="/blog" className="text-sm font-semibold text-orange hover:underline">{t("all")}</Link>
          <h1 className="mt-3 text-3xl font-light tracking-tight text-ink sm:text-5xl">{text.title}</h1>
          <p className="mt-3 text-sm text-muted">
            <time dateTime={post.date}>{date}</time>
            {!post.published && <span className="ms-2 rounded-full bg-orange px-2.5 py-0.5 text-xs font-bold text-white">{t("draft")}</span>}
          </p>
          {post.countrySlug && (
            <Link href={`/destinations/${post.countrySlug}`} className="mt-5 inline-block rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white">{t("seePlans")}</Link>
          )}
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl">
            <Image src={post.image} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-ink/85">
            {text.body.map((block, i) => {
              if ("h2" in block) return <h2 key={i} className="pt-4 text-2xl font-semibold text-ink">{block.h2}</h2>;
              if ("p" in block) return <p key={i}>{block.p}</p>;
              if ("link" in block) return <p key={i}><Link href={block.link} className="inline-block rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white">{block.label}</Link></p>;
              if ("table" in block) {
                const [head, ...rows] = block.table;
                return (
                  <div key={i} className="overflow-x-auto rounded-2xl border border-line bg-white">
                    <table className="w-full min-w-[36rem] text-start text-sm">
                      <thead>
                        <tr className="border-b border-line">
                          {head.map((cell, c) => cell ? <th key={c} scope="col" className="p-4 text-start font-semibold text-ink">{cell}</th> : <td key={c} />)}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map(([name, ...cells]) => (
                          <tr key={name} className="border-b border-line align-top last:border-0">
                            <th scope="row" className="p-4 text-start font-semibold text-ink">{name}</th>
                            {cells.map((cell, c) => <td key={c} className="p-4">{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              if ("coverage" in block) {
                const places = getPlansForRegion(post.regionSlug!).find((plan) => plan.zone === block.coverage)?.countriesIncluded ?? [];
                return <p key={i} className="rounded-2xl border border-line bg-white p-5 text-sm">{names.list(names.countryList(places))}</p>;
              }
              if ("ownPlans" in block || "destinations" in block) {
                const own = countries
                  .filter((country) => ("destinations" in block ? block.destinations.includes(country.slug) : country.region === block.ownPlans))
                  .flatMap((country) => {
                    const prices = getPlansForCountry(country.slug).map((plan) => plan.price);
                    return prices.length ? [{ slug: country.slug, label: names.country(country), from: Math.min(...prices) }] : [];
                  })
                  .sort((a, b) => a.label.localeCompare(b.label, locale));
                return (
                  <ul key={i} className="grid gap-2 sm:grid-cols-2">
                    {own.map((item) => (
                      <li key={item.slug}>
                        <Link href={`/destinations/${item.slug}`} className="flex justify-between gap-3 rounded-xl border border-line bg-white px-4 py-2.5 text-sm hover:border-orange">
                          <span className="font-semibold text-ink">{item.label}</span>
                          <span className="text-orange">{names.price(item.from)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                );
              }
              const List = "steps" in block ? "ol" : "ul";
              const items = "steps" in block ? block.steps : block.list;
              return (
                <List key={i} className={`space-y-2 ps-6 ${"steps" in block ? "list-decimal" : "list-disc"} marker:text-orange`}>
                  {items.map((item) => <li key={item}>{item}</li>)}
                </List>
              );
            })}
          </div>
        </div>

        {plans.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
          </div>
        )}

        <div className="mx-auto mt-12 max-w-3xl">
          {post.countrySlug && (
            <div className="flex flex-wrap gap-3">
              <Link href={`/destinations/${post.countrySlug}`} className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white">{t("seePlans")}</Link>
              <Link href="/device-compatibility" className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink">{t("checkPhone")}</Link>
            </div>
          )}
          <h2 className="mt-10 text-2xl font-semibold text-ink">{t("faq")}</h2>
          <div className="mt-4">
            <Accordion items={text.faq.map((item, i) => ({ id: `faq-${i}`, ...item }))} />
          </div>
        </div>
      </div>
    </article>
  );
}

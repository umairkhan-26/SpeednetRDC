import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { blogLocales, getPosts } from "@/content/blog";
import { blogMetadata } from "@/content/blog/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return blogMetadata(locale, blogLocales(), "/blog", t("title"), t("subtitle"));
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const posts = getPosts(locale);
  if (posts.length === 0) {
    if (locale !== "en" && getPosts("en").length > 0) redirect("/en/blog");
    notFound();
  }
  const t = await getTranslations({ locale, namespace: "blog" });

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-light tracking-tight text-ink sm:text-5xl">{t("title")}</h1>
        <p className="mt-3 text-muted">{t("subtitle")}</p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const text = post.text[locale]!;
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span className="relative block aspect-[16/9]">
                <Image src={post.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </span>
              <span className="flex flex-col gap-2 p-5">
                <span className="text-lg font-bold text-ink">{text.title}</span>
                <span className="text-sm text-muted">{text.summary}</span>
                <span className="mt-1 text-sm font-semibold text-orange">{t("read")}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

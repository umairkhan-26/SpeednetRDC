import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import GuideCard from "@/components/blog/GuideCard";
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
        {posts.map((post) => <GuideCard key={post.slug} post={post} locale={locale} />)}
      </div>
    </div>
  );
}

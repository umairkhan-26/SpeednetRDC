import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { BlogPost } from "@/content/blog/types";

/**
 * One travel guide as a card: on the guides page and on the country pages it is about.
 * The link names its language: without it, links in server components go to the English page.
 */
export default async function GuideCard({ post, locale }: { post: BlogPost; locale: string }) {
  const t = await getTranslations({ locale, namespace: "blog" });
  const text = post.text[locale]!;
  return (
    <Link
      locale={locale}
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
}

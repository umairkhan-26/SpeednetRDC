"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { Globe } from "lucide-react";
import { useNames } from "@/i18n/use-names";
import Flag from "@/components/ui/Flag";

export default function DestinationTile({
  href,
  imageUrl,
  code,
  isGlobal = false,
  name,
  subtitle,
  fromPrice,
  size = "md",
}: {
  href: string;
  imageUrl: string;
  code: string;
  isGlobal?: boolean;
  name: string;
  subtitle: string;
  fromPrice: number;
  size?: "sm" | "md";
}) {
  const t = useTranslations("destinationTile");
  const names = useNames();
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-line transition-all hover:-translate-y-0.5 hover:shadow-xl"
    >
      <div
        className={`relative w-full overflow-hidden ${size === "sm" ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-square"}`}
      >
        {/* The flag sits behind the photo: shown while it loads, or if it never does. */}
        {!isGlobal && (
          <span className="absolute inset-0 flex items-center justify-center bg-panel">
            <Flag iso={code} className="h-16 w-24 rounded-md shadow-sm" />
          </span>
        )}
        <Image
          src={imageUrl}
          alt=""
          fill
          quality={85}
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/0" />

        <span className="absolute start-2.5 top-2.5 flex h-7 items-center justify-center rounded-md bg-white/95 px-1.5 shadow">
          {isGlobal ? <Globe className="size-4 text-orange" /> : <Flag iso={code} className="h-4 w-6 rounded-[2px]" />}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="text-sm font-semibold text-white">{name}</p>
          <p className="text-[11px] text-white/75">
            {subtitle} &middot; {t("from")} <span className="font-semibold text-orange-soft">{names.price(fromPrice)}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

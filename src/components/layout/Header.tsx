"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { ArrowRight, ChevronDown, Globe2, Map as MapIcon, Menu, QrCode, UserRound, X } from "lucide-react";
import { clsx } from "clsx";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import CartLink from "./CartLink";
import Flag from "@/components/ui/Flag";
import { BRAND_COLORS, BrandMark } from "@/components/ui/BrandLogos";
import { getCountryBySlug } from "@/data/countries";
import { POPULAR_COUNTRIES } from "@/data/popular-countries";
import { SUPPORT_PHONE, supportWhatsappUrl } from "@/lib/contact";
import { useNames } from "@/i18n/use-names";

/** Slim bar above the header: three facts the site stands behind, and the WhatsApp line. */
function TopBar() {
  const t = useTranslations("homeRedesign");
  return (
    <div className="bg-ink text-white">
      <div className="container-page flex h-9 items-center justify-center gap-6 text-[13px] sm:justify-between">
        <div className="hidden items-center gap-6 text-white/80 sm:flex">
          <span className="inline-flex items-center gap-2">
            <QrCode className="size-3.5 text-orange" /> {t("trustInstant")}
          </span>
          <span className="hidden items-center gap-2 md:inline-flex">
            <BrandMark name="stripe" color="#fff" className="size-3.5" /> {t("trustStripe")}
          </span>
        </div>
        <a href={supportWhatsappUrl("Hello SpeedNetRDC")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-white hover:text-[#25D366]">
          <BrandMark name="whatsapp" color={BRAND_COLORS.whatsapp} className="size-4" />
          <span dir="ltr">{SUPPORT_PHONE}</span>
        </a>
      </div>
    </div>
  );
}

/** Destinations menu: the three ways to buy, and the popular countries with their flags. */
function DestinationsMenu({ label, active }: { label: string; active: boolean }) {
  const t = useTranslations("nav");
  const tr = useTranslations("homeRedesign");
  const names = useNames();
  const popular = POPULAR_COUNTRIES.flatMap((slug) => {
    const c = getCountryBySlug(slug);
    return c ? [c] : [];
  }).slice(0, 8);
  const ways = [
    { href: "/destinations", label: tr("menuAllCountries"), Icon: MapIcon },
    { href: "/regional-plans", label: t("regionalPlans"), Icon: Globe2 },
    { href: "/global-plans", label: t("globalPlans"), Icon: Globe2 },
  ];
  return (
    <div className="group relative">
      <Link
        href="/destinations"
        className={clsx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors", active ? "text-orange" : "text-ink/80 hover:bg-ink/5 hover:text-ink")}
      >
        {label}
        <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
      </Link>
      <div className="invisible absolute start-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 rtl:translate-x-1/2">
        <div className="grid grid-cols-[11rem_1fr] gap-4 rounded-3xl bg-white p-4 shadow-[0_30px_70px_-25px_rgba(10,10,10,0.4)] ring-1 ring-ink/5">
          <ul className="space-y-1 border-e border-ink/5 pe-3">
            {ways.map(({ href, label: l, Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-panel">
                  <Icon className="size-4 text-orange" /> {l}
                </Link>
              </li>
            ))}
          </ul>
          <div>
            <p className="px-2 pb-2 text-xs font-medium text-ink/50">{tr("menuPopular")}</p>
            <ul className="grid grid-cols-2 gap-1">
              {popular.map((c) => (
                <li key={c.slug}>
                  <Link href={`/destinations/${c.slug}`} className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm text-ink hover:bg-panel">
                    <Flag iso={c.iso} className="h-4 w-6 rounded-[3px]" />
                    <span className="truncate">{names.country(c)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("nav");
  const tr = useTranslations("homeRedesign");
  const compact = locale !== "en";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navLinks = [
    { label: t("esimStore"), href: "/esim-store" },
    { label: t("physicalSim"), href: "/physical-sim" },
    { label: t("howItWorks"), href: "/how-it-works" },
    { label: t("help"), href: "/help" },
  ];
  const mobileLinks = [
    { label: t("esimStore"), href: "/esim-store" },
    { label: t("destinations"), href: "/destinations" },
    { label: t("regionalPlans"), href: "/regional-plans" },
    { label: t("globalPlans"), href: "/global-plans" },
    { label: t("physicalSim"), href: "/physical-sim" },
    { label: t("howItWorks"), href: "/how-it-works" },
    { label: t("help"), href: "/help" },
  ];
  const linkClass = (href: string) =>
    clsx(
      "whitespace-nowrap rounded-full px-3 py-2 font-medium transition-colors",
      compact ? "text-[13px]" : "text-sm",
      isActive(href) ? "text-orange" : "text-ink/80 hover:bg-ink/5 hover:text-ink",
    );

  return (
    <header className="sticky top-0 z-40">
      <TopBar />
      <div className={clsx("border-b transition-colors duration-300", scrolled ? "border-ink/10 bg-page/90 backdrop-blur-md" : "border-transparent bg-page")}>
        <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
          <div className="shrink-0">
            <Logo href={`/${locale}`} animate />
          </div>

          <nav className="hidden min-w-0 items-center gap-0.5 xl:flex">
            <Link href={navLinks[0].href} className={linkClass(navLinks[0].href)}>
              {navLinks[0].label}
            </Link>
            <DestinationsMenu label={t("destinations")} active={["/destinations", "/regional-plans", "/global-plans"].some(isActive)} />
            {navLinks.slice(1).map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <LanguageSwitcher />
            <Link href="/account" aria-label={t("myEsims")} title={t("myEsims")} className="flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5">
              <UserRound className="size-[22px]" strokeWidth={1.8} />
            </Link>
            <CartLink always />
            <Link
              href="/esim-store"
              className="ms-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(240,97,4,0.7)] transition-all hover:-translate-y-0.5 hover:bg-orange-soft"
            >
              {tr("headerCta")} <ArrowRight className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>

          <div className="flex items-center gap-1 xl:hidden">
            <CartLink always />
            <button
              type="button"
              aria-label={t("toggleMenu")}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-panel"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-7rem)] overflow-y-auto border-b border-ink/10 bg-page xl:hidden">
          <nav className="container-page flex flex-col gap-1 py-3">
            {mobileLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={clsx("rounded-xl px-3 py-3 text-base font-medium hover:bg-panel", isActive(link.href) ? "text-orange" : "text-ink")}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/account" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 px-4 py-3 text-sm font-semibold text-ink">
                <UserRound className="size-4" /> {t("myEsims")}
              </Link>
              <Link href="/esim-store" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-full bg-orange px-4 py-3 text-sm font-semibold text-white">
                {tr("headerCta")}
              </Link>
            </div>
            <div className="mt-3 border-t border-ink/10 pt-3">
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

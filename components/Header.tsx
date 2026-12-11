import { getLocale, getTranslations } from "next-intl/server";

import { BrandMark } from "@/components/BrandMark";
import { HeaderNav } from "@/components/HeaderNav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MobileMenu } from "@/components/MobileMenu";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/i18n-text";
import { hasCountryKaratPage } from "@/lib/karat-pages";

/** `country`: the page's country slug, so the karat nav points at that
 *  country's pages. Passed by the page — reading request headers here made
 *  every page dynamic. */
export async function Header({ country }: { country?: string } = {}) {
  const t = await getTranslations("Header");
  const locale = await getLocale();
  const languageLabel = pick(locale, {
    en: "Language",
    ar: "اللغة",
    fr: "Langue",
    tr: "Dil",
    ur: "زبان",
    hi: "भाषा",
  });

  // A country's own page where one exists (lib/karat-pages.ts), else the global karat page.
  const navItems = ["24k", "22k", "21k", "18k", "14k"].map((k) => ({
    href: country && hasCountryKaratPage(locale, country, k) ? `/${country}/gold-price/${k}` : `/gold-price/${k}`,
    // Arabic: plain numbers under one "عيار" word (no "٢٤K" mixed-script labels).
    label: pick(locale, { en: k.toUpperCase(), ar: k.replace("k", ""), tr: k.toUpperCase(), hi: k.toUpperCase() }),
  }));

  const siteLinks = [
    {
      href: "/gold-price",
      label: pick(locale, { en: "Prices", ar: "الأسعار", fr: "Prix", tr: "Fiyatlar", ur: "قیمتیں", hi: "भाव" }),
    },
    {
      href: "/gold-price-chart",
      label: pick(locale, { en: "Charts", ar: "الرسم البياني", fr: "Graphiques", tr: "Grafikler", ur: "چارٹس", hi: "चार्ट" }),
    },
    {
      href: "/gold-calculator",
      label: pick(locale, { en: "Calculator", ar: "الحاسبة", fr: "Calculateur", tr: "Hesaplayıcı", ur: "کیلکولیٹر", hi: "कैलकुलेटर" }),
    },
    {
      href: "/precious-metals",
      label: pick(locale, { en: "Metals", ar: "المعادن", fr: "Métaux", tr: "Metaller", ur: "دھاتیں", hi: "धातुएँ" }),
    },
    {
      href: "/news",
      label: pick(locale, { en: "News", ar: "الأخبار", fr: "Actualités", tr: "Haberler", ur: "خبریں", hi: "समाचार" }),
    },
  ];
  // Who runs the site, one tap from every page (owner, 2026-12-11).
  const aboutLink = {
    href: "/about",
    label: pick(locale, { en: "About us", ar: "من نحن", fr: "À propos", tr: "Hakkımızda", ur: "ہمارے بارے میں", hi: "हमारे बारे में" }),
  };


  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Gold Prices Arabia" className="flex min-w-0 shrink-0 items-center">
          <BrandMark height={34} className="h-[34px] w-auto" />
        </Link>

        <HeaderNav
          label={pick(locale, { en: "Main menu", ar: "القائمة الرئيسية", tr: "Ana menü", hi: "मुख्य मेनू" })}
          links={[...siteLinks, { href: "/historical-gold-prices", label: t("historical") }, aboutLink]}
          karats={navItems}
          karatWord={pick(locale, { en: "", ar: "عيار", tr: "", hi: "" })}
        />

        <div className="ms-auto flex items-center gap-4">
          <span className="hidden lg:inline-flex">
            <LanguageSwitcher locale={locale} label={languageLabel} />
          </span>
          <span className="lg:hidden">
            <MobileMenu
              navItems={navItems}
              siteLinks={[...siteLinks, aboutLink]}
              homeLabel={t("home")}
              historicalLabel={t("historical")}
              locale={locale}
              languageLabel={languageLabel}
              liveLabel={t("live")}
            />
          </span>
        </div>
      </div>
    </header>
  );
}

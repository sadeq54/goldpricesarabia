import { Suspense } from "react";
import type React from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AdSensePlacement } from "@/components/AdSensePlacement";
import { Calculator } from "@/components/Calculator";
import { CurrencyTable } from "@/components/CurrencyTable";
import { DebugConsole } from "@/components/DebugConsole";
import { Faq } from "@/components/Faq";
import { Header } from "@/components/Header";
import { HomepageSeoHeader } from "@/components/HomepageSeoHeader";
import { JsonLd } from "@/components/JsonLd";
import { LazyMount } from "@/components/LazyMount";
import { FollowCta } from "@/components/FollowCta";
import { CalculatorSkeleton } from "@/components/skeletons";
import { TradingViewChart } from "@/components/TradingViewChart";
import { NextSteps } from "@/components/NextSteps";
import { PriceDashboard } from "@/components/dashboard/PriceDashboard";
import { Link } from "@/i18n/navigation";
import { calculatorQuote } from "@/lib/calculator-quote";
import { getCachedFxRates, getCachedMetals } from "@/lib/cached-fetchers";
import { COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import type { FxRates } from "@/lib/fx";
import type { MetalsBundle } from "@/lib/goldapi";
import { pick } from "@/lib/i18n-text";
import { hasCountryPage } from "@/lib/karat-pages";
import { withSocial, buildAlternates, buildOpenGraph, SITE_URL } from "@/lib/metadata";

import { homeText } from "./page.i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Page" });
  return withSocial({
    title: t("title"), description: t("description"),
    alternates: buildAlternates(locale, "/"),
    openGraph: buildOpenGraph(locale, "/"),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Streaming sections — each awaits its own promise, falls back to a skeleton
// while data resolves. Same fetch URL across sections is deduped by Next cache.
// ─────────────────────────────────────────────────────────────────────────────

async function CurrencyTableSection({
  mPromise,
  fxPromise,
  locale,
}: {
  mPromise: Promise<MetalsBundle>;
  fxPromise: Promise<FxRates>;
  locale: string;
}) {
  const [m, fx] = await Promise.all([mPromise, fxPromise]);
  return <CurrencyTable spot={m.XAU} fx={fx} locale={locale} />;
}


async function CalculatorSection({
  mPromise,
  fxPromise,
}: {
  mPromise: Promise<MetalsBundle>;
  fxPromise: Promise<FxRates>;
}) {
  const [m, fx] = await Promise.all([mPromise, fxPromise]);
  const spot = m.XAU;
  const calcSpot = calculatorQuote(spot);
  return <Calculator spot={calcSpot} fx={fx} />;
}

async function MetaSection({
  mPromise,
  fxPromise,
  locale,
}: {
  mPromise: Promise<MetalsBundle>;
  fxPromise: Promise<FxRates>;
  locale: string;
}) {
  const [m, fx] = await Promise.all([mPromise, fxPromise]);
  return (
    <>
      {/* `locale`: without it the English, Turkish and Hindi homepages carried Arabic schema text. */}
      <JsonLd spot={m.XAU} siteUrl={SITE_URL} pageOnly locale={locale} />
      <DebugConsole spot={m.XAU} metals={m} fx={fx} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Page");
  const h = homeText(locale);

  // Kick off fetches in parallel; share promises with Suspense children.
  // Cached wrappers ("use cache" + cacheLife) let Next prerender the shell
  // and reuse data across requests via ISR — critical on serverless where
  // raw fetch() caches don't persist across lambda instances.
  const metalsPromise = getCachedMetals();
  const fxPromise = getCachedFxRates();
  const metals = await metalsPromise;


  // Arab markets first in the dashboard's side list; every link is the country's 21K page.
  const sideLinks = [
    "saudi-arabia", "uae", "egypt", "jordan", "kuwait", "qatar", "bahrain", "oman",
    "iraq", "morocco", "algeria", "tunisia", "libya", "lebanon", "palestine", "syria",
  ]
    .filter((slug) => COUNTRY_BY_SLUG[slug] && hasCountryPage(locale, slug))
    .map((slug) => ({ href: `/${slug}/gold-price/21k`, label: countryName(COUNTRY_BY_SLUG[slug], locale) }));
  const allCountries = pick(locale, {
    en: "All 54 countries",
    ar: "كل الدول (54)",
    tr: "Tüm ülkeler (54)",
    hi: "सभी देश (54)",
  });

  return (
    <>
      <MetaSection mPromise={metalsPromise} fxPromise={fxPromise} locale={locale} />
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:pt-4">
        <div className="space-y-8">
            {/* First screen (owner, 2026-12-11): title, prices, and on laptops the top
                edge of the traders' chart showing at the bottom, so people scroll.
                The tighter gaps below apply from lg up only. */}
            <div className="space-y-8 lg:space-y-5">
            {/* The price first, like goldprice.org: only the title above it. */}
            <HomepageSeoHeader locale={locale} part="title" />

            <PriceDashboard
              locale={locale}
              gold={metals.XAU}
              currency="USD"
              unit="oz"
              karat="24k"
              geoMode="full"
              sideTitle={t("countriesH2")}
              sideLinks={sideLinks}
              sideMore={{ href: "/gold-price", label: allCountries }}
              afterQuotes={<NextSteps locale={locale} part="links" home year={metals.XAU ? new Date(metals.XAU.timestamp * 1000).getUTCFullYear() : undefined} />}
              sideFirstOnPhones
            />

            {/* Order set by the owner 2026-12-11: traders' chart right under the
                prices; newest articles and the intro line just above the FAQ. */}
            <TradingViewChart />
            </div>

            <CurrencyTableSection mPromise={metalsPromise} fxPromise={fxPromise} locale={locale} />

            <AdSensePlacement name="inContent" />

            <LazyMount minHeight={400} fallback={<CalculatorSkeleton />}>
              <Suspense fallback={<CalculatorSkeleton />}>
                <CalculatorSection mPromise={metalsPromise} fxPromise={fxPromise} />
              </Suspense>
            </LazyMount>

            {/* The research teaser (English titles of chemistry papers about gold
                nanoparticles) was removed from the homepage 2026-11-23: off-topic for
                a price page and English text on the Arabic homepage. /research keeps it. */}


            {/* "About" and "why trust us" moved off the homepage (2026-11-30, owner):
                /about, /methodology and /editorial-standards carry them in full. */}
            <p className="text-[14px] text-[var(--color-text-muted)]">
              <Link href="/about" className="text-[var(--color-gold)] hover:underline">
                {pick(locale, { en: "About us", ar: "من نحن", tr: "Hakkımızda", hi: "हमारे बारे में" })}
              </Link>
              {" · "}
              <Link href="/methodology" className="text-[var(--color-gold)] hover:underline">
                {pick(locale, { en: "How we calculate prices", ar: "كيف نحسب الأسعار", tr: "Fiyatları nasıl hesaplıyoruz", hi: "हम भाव कैसे निकालते हैं" })}
              </Link>
              {" · "}
              <Link href="/editorial-standards" className="text-[var(--color-gold)] hover:underline">
                {pick(locale, { en: "Editorial standards", ar: "معايير التحرير", tr: "Yayın ilkeleri", hi: "संपादकीय मानक" })}
              </Link>
            </p>

            <FollowCta locale={locale} />

            <NextSteps locale={locale} part="articles" />

            <HomepageSeoHeader locale={locale} part="lead" />

            <Faq />

            <section
              aria-labelledby="sources-heading"
              className="max-w-3xl"
            >
              <h2
                id="sources-heading"
                className="text-[18px] font-semibold text-[var(--color-text)]"
              >
                {h.sourcesH2}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                {h.sourcesP}
              </p>
              <ul className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <li>
                  <a
                    href="https://www.lbma.org.uk/prices-and-data/precious-metal-prices"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center text-[var(--color-gold)] hover:underline"
                  >
                    LBMA — London Bullion Market Association ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.gold.org/goldhub/data/gold-prices"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center text-[var(--color-gold)] hover:underline"
                  >
                    World Gold Council ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.cmegroup.com/markets/metals/precious/gold.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center text-[var(--color-gold)] hover:underline"
                  >
                    {pick(locale, { en: "COMEX gold futures (CME)", ar: "عقود الذهب الآجلة في COMEX (CME)", tr: "COMEX altın vadeli işlemleri (CME)", hi: "COMEX सोना वायदा (CME)" })} ↗
                  </a>
                </li>
                <li>
                  <Link
                    href="/shanghai-gold-exchange"
                    className="inline-flex min-h-8 items-center text-[var(--color-gold)] hover:underline"
                  >
                    {pick(locale, { en: "Shanghai Gold Exchange", ar: "بورصة شنغهاي للذهب", tr: "Şanghay Altın Borsası", hi: "शंघाई गोल्ड एक्सचेंज" })}
                  </Link>
                </li>
              </ul>
            </section>
        </div>
      </main>

    </>
  );
}

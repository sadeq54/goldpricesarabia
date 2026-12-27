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
import { allDashboardMarkets } from "@/components/dashboard/market-prices";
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
  const [metals, markets, fxNow] = await Promise.all([metalsPromise, allDashboardMarkets(locale), fxPromise]);


  // Arab markets first in the dashboard's side list; every link is the country's 21K page.
  const sideLinks = [
    "saudi-arabia", "uae", "egypt", "jordan", "kuwait", "qatar", "bahrain", "oman",
    "iraq", "morocco", "algeria", "tunisia", "libya", "lebanon", "palestine", "syria",
  ]
    .filter((slug) => COUNTRY_BY_SLUG[slug] && hasCountryPage(locale, slug))
    .map((slug) => {
      // Today's 21K gram in the country's money: the shop price where we read
      // one (Jordan's syndicate...), else the world price at the day's rate.
      const cur = COUNTRY_BY_SLUG[slug].currency;
      const shop = markets[cur]?.prices["21k"]?.sell;
      const rate = Number(fxNow[cur]);
      const world = metals.XAU && rate > 0 ? metals.XAU.price_gram_21k * rate : 0;
      const n = shop ?? world;
      const value = n > 0 ? `${n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2, minimumFractionDigits: n >= 1000 ? 0 : 2 })} ${cur}` : undefined;
      const tag = !shop
        ? pick(locale, { en: "world", ar: "عالمي", tr: "dünya", hi: "विश्व" })
        : markets[cur].estimate
          ? pick(locale, { en: "estimate", ar: "تقديري", tr: "tahmini", hi: "अनुमान" })
          : pick(locale, { en: "shops", ar: "محلات", tr: "kuyumcu", hi: "दुकान" });
      return { href: `/${slug}/gold-price/21k`, label: countryName(COUNTRY_BY_SLUG[slug], locale), value, tag };
    });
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
              sideTitle={pick(locale, {
                en: "21K gold per gram today, by country",
                ar: "سعر غرام الذهب عيار 21 اليوم حسب الدولة",
                tr: "Ülkelere göre bugün 21 ayar gram altın",
                hi: "देश के अनुसार आज 21K सोना प्रति ग्राम",
              })}
              sideLinks={sideLinks}
              sideNote={pick(locale, {
                en: "Shops: the selling price local shops publish. World: the international price in local money, before any shop margin.",
                ar: "محلات: سعر البيع الذي تنشره السوق المحلية. عالمي: السعر الدولي بالعملة المحلية قبل هامش المحلات.",
                tr: "Kuyumcu: yerel piyasanın yayımladığı satış fiyatı. Dünya: kuyumcu payı eklenmeden uluslararası fiyat.",
                hi: "दुकान: स्थानीय बाज़ार का प्रकाशित बिक्री भाव। विश्व: दुकान मार्जिन से पहले का अंतरराष्ट्रीय भाव।",
              })}
              sideMore={{ href: "/gold-price", label: allCountries }}
              afterQuotes={<NextSteps locale={locale} part="links" home year={metals.XAU ? new Date(metals.XAU.timestamp * 1000).getUTCFullYear() : undefined} />}
              sideFirstOnPhones
              markets={markets}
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


            {/* About / methodology / editorial links: the footer has all of them; the
                methodology link sits under the price and "About" is in the top menu
                (owner, 2026-12-11: the line here was easy to miss). */}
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

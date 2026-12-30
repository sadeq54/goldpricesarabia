import { withLocales } from "@/lib/static-params";
import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { AdSensePlacement } from "@/components/AdSensePlacement";
import { AnnualChangeTable } from "@/components/dashboard/AnnualChangeTable";
import { TradingViewChart } from "@/components/TradingViewChart";
import { NextSteps } from "@/components/NextSteps";
import { PriceDashboard } from "@/components/dashboard/PriceDashboard";
import { FollowCta } from "@/components/FollowCta";
import { CountryGoldPriceHeader } from "@/components/CountryGoldPriceHeader";
import { countryPageText } from "@/components/CountryGoldPriceHeader.i18n";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GoldChart } from "@/components/charts/GoldChart";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { KaratGuide } from "@/components/KaratGuide";
import { KaratSwitcher } from "@/components/KaratSwitcher";
import { RelatedLinks } from "@/components/RelatedLinks";
import {
  COUNTRIES,
  COUNTRY_BY_SLUG,
  countryName,
  relatedCountries,
} from "@/lib/countries";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath, SITE_URL } from "@/lib/metadata";
import { COUNTRY_HUB_KARAT, countryKaratHref, countryKarats, hasCountryKaratPage, hasCountryPage } from "@/lib/karat-pages";
import { faqPageSchema } from "@/lib/schemas";
import { getCachedAllHistory, getCachedFxRates, getCachedGoldHistory, getCachedLocalQuote, getCachedSpot } from "@/lib/cached-fetchers";
import { LocalMarketPrice } from "@/components/LocalMarketPrice";
import { localGram, quoteDate, type LocalKarat, type LocalQuote } from "@/lib/local-market";
import { buySellFaqs, quoteWhen } from "@/lib/local-market/present";
import { dashboardMarket } from "@/components/dashboard/market-prices";
import { YearAgoPrice } from "@/components/YearAgoPrice";
import { fxDate, gramUsd, latestDate, priceDescription, priceDay, priceTitle, spotDate } from "@/lib/seo";

import {
  KaratWeightsSection,
  PriceTableSection,
  RecentPricesSection,
  CalculatorSection,
} from "./sections";
import {
  countryKaratFaqs,
  homeLabel,
  karatCrumb,
  nearbyText,
  relatedPageLinks,
} from "./country-karat.i18n";

const VALID_KARATS = ["24k", "22k", "21k", "18k", "14k"] as const;
type Karat = (typeof VALID_KARATS)[number];

export async function generateStaticParams() {
  const params: { country: string; karat: string }[] = [];
  for (const c of COUNTRIES) {
    for (const k of VALID_KARATS) {
      params.push({ country: c.slug, karat: k });
    }
  }
  return withLocales(params).filter((p) => hasCountryKaratPage(p.locale, p.country, p.karat));
}

/** Per-gram price in the country's second quoted currency, for the meta description. */
function altGram(
  spot: GoldApiResponse | null,
  fx: FxRates,
  karat: string,
  currency: string | undefined,
): { currency: string; gram: number } | undefined {
  const r = currency ? fx[currency] : undefined;
  if (!spot || !currency || typeof r !== "number" || !Number.isFinite(r) || r <= 0) return undefined;
  return { currency, gram: gramUsd(spot, karat) * r };
}

const marketsFor = (m: ReturnType<typeof dashboardMarket>) => (m ? { [m.currency]: m } : undefined);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; country: string; karat: string }>;
}) {
  const { locale, country: slug, karat } = await params;
  const country = COUNTRY_BY_SLUG[slug];
  if (!country) return {};

  const upper = karat.toUpperCase();
  const name = countryName(country, locale);

  // Query-leading title with the live per-gram price + today's date (the
  // pattern every top-ranking Arabic gold page uses). Cached fetchers keep
  // this cheap (5-min revalidate); falls back to a static title on failure.
  const [spot, fx, local] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates(), getCachedLocalQuote(slug)]);
  const rawRate = country.currency === "USD" ? 1 : (fx[country.currency] as number | undefined);
  const useLocal = typeof rawRate === "number" && Number.isFinite(rawRate) && rawRate > 0;
  // Where the local market has its own price (syndicate, official bulletin),
  // the title carries that sell price: it is the number locals compare.
  const marketGram = localGram(local, karat, country.currency);
  const marketBuy = marketGram ? (local?.markets[0]?.prices[karat as LocalKarat]?.buy ?? null) : null;
  const seo = {
    locale,
    karat: upper,
    country: name,
    currency: useLocal || marketGram ? country.currency : "USD",
    gram: marketGram ?? (spot ? gramUsd(spot, karat) * (useLocal ? (rawRate as number) : 1) : null),
    date: latestDate(spotDate(spot), fxDate(fx), marketGram ? quoteDate(local) : null),
    buy: marketBuy,
    alt: altGram(spot, fx, karat, useLocal ? country.alsoQuoted : undefined),
    slug,
  };

  return withSocial({
    title: { absolute: priceTitle(seo) },
    description: priceDescription(seo),
    alternates: buildAlternates(locale, `/${slug}/gold-price/${karat}`),
    openGraph: buildOpenGraph(locale, `/${slug}/gold-price/${karat}`),
  }, { defaultImage: false });
}

/**
 * Live-price + breadcrumb + WebPage JSON-LD for the country×karat page.
 * Awaits the spot + FX promises inside its own Suspense boundary so the schema
 * carries real prices without blocking the page's streamed HTML. `pageOnly`
 * skips Organization/WebSite/Service/FAQ — the layout already emits those.
 *
 * Offer prices are the ones the page leads with: the local market's selling
 * price where there is one, else the USD value × FX rate that HeroSpot and
 * KaratGrid render. An undocumented or invalid rate falls back to
 * USD so the schema never publishes a wrong or zeroed price.
 */
async function CountrySchema({
  spotPromise,
  fxPromise,
  currency,
  crumbs,
  pageUrl,
  pageName,
  local,
}: {
  spotPromise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  currency: string;
  crumbs: { name: string; url: string }[];
  pageUrl: string;
  pageName: string;
  local: LocalQuote | null;
}) {
  const [spot, fx] = await Promise.all([spotPromise, fxPromise]);
  const shops = local?.markets[0];
  const market =
    local && shops?.currency === currency
      ? {
          prices: Object.fromEntries(Object.entries(shops.prices).flatMap(([k, p]) => (p ? [[k, p.sell]] : []))),
          estimate: local.kind === "estimate" || local.kind === "parallel-fx",
          date: quoteDate(local),
        }
      : undefined;
  const rate = fx[currency];
  const useLocal =
    currency !== "USD" && typeof rate === "number" && Number.isFinite(rate) && rate > 0;
  return (
    <JsonLd
      spot={spot}
      siteUrl={SITE_URL}
      pageOnly
      pageType="ItemPage"
      pageUrl={pageUrl}
      pageName={pageName}
      breadcrumb={crumbs}
      priceCurrency={useLocal ? currency : "USD"}
      fxRate={useLocal ? (rate as number) : 1}
      market={market}
    />
  );
}

export default async function CountryKaratPage({
  params,
}: {
  params: Promise<{ locale: string; country: string; karat: string }>;
}) {
  const { locale, country: slug, karat } = await params;
  const country = COUNTRY_BY_SLUG[slug];
  if (!country || !VALID_KARATS.includes(karat as Karat)) notFound();
  // proxy.ts already 308s merged karats; this covers any render that bypasses it.
  if (!hasCountryKaratPage(locale, slug, karat)) {
    permanentRedirect(canonicalPath(locale, countryKaratHref(locale, slug, karat)));
  }
  setRequestLocale(locale);

  const name = countryName(country, locale);
  const ctx = { karat, country: name, currency: country.currency, slug };
  const home = homeLabel(locale);
  const leaf = karatCrumb(locale, karat);
  const related = relatedPageLinks(locale, ctx);
  const nearby = nearbyText(locale, karat);

  // Cached: an uncached call waited on the upstream timeout on every request.
  const spotPromise = getCachedSpot("XAU");
  const rawFxPromise = getCachedFxRates();
  const historyPromise = getCachedAllHistory("1y");
  const [spot, rawFx, local] = await Promise.all([spotPromise, rawFxPromise, getCachedLocalQuote(slug)]);
  // Libya and Algeria price gold at the parallel dollar: every table on the
  // page uses that rate, so the lower tables agree with the market block.
  const parallel = local?.kind === "parallel-fx" ? local.markets[0] : undefined;
  const fx: FxRates =
    parallel?.usdRate && parallel.currency === country.currency ? { ...rawFx, [country.currency]: parallel.usdRate } : rawFx;
  const fxPromise = Promise.resolve(fx);
  // A karat other than the country's 21K page: it gets its own table and question.
  const ownKarat = karat !== COUNTRY_HUB_KARAT;
  const fxRate = country.currency === "USD" ? 1 : fx[country.currency];
  const localRate = typeof fxRate === "number" && Number.isFinite(fxRate) && fxRate > 0 ? fxRate : null;
  // Today's gram price of this karat for the FAQ, with the decimals the tables use.
  const shopGram = localGram(local, karat, country.currency);
  const faqPrice =
    spot && localRate
      ? {
          gram: gramUsd(spot, karat) * localRate,
          frac: spot.price_gram_24k * localRate > 500 ? 0 : 2,
          day: priceDay(locale, spot),
          shop:
            local && shopGram
              ? {
                  gram: shopGram,
                  estimate: local.kind === "estimate" || local.kind === "parallel-fx",
                  day: quoteWhen(locale, local)?.date ?? "",
                }
              : undefined,
          shopElsewhere: Boolean(local) && !shopGram,
        }
      : null;

  const pageUrl = canonicalPath(locale, `/${slug}/gold-price/${karat}`);

  // Breadcrumb + WebPage name for the structured-data block. Mirrors the
  // visible <Breadcrumb> but uses canonical (locale-prefixed) URLs.
  const schemaCrumbs = [
    { name: home, url: canonicalPath(locale, "/") },
    { name, url: canonicalPath(locale, `/${slug}/gold-price/21k`) },
    { name: leaf, url: pageUrl },
  ];
  const schemaPageName = countryPageText(locale, ctx).h1;
  // Buying/selling questions first: what people ask once they see two prices.
  const ckFaqs = [...buySellFaqs(locale, local, karat, name), ...countryKaratFaqs(locale, ctx, faqPrice)];
  const ckFaqSchema = faqPageSchema(pageUrl, ckFaqs, locale);

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ckFaqSchema).replace(/</g, "\\u003c") }}
      />
      <CountrySchema
        spotPromise={spotPromise}
        fxPromise={fxPromise}
        currency={country.currency}
        crumbs={schemaCrumbs}
        pageUrl={pageUrl}
        pageName={schemaPageName}
        local={local}
      />
      <Header country={country.slug} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* next-intl <Link> adds the locale prefix itself — hrefs stay locale-agnostic. */}
        <Breadcrumb
          locale={locale}
          items={[
            { name: home, href: "/" },
            { name: name, href: `/${slug}/gold-price/21k` },
            { name: leaf, href: `/${slug}/gold-price/${karat}` },
          ]}
        />
        <div className="space-y-8">
            <CountryGoldPriceHeader locale={locale} slug={slug} karat={karat} part="intro" />

            <LocalMarketPrice locale={locale} quote={local} karat={karat} countryName={name} />

            {/* Answer first, goldprice.org style: the dashboard opens on this karat,
                per gram, in the local currency, with the karat table right under
                the price (before the charts), so phones see the number and the
                table on the first screens. One quote feeds the dashboard and
                every table below. */}
            <PriceDashboard
              locale={locale}
              gold={spot}
              countryMode
              pageCountry={slug}
              currency={country.currency}
              unit="g"
              karat={karat}
              afterQuotes={
                <>
                  <PriceTableSection
                    promise={spotPromise}
                    fxPromise={fxPromise}
                    currency={country.currency}
                    altCurrency={country.alsoQuoted}
                    worldHeading={Boolean(local) && local?.kind !== "parallel-fx"}
                    locale={locale}
                    countryName={name}
                    slug={slug}
                    karat={karat}
                  />
                  {ownKarat ? (
                    <KaratWeightsSection
                      promise={spotPromise}
                      fxPromise={fxPromise}
                      currency={country.currency}
                      locale={locale}
                      karat={karat}
                      countryName={name}
                    />
                  ) : null}
                  <NextSteps locale={locale} part="links" year={spot ? new Date(spot.timestamp * 1000).getUTCFullYear() : undefined} />
                </>
              }
              sideTitle={nearby.heading}
              sideLinks={relatedCountries(slug, 16)
                .filter((nb) => hasCountryPage(locale, nb.slug))
                .slice(0, 12)
                .map((nb) => ({ href: countryKaratHref(locale, nb.slug, karat), label: countryName(nb, locale) }))}
              sideMore={{ href: "/gold-price", label: nearby.allLabel }}
              markets={marketsFor(dashboardMarket(locale, local, country.currency))}
            />

            <RecentPricesSection
              hPromise={historyPromise}
              fxPromise={fxPromise}
              currency={country.currency}
              locale={locale}
              karat={karat}
              countryName={name}
            />

            {(async () => (
              <YearAgoPrice
                locale={locale}
                slug={slug}
                countryName={name}
                currency={country.currency}
                karat={karat}
                spot={spot}
                fx={fx}
                history={await getCachedGoldHistory()}
              />
            ))()}

            {/* What is written for this country and this karat comes before the
                charts and tables every country page shares (it sat at screen 7 of 10). */}
            <CountryGoldPriceHeader locale={locale} slug={slug} karat={karat} part="note" />
            {/* Summary only: the full karat guide lives once, on /gold-price/[karat]. */}
            <KaratGuide locale={locale} slug={slug} karat={karat} countryName={name} variant="summary" />

            <AdSensePlacement name="inContent" />
            <GoldChart
              currency={country.currency}
              locale={locale}
              pagePath={`/${slug}/gold-price/${karat}`}
              range="1y"
              karat={karat}
              rate={parallel?.usdRate}
            />
            <TradingViewChart currency={country.currency} />

            <CountryGoldPriceHeader locale={locale} slug={slug} karat={karat} part="faq" faqItems={ckFaqs} />

            <AnnualChangeTable locale={locale} spot={spot?.price} />

            <KaratSwitcher
              current={karat}
              basePath={`/${slug}/gold-price`}
              locale={locale}
              historicalHref="/historical-gold-prices"
              karats={countryKarats(locale, slug, VALID_KARATS)}
            />

            <CalculatorSection
              sPromise={spotPromise}
              fxPromise={fxPromise}
              defaultCurrency={country.currency}
              defaultKarat={
                `price_gram_${karat as "24k" | "22k" | "21k" | "18k" | "14k"}` as "price_gram_24k"
              }
            />

            {/* The same three articles on every page: below everything about this country. */}
            <NextSteps locale={locale} part="articles" />

            <RelatedLinks heading={related.heading} items={related.items} />

            <FollowCta locale={locale} countrySlug={slug} />
        </div>
      </main>
    </>
  );
}

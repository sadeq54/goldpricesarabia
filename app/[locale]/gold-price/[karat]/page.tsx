import { calculatorQuote } from "@/lib/calculator-quote";
import { withLocales } from "@/lib/static-params";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AdSensePlacement } from "@/components/AdSensePlacement";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Calculator } from "@/components/Calculator";
import { GoldChart } from "@/components/charts/GoldChart";
import { CurrencyTable } from "@/components/CurrencyTable";
import { Header } from "@/components/Header";
import { KaratGuide } from "@/components/KaratGuide";
import { KaratSwitcher } from "@/components/KaratSwitcher";
import { RelatedLinks } from "@/components/RelatedLinks";
import { TradingViewChart } from "@/components/TradingViewChart";
import { NextSteps } from "@/components/NextSteps";
import { PriceDashboard } from "@/components/dashboard/PriceDashboard";
import { PriceTable } from "@/components/PriceTable";
import { RecentPricesTable } from "@/components/RecentPricesTable";
import { FollowCta } from "@/components/FollowCta";
import { JsonLd } from "@/components/JsonLd";
import { PageFaq } from "@/components/PageFaq";
import { SeoStaticHeader } from "@/components/SeoStaticHeader";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import type { MetalHistory } from "@/lib/history";
import { COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import { pick } from "@/lib/i18n-text";
import { countryKaratHref, hasCountryPage } from "@/lib/karat-pages";
import { karatLabel } from "@/lib/karat-label";
import { withSocial, buildAlternates, canonicalPath, SITE_URL, buildOpenGraph } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";
import { getCachedAllHistory, getCachedFxRates, getCachedSpot } from "@/lib/cached-fetchers";
import { fxDate, gramUsd, latestDate, priceDescription, priceTitle, spotDate } from "@/lib/seo";
import { HOME_LABEL, karatCrumbName, karatFaqs, RELATED_HEADING, relatedLinks } from "./karat.i18n";

const KARAT_PURITY: Record<string, string> = {
  "24K": "99.9%",
  "22K": "91.7%",
  "21K": "87.5%",
  "18K": "75%",
  "14K": "58.3%",
};

const VALID_KARATS = ["24k", "22k", "21k", "18k", "14k"] as const;
type Karat = (typeof VALID_KARATS)[number];

export async function generateStaticParams() {
  return withLocales(VALID_KARATS.map((karat) => ({ karat })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; karat: string }>;
}) {
  const { locale, karat } = await params;
  const upper = karat.toUpperCase();
  // Live USD per-gram price + today's date in the title (see lib/seo.ts).
  const [spot, fx] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates()]);
  const seo = {
    locale,
    karat: upper,
    currency: "USD",
    gram: spot ? gramUsd(spot, karat) : null,
    date: latestDate(spotDate(spot), fxDate(fx)),
  };
  return withSocial({
    title: { absolute: priceTitle(seo) },
    description: priceDescription(seo),
    alternates: buildAlternates(locale, `/gold-price/${karat}`),
    openGraph: buildOpenGraph(locale, `/gold-price/${karat}`),
  }, { defaultImage: false });
}

async function PriceTableSection({
  promise,
  fxPromise,
  locale,
  karat,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  locale: string;
  karat: string;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  return <PriceTable spot={s} fx={fx} currency="USD" locale={locale} highlightKarat={karat} />;
}

async function RecentPricesSection({
  hPromise,
  fxPromise,
  locale,
  karat,
}: {
  hPromise: Promise<MetalHistory>;
  fxPromise: Promise<FxRates>;
  locale: string;
  karat: string;
}) {
  const [h, fx] = await Promise.all([hPromise, fxPromise]);
  return <RecentPricesTable history={h.XAU} fx={fx} currency="USD" locale={locale} karat={karat} />;
}

async function CurrencyTableSection({
  promise,
  fxPromise,
  locale,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  locale: string;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  return <CurrencyTable spot={s} fx={fx} locale={locale} />;
}


async function CalculatorSection({
  sPromise,
  fxPromise,
}: {
  sPromise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
}) {
  const [s, fx] = await Promise.all([sPromise, fxPromise]);
  const calcSpot = calculatorQuote(s);
  return <Calculator spot={calcSpot} fx={fx} />;
}

export default async function KaratPage({
  params,
}: {
  params: Promise<{ locale: string; karat: string }>;
}) {
  const { locale, karat } = await params;
  if (!VALID_KARATS.includes(karat as Karat)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("KaratPage");
  const upper = karat.toUpperCase();
  // `KaratPage.h1` in messages/ar.json already contains "عيار", so Arabic
  // interpolates the bare numeral ("21"); every other locale gets the full
  // label from karatLabel ("21K", "21 carats", "21 ayar", "21 قیراط", "21 कैरेट").
  const kLabel = locale === "ar" ? upper.replace("K", "") : karatLabel(locale, karat);

  // Cached: an uncached call waited on the upstream timeout on every request.
  const spotPromise = getCachedSpot("XAU");
  const spot = await spotPromise;
  const fxPromise = getCachedFxRates();
  const historyPromise = getCachedAllHistory("1y");


  const pageUrl = canonicalPath(locale, `/gold-price/${karat}`);
  const purity = KARAT_PURITY[upper] ?? "";

  const faqs = karatFaqs({ locale, karat, upper, purity });
  // `faqPageSchema` still types `language` as "ar" | "en"; the value is only
  // forwarded to `inLanguage`, so the page locale is the right thing to pass.
  const karatFaqSchema = faqPageSchema(pageUrl, faqs, locale as "ar" | "en");

  const homeCrumb = { name: pick(locale, HOME_LABEL), href: canonicalPath(locale, "/") };
  const karatCrumb = { name: karatCrumbName(locale, karat, upper), href: pageUrl };

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(karatFaqSchema).replace(/</g, "\\u003c") }}
      />
      <JsonLd
        siteUrl={SITE_URL}
        pageType="ItemPage"
        pageUrl={pageUrl}
        pageName={t("h1", { karat: kLabel })}
        pageOnly
        breadcrumb={[
          { name: homeCrumb.name, url: homeCrumb.href },
          { name: karatCrumb.name, url: karatCrumb.href },
        ]}
      />
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumb
          locale={locale}
          items={[homeCrumb, karatCrumb]}
        />
        <div>
          <section className="min-w-0 space-y-8">
            <SeoStaticHeader
              locale={locale}
              namespace="KaratPage"
              titleKey="h1"
              titleVars={{ karat: kLabel }}
            />

            {/* This karat, per gram, first (was the 24K ounce price). */}
            {/* Primary data rendered inline, not in a Suspense boundary: the layout
                already defers the body, and an inner boundary streamed this after the
                footer, outside <main>. The data is "use cache". */}
            <PriceDashboard
              locale={locale}
              gold={spot}
              currency="USD"
              unit="g"
              karat={karat}
              geoMode="currency"
              afterQuotes={
                <>
                  <PriceTableSection
                    promise={spotPromise}
                    fxPromise={fxPromise}
                    locale={locale}
                    karat={karat}
                  />
                  <NextSteps locale={locale} part="links" year={spot ? new Date(spot.timestamp * 1000).getUTCFullYear() : undefined} />
                </>
              }
              sideTitle={pick(locale, { en: "By country", ar: "حسب الدولة", tr: "Ülkeye göre", hi: "देश के अनुसार" })}
              sideLinks={["saudi-arabia", "uae", "egypt", "jordan", "kuwait", "qatar", "bahrain", "oman", "iraq", "morocco", "india", "pakistan"]
                .filter((sl) => COUNTRY_BY_SLUG[sl] && hasCountryPage(locale, sl))
                .map((sl) => ({ href: countryKaratHref(locale, sl, karat), label: countryName(COUNTRY_BY_SLUG[sl], locale) }))}
              sideMore={{ href: "/gold-price", label: pick(locale, { en: "All countries", ar: "كل الدول", tr: "Tüm ülkeler", hi: "सभी देश" }) }}
            />
            <NextSteps locale={locale} part="articles" />
            {/* The intro sentence sits under the price now (it was above it). */}
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)]">{t("intro", { karat: kLabel })}</p>
            {/* Below the price and the karat table (it used to sit above the H1,
                pushing the price to the bottom of the first phone screen). */}
            <KaratSwitcher
              current={karat}
              basePath="/gold-price"
              locale={locale}
              historicalHref="/historical-gold-prices"
            />
            <RecentPricesSection
              hPromise={historyPromise}
              fxPromise={fxPromise}
              locale={locale}
              karat={karat}
            />
            <AdSensePlacement name="inContent" />
            {/* The one place the full karat guide is printed (country pages link here). */}
            <KaratGuide locale={locale} karat={karat} />
            <GoldChart currency="USD" locale={locale} pagePath={`/gold-price/${karat}`} range="1y" karat={karat} />
            <TradingViewChart />
            <CurrencyTableSection promise={spotPromise} fxPromise={fxPromise} locale={locale} />
            {/* Karat cards and the interactive chart were removed 2026-10-15:
                they repeated the karat table and the chart image above. */}
            <CalculatorSection sPromise={spotPromise} fxPromise={fxPromise} />
            <FollowCta locale={locale} />
            <PageFaq
              id={`karat-faq-${karat}`}
              heading={pick(locale, { en: "Frequently asked questions", ar: "أسئلة شائعة", tr: "Sık sorulan sorular", hi: "अक्सर पूछे जाने वाले प्रश्न" })}
              items={faqs}
            />


            <RelatedLinks heading={pick(locale, RELATED_HEADING)} items={relatedLinks(locale)} />
          </section>
        </div>
      </main>
    </>
  );
}

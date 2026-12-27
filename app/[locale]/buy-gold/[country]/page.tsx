import { withLocales } from "@/lib/static-params";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { bullionNum, BullionTable, pureGram } from "@/components/BullionTable";
import { Calculator } from "@/components/Calculator";
import { Flag } from "@/components/Flag";
import { HeroSpot } from "@/components/HeroSpot";
import { PageFaq } from "@/components/PageFaq";
import { PageShell } from "@/components/PageShell";
import { TradingViewChart } from "@/components/TradingViewChart";
import { Link } from "@/i18n/navigation";
import { calculatorQuote } from "@/lib/calculator-quote";
import { getCachedFxRates, getCachedLocalQuote, getCachedSpot } from "@/lib/cached-fetchers";
import { COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import { buyGoldTarget, hasBuyGoldPage } from "@/lib/buy-gold-pages";
import { BUY_GOLD_EDITORIAL } from "@/lib/content/buy-gold-editorial";
import { pick } from "@/lib/i18n-text";
import { localGram } from "@/lib/local-market";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";
import { currencyName, gramUsd, priceDay } from "@/lib/seo";

import { bullionRows, bullionText, buyGoldMeta, MAIN_KARAT } from "./buy-gold.i18n";
import { buyGoldFaqs } from "./faq.i18n";

const SUPPORTED = [
  "usa", "uk", "canada", "australia",
  "saudi-arabia", "uae", "egypt", "morocco",
] as const;

export function generateStaticParams() {
  return withLocales(SUPPORTED.map((country) => ({ country }))).filter((p) => hasBuyGoldPage(p.locale, p.country));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; country: string }>;
}) {
  const { locale, country: slug } = await params;
  const c = COUNTRY_BY_SLUG[slug];
  if (!c) return {};
  const name = countryName(c, locale);
  const [spot, fx, local] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates(), getCachedLocalQuote(slug)]);
  const karat = MAIN_KARAT[slug] ?? "21k";
  const pure = pureGram(spot, fx, c.currency);
  // Where the local market publishes a price, that is the one buyers pay.
  const gram = localGram(local, karat, c.currency) ?? (spot && pure ? (gramUsd(spot, karat) / gramUsd(spot, "24k")) * pure : null);
  const t = await getTranslations({ locale, namespace: "SubPage" });
  const meta =
    gram && pure
      ? buyGoldMeta(locale, {
          country: name,
          karat,
          currency: locale === "ar" ? currencyName(c.currency, locale) : c.currency,
          gram: bullionNum(gram),
          bar10: bullionNum(pure * 10),
        })
      : { title: t("buyH1", { country: name }), description: t("buyIntro", { country: name }) };
  return withSocial({
    title: { absolute: meta.title },
    description: meta.description,
    alternates: buildAlternates(locale, `/buy-gold/${slug}`),
    openGraph: buildOpenGraph(locale, `/buy-gold/${slug}`),
  });
}

export default async function BuyGoldCountryPage({
  params,
}: {
  params: Promise<{ locale: string; country: string }>;
}) {
  const { locale, country: slug } = await params;
  const c = COUNTRY_BY_SLUG[slug];
  if (!c) notFound();
  // proxy.ts already 308s merged pages; this covers any render that bypasses it.
  if (!hasBuyGoldPage(locale, slug)) permanentRedirect(canonicalPath(locale, buyGoldTarget(locale, slug)));
  setRequestLocale(locale);
  const t = await getTranslations("SubPage");
  const name = countryName(c, locale);

  const spotPromise = getCachedSpot("XAU");
  const fxPromise = getCachedFxRates();

  const pageUrl = canonicalPath(locale, `/buy-gold/${slug}`);
  const barsPage = hasBuyGoldPage(locale, slug, "bars");
  // Editorial is bilingual (ar/en) only. It used to reach fr/tr/ur/hi through
  // pick()'s English fallback, which made those pages ~30% English (measured
  // 2026-10-10). Omit it there rather than ship mixed-language body copy; the
  // VAT FAQ answer comes from the same source and is omitted with it.
  const editorial = locale === "ar" || locale === "en" ? BUY_GOLD_EDITORIAL[slug] : undefined;
  const buyFaqs = buyGoldFaqs(locale, {
    name,
    currency: c.currency,
    vatAnswer: editorial ? { en: editorial.en.vatAnswer, ar: editorial.ar.vatAnswer } : null,
  });
  const buyFaqSchema = faqPageSchema(pageUrl, buyFaqs, locale);

  return (
    <PageShell
      locale={locale}
      namespace="SubPage"
      titleKey="buyH1"
      introKey="buyIntro"
      titleVars={{ country: name }}
      introVars={{ country: name }}
      showChart={false}
      badge={<><Flag cc={c.cc} name={name} locale={locale} size={12} className="me-1" /> {name}</>}
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buyFaqSchema).replace(/</g, "\\u003c") }}
      />
      {(async () => {
        const [s, fx] = await Promise.all([spotPromise, fxPromise]);
        return <HeroSpot spot={s} fx={fx} displayCurrency={c.currency} />;
      })()}

      {barsPage ? (
        <Link
          href={`/buy-gold/${slug}/bars`}
          className="block max-w-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 text-sm font-semibold text-[var(--color-gold)] hover:underline"
        >
          {t("buyBarsH1", { country: name })}
        </Link>
      ) : null}

      {(async () => {
        const [s, fx] = await Promise.all([spotPromise, fxPromise]);
        if (!s) return null;
        const text = bullionText(locale, name, priceDay(locale, s));
        const rows = bullionRows(locale);
        return (
          <BullionTable
            id="bullion-heading"
            locale={locale}
            spot={s}
            fx={fx}
            currency={c.currency}
            heading={text.heading}
            note={text.note}
            groups={[
              { name: text.bars, rows: rows.bars },
              { name: text.coins, rows: rows.coins },
            ]}
          />
        );
      })()}

      <TradingViewChart currency={c.currency} />

      {editorial ? (
        <section
          aria-labelledby="buy-guide-heading"
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6"
        >
          <h2
            id="buy-guide-heading"
            className="text-xl font-semibold text-[var(--color-text)]"
          >
            {pick(locale, { en: editorial.en.heading, ar: editorial.ar.heading })}
          </h2>
          <div
            className="prose-article mt-3 space-y-3 text-sm leading-relaxed text-[var(--color-text-muted)]"
            dangerouslySetInnerHTML={{
              __html: pick(locale, { en: editorial.en.body, ar: editorial.ar.body }),
            }}
          />
          {editorial.sources?.length ? (
            <div className="mt-5 border-t border-[var(--color-border)] pt-4">
              <h3 className="text-sm font-semibold text-[var(--color-text)]">
                {pick(locale, { en: "Sources", ar: "المصادر" })}
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {editorial.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-6 items-center text-[var(--color-gold)] hover:underline"
                    >
                      {s.title} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {(async () => {
        const [s, fx] = await Promise.all([spotPromise, fxPromise]);
        const calcSpot = calculatorQuote(s);
        return <Calculator spot={calcSpot} fx={fx} defaultCurrency={c.currency} />;
      })()}

      {/* Visible, because the same questions are in the FAQPage markup above. */}
      <PageFaq
        id="buy-faq"
        heading={pick(locale, { en: "Questions about buying gold", ar: "أسئلة عن شراء الذهب" })}
        items={buyFaqs}
      />
    </PageShell>
  );
}

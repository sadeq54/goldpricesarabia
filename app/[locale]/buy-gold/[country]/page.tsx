import { withLocales } from "@/lib/static-params";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Calculator } from "@/components/Calculator";
import { Flag } from "@/components/Flag";
import { HeroSpot } from "@/components/HeroSpot";
import { PageShell } from "@/components/PageShell";
import { Link } from "@/i18n/navigation";
import { getCachedFxRates, getCachedSpot } from "@/lib/cached-fetchers";
import { COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import { buyGoldTarget, hasBuyGoldPage } from "@/lib/buy-gold-pages";
import { BUY_GOLD_EDITORIAL } from "@/lib/content/buy-gold-editorial";
import { pick } from "@/lib/i18n-text";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";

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
  const t = await getTranslations({ locale, namespace: "SubPage" });
  return withSocial({
    title: t("buyH1", { country: countryName(c, locale) }),
    description: t("buyIntro", { country: countryName(c, locale) }),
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
  const subPages = (
    [
      { type: "coins", key: "buyCoinsH1" },
      { type: "small-coins", key: "buySmallH1" },
      { type: "bars", key: "buyBarsH1" },
    ] as const
  ).filter((p) => hasBuyGoldPage(locale, slug, p.type));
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
      badge={<><Flag cc={c.cc} size={12} className="me-1" /> {name}</>}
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

      {subPages.length ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {subPages.map((p) => (
            <SubLink key={p.type} href={`/buy-gold/${slug}/${p.type}`} label={t(p.key, { country: name })} />
          ))}
        </ul>
      ) : null}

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
        const calcSpot = s
          ? {
              price_gram_24k: s.price_gram_24k,
              price_gram_21k: s.price_gram_21k,
              price_gram_18k: s.price_gram_18k,
              price_gram_14k: s.price_gram_14k,
            }
          : { price_gram_24k: 0, price_gram_21k: 0, price_gram_18k: 0, price_gram_14k: 0 };
        return <Calculator spot={calcSpot} fx={fx} defaultCurrency={c.currency} />;
      })()}
    </PageShell>
  );
}

function SubLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 text-sm font-semibold text-[var(--color-gold)] transition hover:border-[var(--color-gold)]/40"
      >
        {label}
      </Link>
    </li>
  );
}

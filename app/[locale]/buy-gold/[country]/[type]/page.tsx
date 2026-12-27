import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { bullionNum, BullionTable, pureGram } from "@/components/BullionTable";
import { Flag } from "@/components/Flag";
import { PageFaq } from "@/components/PageFaq";
import { PageShell } from "@/components/PageShell";
import { TradingViewChart } from "@/components/TradingViewChart";
import { Link } from "@/i18n/navigation";
import { buyGoldTarget, hasBuyGoldPage } from "@/lib/buy-gold-pages";
import { getCachedFxRates, getCachedSpot } from "@/lib/cached-fetchers";
import { BUY_GOLD_EDITORIAL } from "@/lib/content/buy-gold-editorial";
import { COUNTRY_BY_SLUG, countryName, type Country } from "@/lib/countries";
import { buildAlternates, buildOpenGraph, canonicalPath, withSocial } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";
import { currencyName, gramUsd, priceDay } from "@/lib/seo";
import { withLocales } from "@/lib/static-params";

import { BAR_ROWS, barsText } from "./bars.i18n";

type Params = Promise<{ locale: string; country: string; type: string }>;

/** Only bars pages are left (lib/buy-gold-pages.ts); the other types 308 to the country's guide. */
export function generateStaticParams() {
  return withLocales(Object.keys(BUY_GOLD_EDITORIAL).map((country) => ({ country, type: "bars" }))).filter((p) =>
    hasBuyGoldPage(p.locale, p.country, p.type),
  );
}

/** Today's values and every sentence that carries one. */
async function barsPage(c: Country, locale: string) {
  const [spot, fx] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates()]);
  const gram = pureGram(spot, fx, c.currency);
  if (!spot || !gram) return null;
  const cur = currencyName(c.currency, locale);
  const v = (n: number) => `${bullionNum(n)} ${cur}`;
  const text = barsText({
    country: countryName(c, locale),
    v1: v(gram),
    v10: v(gram * 10),
    v10Asked: v(gram * 10.5),
    v100: v(gram * 100),
    v1000: v(gram * 1000),
    k18: v((gramUsd(spot, "18k") / gramUsd(spot, "24k")) * gram),
    day: priceDay(locale, spot),
    vatAnswer: BUY_GOLD_EDITORIAL[c.slug]?.ar.vatAnswer ?? "",
  });
  return { spot, fx, text, heads: { g10: v(gram * 10), g100: v(gram * 100), kg: v(gram * 1000) } };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, country: slug, type } = await params;
  const c = COUNTRY_BY_SLUG[slug];
  if (!c || !hasBuyGoldPage(locale, slug, type)) return {};
  const page = await barsPage(c, locale);
  if (!page) return {};
  return withSocial({
    title: { absolute: page.text.title },
    description: page.text.description,
    alternates: buildAlternates(locale, `/buy-gold/${slug}/${type}`),
    openGraph: buildOpenGraph(locale, `/buy-gold/${slug}/${type}`),
  });
}

export default async function BuyGoldBarsPage({ params }: { params: Params }) {
  const { locale, country: slug, type } = await params;
  const c = COUNTRY_BY_SLUG[slug];
  if (!c) notFound();
  // proxy.ts already 308s merged pages; this covers any render that bypasses it.
  if (!hasBuyGoldPage(locale, slug, type)) permanentRedirect(canonicalPath(locale, buyGoldTarget(locale, slug, type)));
  setRequestLocale(locale);
  const page = await barsPage(c, locale);
  if (!page) permanentRedirect(canonicalPath(locale, `/buy-gold/${slug}`));
  const { spot, fx, text, heads } = page;
  const name = countryName(c, locale);
  const h2 = "text-xl font-semibold text-[var(--color-text)]";
  const p = "text-[15px] leading-[1.85] text-[var(--color-text-muted)]";
  const link = "inline-flex min-h-6 items-center text-[var(--color-gold)] hover:underline";

  return (
    <PageShell
      locale={locale}
      namespace="SubPage"
      titleKey="buyBarsH1"
      introKey="buyBarsIntro"
      titleVars={{ country: name }}
      introVars={heads}
      showChart={false}
      badge={<><Flag cc={c.cc} name={name} locale={locale} size={12} className="me-1" /> {name}</>}
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            faqPageSchema(canonicalPath(locale, `/buy-gold/${slug}/${type}`), text.faqs, locale),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <BullionTable
        id="bars-heading"
        locale={locale}
        spot={spot}
        fx={fx}
        currency={c.currency}
        heading={text.tableHeading}
        note={text.tableNote}
        groups={[{ rows: BAR_ROWS }]}
      />

      <section aria-labelledby="fair-heading" className="max-w-3xl space-y-3">
        <h2 id="fair-heading" className={h2}>{text.fair.heading}</h2>
        {text.fair.paragraphs.map((x) => (
          <p key={x.slice(0, 24)} className={p}>{x}</p>
        ))}
      </section>

      <section aria-labelledby="checks-heading" className="max-w-3xl space-y-3">
        <h2 id="checks-heading" className={h2}>{text.checks.heading}</h2>
        <ul className={`${p} list-disc space-y-1 ps-5`}>
          {text.checks.items.map((x) => (
            <li key={x.slice(0, 24)}>{x}</li>
          ))}
        </ul>
        <a href={text.checks.link.href} target="_blank" rel="noopener noreferrer" className={`${link} text-sm`}>
          {text.checks.link.label} ↗
        </a>
      </section>

      <section aria-labelledby="jewellery-heading" className="max-w-3xl space-y-3">
        <h2 id="jewellery-heading" className={h2}>{text.jewellery.heading}</h2>
        <p className={p}>{text.jewellery.paragraph}</p>
        <Link href={text.jewellery.link.href} className={`${link} text-sm`}>{text.jewellery.link.label}</Link>
      </section>

      <PageFaq id="bars-faq" heading={text.faqHeading} items={text.faqs} />

      <TradingViewChart currency={c.currency} />

      <nav aria-label={text.relatedHeading} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link href={`/buy-gold/${slug}`} className={link}>{text.guideLabel}</Link>
        <Link href={`/${slug}/gold-price/21k`} className={link}>{text.priceLabel}</Link>
        <Link href="/gold-calculator" className={link}>{text.calculatorLabel}</Link>
      </nav>
    </PageShell>
  );
}

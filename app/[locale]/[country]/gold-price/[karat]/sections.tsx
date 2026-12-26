import { BidAskGauge } from "@/components/BidAskGauge";
import { Calculator } from "@/components/Calculator";
import { KaratPriceHero } from "@/components/KaratPriceHero";
import { LiveNum, LiveScope } from "@/components/live/LiveNum";
import { PriceTable } from "@/components/PriceTable";
import { RecentPricesTable } from "@/components/RecentPricesTable";
import { calculatorQuote } from "@/lib/calculator-quote";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import type { MetalHistory } from "@/lib/history";
import { KARAT_DEFS, gramUsd } from "@/lib/seo";

import { fineGrams, karatWeightsText } from "./country-karat.i18n";

/**
 * Streaming sections for the country × karat page. Each awaits its own
 * promises inside the page's Suspense boundaries so the static shell streams
 * first and every block fills in independently.
 *
 * The karat cards, the 15-currency table and the interactive 4-metal chart
 * were removed from this page on 2026-10-15: each repeated prices already in
 * the karat table (the same numbers appeared four times on one page) and the
 * page ran to 13 phone screens.
 */

/** Units of `currency` per USD, or null when the rate is missing or invalid. */
function rateFor(fx: FxRates, currency: string): number | null {
  if (currency === "USD") return 1;
  const r = fx[currency];
  return typeof r === "number" && Number.isFinite(r) && r > 0 ? r : null;
}

export async function KaratHeroSection({
  promise,
  fxPromise,
  currency,
  altCurrency,
  karat,
  locale,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  currency: string;
  /** Country.alsoQuoted, e.g. JOD on the Palestine pages. */
  altCurrency?: string;
  karat: string;
  locale: string;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  const altRate = altCurrency ? rateFor(fx, altCurrency) : null;
  return (
    <KaratPriceHero
      spot={s}
      rate={rateFor(fx, currency)}
      currency={currency}
      karat={karat}
      locale={locale}
      alt={altCurrency && altRate ? { currency: altCurrency, rate: altRate } : null}
    />
  );
}

export async function PriceTableSection({
  promise,
  fxPromise,
  currency,
  locale,
  countryName: cName,
  slug,
  karat,
  altCurrency,
  worldHeading,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  currency: string;
  locale: string;
  countryName: string;
  slug: string;
  karat: string;
  altCurrency?: string;
  worldHeading?: boolean;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  return (
    <PriceTable
      spot={s}
      fx={fx}
      currency={currency}
      altCurrency={altCurrency}
      locale={locale}
      countryName={cName}
      slug={slug}
      highlightKarat={karat}
      worldHeading={worldHeading}
    />
  );
}

/** Weights a jewellery buyer asks about, in grams. */
const WEIGHTS = [1, 2, 5, 10, 20, 50, 100];

/**
 * A kept karat page's own table: this karat by weight in the local currency,
 * with the pure gold inside each weight.
 *
 * The price table above it is the same on every karat page of a country (all
 * five karats, one row highlighted), so after the November trim an 18K page and
 * its 21K sibling read 91% alike. This is what a reader who asked for one karat
 * came for: "how much is 5 grams of 18K". Rendered only on karats that kept
 * their own page (lib/karat-pages.ts), never on a country's 21K page.
 */
export async function KaratWeightsSection({
  promise,
  fxPromise,
  currency,
  locale,
  karat,
  countryName: cName,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  currency: string;
  locale: string;
  karat: string;
  countryName: string;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  const rate = rateFor(fx, currency);
  const def = KARAT_DEFS.find((k) => k.key === karat.toLowerCase());
  if (!s || !rate || !def) return null;

  const gram = gramUsd(s, karat) * rate;
  if (!(gram > 0)) return null;
  // Same decimals as the karat table above.
  const frac = rate * s.price_gram_24k > 500 ? 0 : 2;
  const t = karatWeightsText(locale, { karat, country: cName, currency });
  const th = "px-3 py-2.5 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  const td = "num px-3 py-2.5 font-mono text-sm";

  return (
    <LiveScope price={s.price} ts={s.timestamp}>
      <section aria-labelledby="karat-weights-heading">
        <h2 id="karat-weights-heading" className="text-xl font-semibold text-[var(--color-text)]">
          {t.heading}
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)]">{t.lead}</p>
        <div className="mt-3 border border-[var(--color-border)] bg-[var(--color-bg-card)]">
          <table className="w-full border-collapse text-start">
            <caption className="sr-only">{t.heading}</caption>
            <thead className="border-b border-[var(--color-border)]">
              <tr>
                <th scope="col" className={`${th} text-start`}>{t.weight}</th>
                <th scope="col" className={`${th} text-right`}>{t.price}</th>
                <th scope="col" className={`${th} text-right`}>{t.fine}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {WEIGHTS.map((w) => (
                <tr key={w}>
                  <th scope="row" className="px-3 py-2.5 text-start text-sm font-semibold text-[var(--color-text)]">
                    {t.grams(String(w))}
                  </th>
                  <td dir="ltr" className={`${td} text-right font-bold text-[var(--color-text)]`}>
                    <LiveNum v={Number((gram * w).toPrecision(9))} d={frac} />
                  </td>
                  <td className={`${td} text-right text-[var(--color-text-muted)]`}>
                    {t.grams(fineGrams(w * def.purity))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </LiveScope>
  );
}

export async function RecentPricesSection({
  hPromise,
  fxPromise,
  currency,
  locale,
  karat,
  countryName: cName,
}: {
  hPromise: Promise<MetalHistory>;
  fxPromise: Promise<FxRates>;
  currency: string;
  locale: string;
  karat: string;
  countryName: string;
}) {
  const [h, fx] = await Promise.all([hPromise, fxPromise]);
  return (
    <RecentPricesTable
      history={h.XAU}
      fx={fx}
      currency={currency}
      locale={locale}
      karat={karat}
      countryName={cName}
    />
  );
}

export async function BidAskSection({
  promise,
  fxPromise,
  displayCurrency,
}: {
  promise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  displayCurrency: string;
}) {
  const [s, fx] = await Promise.all([promise, fxPromise]);
  return <BidAskGauge spot={s} fx={fx} displayCurrency={displayCurrency} />;
}

export async function CalculatorSection({
  sPromise,
  fxPromise,
  defaultCurrency,
  defaultKarat,
}: {
  sPromise: Promise<GoldApiResponse | null>;
  fxPromise: Promise<FxRates>;
  defaultCurrency: string;
  defaultKarat: "price_gram_24k" | "price_gram_21k" | "price_gram_18k" | "price_gram_14k";
}) {
  const [s, fx] = await Promise.all([sPromise, fxPromise]);
  const calcSpot = calculatorQuote(s);
  return (
    <Calculator
      spot={calcSpot}
      fx={fx}
      defaultCurrency={defaultCurrency}
      defaultKarat={defaultKarat}
    />
  );
}

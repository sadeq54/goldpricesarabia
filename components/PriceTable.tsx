import { LiveNum, LiveScope } from "@/components/live/LiveNum";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import {
  GOLD_POUND_G,
  GOLD_POUND_MARKETS,
  KARAT_DEFS,
  KG_G,
  OZ_G,
  TOLA_G,
  TOLA_MARKETS,
  currencyName,
  dateLabel,
  spotDate,
} from "@/lib/seo";

import { karatLabel } from "@/lib/karat-label";

import {
  gramHeader,
  priceTableCaption,
  priceTableFootnote,
  priceTableHeading,
  worldPriceTableHeading,
  tableText,
} from "./tables.i18n";

/** Nine significant digits: enough for any price, and a shorter page payload. */
const n9 = (v: number) => Number(v.toPrecision(9));

/**
 * Crawler- and AI-friendly price matrix: every karat (24/22/21/18/14) × every
 * retail unit, with spot bid/ask per gram. A real <table> (not cards) so
 * Google, Bing and LLM crawlers extract the numbers as structured facts —
 * the format the #1-ranking gold pages all share.
 */
export function PriceTable({
  spot,
  fx,
  currency,
  locale,
  countryName,
  slug,
  highlightKarat,
  altCurrency,
  worldHeading = false,
}: {
  spot: GoldApiResponse | null;
  fx?: FxRates | null;
  currency: string;
  locale: string;
  countryName?: string;
  slug?: string;
  highlightKarat?: string;
  /** Second per-gram column in this currency (Country.alsoQuoted). */
  altCurrency?: string;
  /** The page also shows the local market price: say this table is the world price. */
  worldHeading?: boolean;
}) {
  if (!spot) return null;

  const rawRate = currency === "USD" ? 1 : (fx?.[currency] as number | undefined);
  const rate = typeof rawRate === "number" && Number.isFinite(rawRate) && rawRate > 0 ? rawRate : null;
  if (!rate) return null;

  const cur = currencyName(currency, locale);
  const rawAlt = altCurrency ? (fx?.[altCurrency] as number | undefined) : undefined;
  const altRate = typeof rawAlt === "number" && Number.isFinite(rawAlt) && rawAlt > 0 ? rawAlt : null;
  const when = spotDate(spot);
  const showTola = slug ? TOLA_MARKETS.has(slug) : false;
  const showPound = slug ? GOLD_POUND_MARKETS.has(slug) : false;
  const hl = highlightKarat?.toLowerCase();

  const bidOz = spot.bid > 0 ? spot.bid : 0;
  const askOz = spot.ask > 0 ? spot.ask : 0;
  const frac = rate * spot.price_gram_24k > 500 ? 0 : 2;

  const rows = KARAT_DEFS.map((k) => {
    const gram = (spot[k.field] > 0 ? spot[k.field] : (spot.price / OZ_G) * k.purity) * rate;
    return {
      ...k,
      gram,
      bid: bidOz ? (bidOz / OZ_G) * k.purity * rate : 0,
      ask: askOz ? (askOz / OZ_G) * k.purity * rate : 0,
      oz: gram * OZ_G,
      kg: gram * KG_G,
      tola: gram * TOLA_G,
    };
  });
  const k21 = rows.find((r) => r.key === "21k");

  const tradeDay = spotDate(spot);
  const heading =
    worldHeading && countryName
      ? worldPriceTableHeading(locale, countryName, tradeDay ? dateLabel(locale, tradeDay) : undefined)
      : priceTableHeading(locale, countryName);

  const th = "px-3 py-2.5 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  const td = "num px-3 py-2.5 font-mono text-sm text-[var(--color-text)]";
  // Phones get karat · gram · ounce (+ tola where it is the trade unit). Spot
  // buy/sell per gram differ from the gram price by cents and the kilo price is
  // a trader figure; on a 412px screen they forced a sideways-scrolling table.
  // The cells stay in the HTML for crawlers.
  const wide = "hidden md:table-cell";
  // With a second-currency column the ounce moves to md+ so phones still fit.
  const ozCls = altRate ? wide : "";

  return (
    <LiveScope price={spot.price} ts={spot.timestamp}>
    <section aria-labelledby="price-table-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 id="price-table-heading" className="text-xl font-semibold text-[var(--color-text)]">
          {heading}
        </h2>
        {when ? (
          <p className="text-xs text-[var(--color-text-dim)]">
            <time dateTime={when.toISOString()}>{dateLabel(locale, when, true)}</time>
          </p>
        ) : null}
      </div>

      <div className="overflow-x-auto border border-[var(--color-border)] bg-[var(--color-bg-card)]">
        <table className="w-full border-collapse text-start md:min-w-[560px]">
          <caption className="sr-only">
            {priceTableCaption(locale, cur)}
          </caption>
          <thead className="border-b border-[var(--color-border)]">
            <tr className="text-start">
              <th scope="col" className={`${th} text-start`}>{tableText(locale, "karat")}</th>
              <th scope="col" className={`${th} text-right`}>{gramHeader(locale, currency)}</th>
              {altRate && altCurrency ? (
                <th scope="col" className={`${th} text-right`}>{gramHeader(locale, altCurrency)}</th>
              ) : null}
              <th scope="col" className={`${th} ${wide} text-right`}>{tableText(locale, "bid")}</th>
              <th scope="col" className={`${th} ${wide} text-right`}>{tableText(locale, "ask")}</th>
              <th scope="col" className={`${th} ${ozCls} text-right`}>{tableText(locale, "ounce")}</th>
              {showTola ? <th scope="col" className={`${th} text-right`}>{tableText(locale, "tola")}</th> : null}
              <th scope="col" className={`${th} ${wide} text-right`}>{tableText(locale, "kilo")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {rows.map((r) => {
              const active = r.key === hl;
              return (
                <tr
                  key={r.key}
                  className={active ? "bg-[var(--color-gold)]/8" : undefined}
                  aria-current={active ? "true" : undefined}
                >
                  <th scope="row" className="px-3 py-2.5 text-start text-sm font-semibold text-[var(--color-text)]">
                    {karatLabel(locale, r.label)}
                    <span dir="ltr" className="ms-2 text-[10px] font-medium text-[var(--color-text-dim)]">{r.pct}</span>
                  </th>
                  <td dir="ltr" className={`${td} text-right font-bold`}><LiveNum v={n9(r.gram)} d={frac} /></td>
                  {altRate ? (
                    <td dir="ltr" className={`${td} text-right font-bold`}><LiveNum v={n9((r.gram / rate) * altRate)} /></td>
                  ) : null}
                  <td dir="ltr" className={`${td} ${wide} text-right text-[var(--color-up)]`}><LiveNum v={n9(r.bid)} d={frac} /></td>
                  <td dir="ltr" className={`${td} ${wide} text-right text-[var(--color-down)]`}><LiveNum v={n9(r.ask)} d={frac} /></td>
                  <td dir="ltr" className={`${td} ${ozCls} text-right`}><LiveNum v={n9(r.oz)} d={frac} /></td>
                  {showTola ? <td dir="ltr" className={`${td} text-right`}><LiveNum v={n9(r.tola)} d={frac} /></td> : null}
                  <td dir="ltr" className={`${td} ${wide} text-right`}><LiveNum v={n9(r.kg)} d={0} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showPound && k21 ? (
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          {tableText(locale, "goldPound")}
          <strong dir="ltr" className="num font-mono text-[var(--color-text)]">
            <LiveNum v={n9(k21.gram * GOLD_POUND_G)} d={frac} /> {currency}
          </strong>
        </p>
      ) : null}

      <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-dim)]">
        {priceTableFootnote(locale, cur)}
      </p>
    </section>
    </LiveScope>
  );
}

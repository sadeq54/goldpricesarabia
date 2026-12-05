import { Flag } from "@/components/Flag";
import { LiveNum, LiveScope } from "@/components/live/LiveNum";
import { Link } from "@/i18n/navigation";
import { hasCountryPage } from "@/lib/karat-pages";
import { COUNTRIES } from "@/lib/countries";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { OZ_G, currencyName, gramUsd } from "@/lib/seo";

import { karatLabel } from "@/lib/karat-label";

import { currencyIntro, tableText } from "./tables.i18n";

/** Currencies shown, in display order; each resolves to its country page. */
const MAJOR = [
  "USD", "SAR", "AED", "EGP", "JOD", "KWD", "QAR", "BHD",
  "GBP", "EUR", "TRY", "INR", "PKR", "MAD", "LYD", "LBP",
];

const COLS = ["24k", "22k", "21k", "18k"] as const;
/** Columns a 412px phone shows; the rest appear from md up (still in the HTML). */
const PHONE_COLS: ReadonlySet<string> = new Set(["24k", "21k"]);
const phoneHidden = (k: string) => (PHONE_COLS.has(k) ? "" : "hidden md:table-cell");

const n9 = (v: number) => Number(v.toPrecision(9));

/**
 * "Gold price in every currency" table — goldprice.org's core promise, done
 * as a real <table> with per-karat gram prices and a link into each market's
 * page. Unique numbers per page (converted from the live spot) and a dense
 * internal-link block for the programmatic country pages.
 */
export function CurrencyTable({
  spot,
  fx,
  locale,
  excludeCurrency,
}: {
  spot: GoldApiResponse | null;
  fx: FxRates;
  locale: string;
  excludeCurrency?: string;
}) {
  if (!spot) return null;

  const rows = MAJOR.filter((c) => c !== excludeCurrency)
    .map((code) => {
      const rate = code === "USD" ? 1 : (fx[code] as number | undefined);
      if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) return null;
      const country = COUNTRIES.find((c) => c.currency === code);
      return { code, rate, country };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (rows.length === 0) return null;

  // The sentence's price follows the table's: split the text around it.
  const [introBefore, introAfter] = currencyIntro(locale, "|").split("|");
  const th = "px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-dim)]";

  return (
    <LiveScope price={spot.price} ts={spot.timestamp}>
    <section aria-labelledby="currency-table-heading">
      <h2 id="currency-table-heading" className="text-[18px] font-semibold text-[var(--color-text)]">
        {tableText(locale, "currencyHeading")}
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        {introBefore}
        <LiveNum v={n9(spot.price)} />
        {introAfter}
      </p>
      <div className="mt-3 border border-[var(--color-border)] bg-[var(--color-bg-card)]">
        <table className="w-full border-collapse md:min-w-[560px]">
          <caption className="sr-only">
            {tableText(locale, "currencyCaption")}
          </caption>
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg-card-hover)]">
            <tr>
              <th scope="col" className={`${th} text-start`}>{tableText(locale, "currency")}</th>
              {COLS.map((k) => (
                <th key={k} scope="col" className={`${th} ${phoneHidden(k)} text-right`}>
                  {karatLabel(locale, k)}
                </th>
              ))}
              <th scope="col" className={`${th} hidden text-right md:table-cell`}>{tableText(locale, "oz24k")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {rows.map(({ code, rate, country }) => {
              const frac = rate * gramUsd(spot, "24k") > 500 ? 0 : 2;
              const label = (
                <span className="flex items-center gap-2">
                  {country ? <Flag cc={country.cc} name={currencyName(code, locale)} locale={locale} size={14} /> : null}
                  <span className="font-semibold text-[var(--color-text)]">{code}</span>
                  <span className="hidden text-xs text-[var(--color-text-dim)] sm:inline">{currencyName(code, locale)}</span>
                </span>
              );
              return (
                <tr key={code}>
                  <th scope="row" className="px-3 py-2 text-start text-sm font-medium">
                    {country && hasCountryPage(locale, country.slug) ? (
                      <Link
                        href={`/${country.slug}/gold-price/21k` as never}
                        className="transition-colors hover:text-[var(--color-gold)]"
                      >
                        {label}
                      </Link>
                    ) : (
                      label
                    )}
                  </th>
                  {COLS.map((k) => (
                    <td key={k} dir="ltr" className={`num px-3 py-2 text-right text-sm text-[var(--color-text)] ${phoneHidden(k)}`}>
                      <LiveNum v={n9(gramUsd(spot, k) * rate)} d={frac} />
                    </td>
                  ))}
                  <td dir="ltr" className="num hidden px-3 py-2 text-right text-sm text-[var(--color-text-muted)] md:table-cell">
                    <LiveNum v={n9(gramUsd(spot, "24k") * rate * OZ_G)} d={0} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
    </LiveScope>
  );
}

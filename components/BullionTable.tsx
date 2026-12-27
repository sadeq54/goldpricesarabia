import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { pick } from "@/lib/i18n-text";
import { currencyName, fmtNum, gramUsd } from "@/lib/seo";

export type BullionRow = { label: string; grams: number };

/** Local-currency value of one gram of pure gold at the world price, or null. */
export function pureGram(spot: GoldApiResponse | null, fx: FxRates, currency: string): number | null {
  const rate = currency === "USD" ? 1 : Number(fx[currency]);
  return spot && rate > 0 ? gramUsd(spot, "24k") * rate : null;
}

/** Whole units from a thousand up: 10,663 and 852.31. */
export const bullionNum = (n: number) => fmtNum(n, n >= 1000 ? 0 : 2);

/**
 * What the pure gold in bars and coins is worth, by weight. The page's text says
 * that the shop adds a premium: this table never claims to be a shop's price.
 */
export function BullionTable({
  id,
  locale,
  spot,
  fx,
  currency,
  heading,
  note,
  groups,
}: {
  id: string;
  locale: string;
  spot: GoldApiResponse | null;
  fx: FxRates;
  currency: string;
  heading: string;
  note: string;
  groups: { name?: string; rows: BullionRow[] }[];
}) {
  const local = pureGram(spot, fx, currency);
  if (!spot || !local) return null;
  const usd = gramUsd(spot, "24k");
  const th = "px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  return (
    <section aria-labelledby={id} className="max-w-2xl space-y-3">
      <h2 id={id} className="text-xl font-semibold text-[var(--color-text)]">
        {heading}
      </h2>
      <table className="w-full border-collapse border border-[var(--color-border)] bg-[var(--color-bg-card)]">
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${th} text-start`}>
              {pick(locale, { en: "Weight", ar: "الوزن", tr: "Ağırlık", hi: "वज़न" })}
            </th>
            <th scope="col" className={`${th} text-right`}>{currencyName(currency, locale)}</th>
            <th scope="col" className={`${th} text-right`}>{currencyName("USD", locale)}</th>
          </tr>
        </thead>
        {groups.map((g, i) => (
          <tbody key={g.name ?? i} className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
            {g.name ? (
              <tr>
                <th scope="rowgroup" colSpan={3} className="px-3 py-2 text-start text-[13px] font-semibold text-[var(--color-text-muted)]">
                  {g.name}
                </th>
              </tr>
            ) : null}
            {g.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">{r.label}</th>
                <td dir="ltr" className="num px-3 py-2 text-right text-sm font-semibold text-[var(--color-text)]">{bullionNum(local * r.grams)}</td>
                <td dir="ltr" className="num px-3 py-2 text-right text-sm text-[var(--color-text-muted)]">{bullionNum(usd * r.grams)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">{note}</p>
    </section>
  );
}

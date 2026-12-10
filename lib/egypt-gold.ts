import type { FxPoint, HistoricalPoint } from "@/lib/history";
import { KARAT_DEFS, OZ_G } from "@/lib/seo";

/**
 * Gold per gram in Egyptian pounds for one year, for the year pages.
 *
 * Why: Egypt is 60% of the Arabic year pages' Search Console impressions
 * (47K in four weeks to 2026-12-09) at 0.09% CTR. People search
 * "سعر الذهب 2020 في مصر" and the pages showed dollars, riyals, dirhams and
 * dinars only. Unlike those, the pound is not pegged, so each month needs that
 * month's exchange rate.
 *
 * Month-end values: the gold future's last close of the month times the median
 * of the month's last five USD/EGP closes (one bad tick cannot move it). The
 * year average uses every trading day with the latest known rate. A year is
 * left out (null) when any month with gold bars has no exchange-rate close:
 * the rate series starts in mid-2001 and skips most of 2003.
 */
export type EgpMonth = { monthIdx: number; usdEgp: number; g21: number; g24: number };

export type EgyptYear = {
  year: number;
  months: EgpMonth[];
  /** Averages over the year's trading days. */
  avg21: number;
  avg24: number;
  avgRate: number;
  /** Months with the highest and lowest month-end 21K price. */
  high: EgpMonth;
  low: EgpMonth;
  last: EgpMonth;
};

const purity = (key: string) => KARAT_DEFS.find((k) => k.key === key)?.purity ?? 0;
const P21 = purity("21k");
const P24 = purity("24k");
const sane = (rate: number) => Number.isFinite(rate) && rate > 1 && rate < 500;

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function egyptYear(
  gold: readonly HistoricalPoint[],
  fx: readonly FxPoint[],
  year: number,
): EgyptYear | null {
  const prefix = `${year}-`;
  const bars = gold.filter((p) => p.date.startsWith(prefix) && p.close > 0);
  const rates = fx.filter((r) => r.date.startsWith(prefix) && sane(r.close));
  if (bars.length === 0 || rates.length === 0) return null;

  const byMonth = <T extends { date: string }>(xs: T[]) => {
    const m = new Map<number, T[]>();
    for (const x of xs) {
      const k = Number(x.date.slice(5, 7)) - 1;
      const arr = m.get(k) ?? [];
      arr.push(x);
      m.set(k, arr);
    }
    return m;
  };
  const goldMonths = byMonth(bars);
  const rateMonths = byMonth(rates);

  const months: EgpMonth[] = [];
  for (const [monthIdx, gs] of [...goldMonths.entries()].sort((a, b) => a[0] - b[0])) {
    const rs = rateMonths.get(monthIdx);
    if (!rs?.length) return null;
    const usdEgp = median(rs.slice(-5).map((r) => r.close));
    const perGramUsd = gs[gs.length - 1].close / OZ_G;
    months.push({ monthIdx, usdEgp, g21: perGramUsd * P21 * usdEgp, g24: perGramUsd * P24 * usdEgp });
  }

  // Daily average: each gold bar at the latest rate known on its date.
  let i = 0;
  let rate: number | undefined;
  let sumGram = 0;
  let sumRate = 0;
  let n = 0;
  for (const bar of bars) {
    while (i < rates.length && rates[i].date <= bar.date) rate = rates[i++].close;
    if (rate === undefined) continue;
    sumGram += (bar.close / OZ_G) * rate;
    sumRate += rate;
    n++;
  }
  if (n < bars.length * 0.9) return null;

  const high = months.reduce((a, b) => (b.g21 > a.g21 ? b : a), months[0]);
  const low = months.reduce((a, b) => (b.g21 < a.g21 ? b : a), months[0]);
  return {
    year,
    months,
    avg21: (sumGram / n) * P21,
    avg24: (sumGram / n) * P24,
    avgRate: sumRate / n,
    high,
    low,
    last: months[months.length - 1],
  };
}

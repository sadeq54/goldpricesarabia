/** Sums over daily closes: how far a price moved, its year's range, the gold/silver ratio. */
export type Close = { date: string; close: number };
export type Period = "1w" | "1m" | "3m" | "6m" | "1y" | "5y" | "10y";

const DAY_MS = 86_400_000;
const MAX_GAP_MS = 10 * DAY_MS;
const MONTHS: Record<Exclude<Period, "1w">, number> = { "1m": 1, "3m": 3, "6m": 6, "1y": 12, "5y": 60, "10y": 120 };

/** The calendar day one `period` before `iso`; 31 May minus three months is 28 February. */
export function dayBefore(iso: string, period: Period): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (period === "1w") return new Date(d.getTime() - 7 * DAY_MS).toISOString().slice(0, 10);
  const month = d.getUTCMonth() - MONTHS[period];
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(d.getUTCFullYear(), month, Math.min(d.getUTCDate(), lastDay), 12)).toISOString().slice(0, 10);
}

/** The last close on or before `iso`. Null when the series has none within ten days of it. */
export function closeOn(points: readonly Close[], iso: string): Close | null {
  let hit: Close | undefined;
  for (const p of points) {
    if (p.date > iso) break;
    hit = p;
  }
  // A one-year series can start a few days after the date asked for.
  hit ??= points[0];
  return hit && Math.abs(Date.parse(iso) - Date.parse(hit.date)) <= MAX_GAP_MS ? hit : null;
}

export type Move = { period: Period; then: Close; pct: number };

/** The newest close against the close one week … ten years before it. */
export function moves(points: readonly Close[], periods: readonly Period[]): Move[] {
  const last = points[points.length - 1];
  if (!last) return [];
  return periods.flatMap((period) => {
    const then = closeOn(points, dayBefore(last.date, period));
    return then && then.date < last.date ? [{ period, then, pct: (last.close / then.close - 1) * 100 }] : [];
  });
}

function lastYear(points: readonly Close[]): Close[] {
  const last = points[points.length - 1];
  return last ? points.filter((p) => p.date >= dayBefore(last.date, "1y")) : [];
}

const highest = (points: readonly Close[]) => points.reduce((m, p) => (p.close > m.close ? p : m));
const lowest = (points: readonly Close[]) => points.reduce((m, p) => (p.close < m.close ? p : m));

/** Highest and lowest close of the last twelve months. */
export function yearRange(points: readonly Close[]): { high: Close; low: Close } | null {
  const year = lastYear(points);
  return year.length > 1 ? { high: highest(year), low: lowest(year) } : null;
}

/** The largest one-day moves of the last twelve months, biggest first. */
export function biggestDays(points: readonly Close[], count: number): (Close & { pct: number })[] {
  const year = lastYear(points);
  return year
    .flatMap((p, i) => (i > 0 ? [{ ...p, pct: (p.close / year[i - 1].close - 1) * 100 }] : []))
    .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))
    .slice(0, count);
}

/** `close` holds the ratio: ounces of silver one ounce of gold buys. */
export type RatioYear = { year: number; average: number; high: Close; low: Close };
export type RatioHistory = { years: RatioYear[]; average: number; high: Close; low: Close; days: number; since: string };

/** Gold/silver ratio from the days both metals closed, by year, newest first. */
export function ratioHistory(gold: readonly Close[], silver: readonly Close[]): RatioHistory | null {
  const silverOn = new Map(silver.map((p) => [p.date, p.close]));
  const days = gold.flatMap((p) => {
    const s = silverOn.get(p.date);
    return s ? [{ date: p.date, close: p.close / s }] : [];
  });
  if (days.length < 250) return null;
  const average = (ps: readonly Close[]) => ps.reduce((sum, p) => sum + p.close, 0) / ps.length;
  const byYear = new Map<number, Close[]>();
  for (const p of days) {
    const year = Number(p.date.slice(0, 4));
    byYear.set(year, [...(byYear.get(year) ?? []), p]);
  }
  return {
    years: [...byYear]
      .map(([year, ps]) => ({ year, average: average(ps), high: highest(ps), low: lowest(ps) }))
      .sort((a, b) => b.year - a.year),
    average: average(days),
    high: highest(days),
    low: lowest(days),
    days: days.length,
    since: days[0].date,
  };
}

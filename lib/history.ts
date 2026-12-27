export type HistoricalPoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

const YAHOO_SYMBOL: Record<string, string> = {
  XAU: "GC=F",
  XAG: "SI=F",
  XPT: "PL=F",
  XPD: "PA=F",
};

const YAHOO_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";

type YahooResponse = {
  chart: {
    result: Array<{
      meta?: { gmtoffset?: number };
      timestamp: number[];
      indicators: {
        quote: Array<{
          open: (number | null)[];
          high: (number | null)[];
          low: (number | null)[];
          close: (number | null)[];
        }>;
      };
    }> | null;
    error: unknown;
  };
};

/**
 * The trading day a bar belongs to. Finished bars are stamped midnight New
 * York time; the unfinished one carries its last trade time, and a futures
 * session opens at 18:00 the evening before its date. Shifting by the
 * exchange offset plus six hours puts both on the right calendar day (a
 * Sunday-evening trade is Monday's session).
 */
function barDate(ts: number, gmtoffset: number): string {
  return new Date((ts + gmtoffset + 21600) * 1000).toISOString().slice(0, 10);
}

export type HistoryRange = "1mo" | "3mo" | "6mo" | "1y" | "5y" | "10y" | "max";

export type MetalHistory = Record<"XAU" | "XAG" | "XPT" | "XPD", HistoricalPoint[]>;

/** What the interactive price chart draws: the daily close, to the cent. */
export type ChartPoint = { date: string; close: number };

/** One daily close of an exchange rate (units of the currency per US dollar). */
export type FxPoint = { date: string; close: number };
export type ChartHistory = Record<keyof MetalHistory, ChartPoint[]>;

/**
 * Shrink a history to what `PriceChart` needs before it crosses to the client.
 * The full OHLC series at float precision (4160.10009765625) was 113 KB of
 * every chart page's payload — four metals × a year (measured 2026-10-15).
 */
export function chartHistory(h: MetalHistory): ChartHistory {
  const slim = (points: HistoricalPoint[]) =>
    points.map((p) => ({ date: p.date, close: Math.round(p.close * 100) / 100 }));
  return { XAU: slim(h.XAU), XAG: slim(h.XAG), XPT: slim(h.XPT), XPD: slim(h.XPD) };
}

export async function fetchAllHistory(range: HistoryRange = "1y"): Promise<MetalHistory> {
  const metals: Array<"XAU" | "XAG" | "XPT" | "XPD"> = ["XAU", "XAG", "XPT", "XPD"];
  const results = await Promise.all(metals.map((m) => fetchHistory(m, range)));
  return { XAU: results[0], XAG: results[1], XPT: results[2], XPD: results[3] };
}

export async function fetchHistory(
  metal: "XAU" | "XAG" | "XPT" | "XPD" = "XAU",
  range: HistoryRange = "1y"
): Promise<HistoricalPoint[]> {
  const sym = YAHOO_SYMBOL[metal];
  if (!sym) return [];

  try {
    const url = `${YAHOO_BASE}/${encodeURIComponent(sym)}?range=${range}&interval=1d`;
    const r = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GoldPricesArabiaBot/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
      // Cap upstream latency. Yahoo from some Netlify regions can hang
      // for >10s; without a timeout the whole chart Suspense boundary blocks.
      signal: AbortSignal.timeout(range === "10y" || range === "max" ? 10000 : 3000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as YahooResponse;
    const result = data.chart?.result?.[0];
    if (!result) return [];

    const ts = result.timestamp ?? [];
    const q = result.indicators?.quote?.[0];
    if (!q) return [];
    const offset = result.meta?.gmtoffset ?? -18000;

    const points: HistoricalPoint[] = [];
    for (let i = 0; i < ts.length; i++) {
      const o = q.open[i];
      const h = q.high[i];
      const l = q.low[i];
      const c = q.close[i];
      if (
        o == null ||
        h == null ||
        l == null ||
        c == null ||
        !Number.isFinite(o) ||
        !Number.isFinite(c)
      ) {
        continue;
      }
      const date = barDate(ts[i], offset);
      points.push({ date, open: o, high: h, low: l, close: c });
    }
    return points;
  } catch {
    return [];
  }
}

/** Unix seconds of 2000-01-01. The gold future's series starts on 2000-08-30. */
const GOLD_SINCE = 946684800;

/**
 * Every daily bar of the gold future since 2000, in one request (~6,600 bars).
 *
 * `range=max` cannot serve this: Yahoo answers it with MONTHLY bars and leaves
 * out one to three months of most years. The year pages for 2000-2021 were
 * built on that and showed "10 trading days", skipped months, and wrong highs
 * and lows in their titles (2020's low read $1,518; the real low, in the
 * missing March, was $1,452). Asking by dates returns the daily bars. Found
 * 2026-12-07. Prices are rounded to cents to keep the cached copy small.
 */
export async function fetchGoldDaily(): Promise<HistoricalPoint[]> {
  return fetchDaily("XAU");
}

/** The same request for any metal; silver's future also starts on 2000-08-30. */
export async function fetchDaily(metal: keyof MetalHistory): Promise<HistoricalPoint[]> {
  try {
    const url = `${YAHOO_BASE}/${encodeURIComponent(YAHOO_SYMBOL[metal])}?period1=${GOLD_SINCE}&period2=9999999999&interval=1d`;
    const r = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GoldPricesArabiaBot/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as YahooResponse;
    const result = data.chart?.result?.[0];
    const ts = result?.timestamp ?? [];
    const q = result?.indicators?.quote?.[0];
    if (!result || !q) return [];
    const offset = result.meta?.gmtoffset ?? -18000;
    const cents = (n: number) => Math.round(n * 100) / 100;
    const points: HistoricalPoint[] = [];
    for (let i = 0; i < ts.length; i++) {
      const o = q.open[i];
      const h = q.high[i];
      const l = q.low[i];
      const c = q.close[i];
      if (o == null || h == null || l == null || c == null || !(c > 0) || !(l > 0)) continue;
      const date = barDate(ts[i], offset);
      // One bar per trading day: an unfinished bar replaces a finished one of the same date.
      if (points.length && points[points.length - 1].date === date) points.pop();
      points.push({ date, open: cents(o), high: cents(h), low: cents(l), close: cents(c) });
    }
    return points;
  } catch {
    return [];
  }
}

export type IntradayPoint = { t: number; close: number };

/**
 * Today's gold path for the dashboard's small "today" chart: the COMEX future
 * (GC=F) in 5-minute steps for the current session. Same source family as the
 * daily history. Empty on any failure; the chart then falls back to 7 days.
 */
export async function fetchIntraday(): Promise<IntradayPoint[]> {
  try {
    const url = `${YAHOO_BASE}/${encodeURIComponent("GC=F")}?range=1d&interval=5m`;
    const r = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GoldPricesArabiaBot/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as YahooResponse;
    const result = data.chart?.result?.[0];
    const ts = result?.timestamp ?? [];
    const q = result?.indicators?.quote?.[0];
    if (!q) return [];
    const out: IntradayPoint[] = [];
    for (let i = 0; i < ts.length; i++) {
      const c = q.close[i];
      if (c != null && Number.isFinite(c)) out.push({ t: ts[i] * 1000, close: c });
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Daily closes up to yesterday, then the spot price as today's point. The
 * newest COMEX bar is unfinished and, being a future, sits above the spot price
 * the page shows; ending on the spot keeps one price per page.
 */
export function closesWithSpot(
  daily: HistoricalPoint[],
  spot: { price: number; timestamp: number } | null | undefined,
): Array<{ date: string; close: number }> {
  const good = daily.filter((p) => Number.isFinite(p.close) && p.close > 0).map((p) => ({ date: p.date, close: p.close }));
  if (!spot || !(spot.price > 0)) return good;
  const today = new Date(spot.timestamp * 1000).toISOString().slice(0, 10);
  return [...good.filter((p) => p.date < today), { date: today, close: spot.price }];
}

/**
 * Daily USD/EGP closes (Egyptian pounds per dollar) since 2000, from Yahoo's
 * EGP=X, asked by dates like the gold series. The series starts in mid-2001
 * and skips most of 2003; lib/egypt-gold.ts leaves those years out.
 */
export async function fetchUsdEgpDaily(): Promise<FxPoint[]> {
  try {
    const url = `${YAHOO_BASE}/${encodeURIComponent("EGP=X")}?period1=${GOLD_SINCE}&period2=9999999999&interval=1d`;
    const r = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GoldPricesArabiaBot/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as YahooResponse;
    const result = data.chart?.result?.[0];
    const ts = result?.timestamp ?? [];
    const q = result?.indicators?.quote?.[0];
    if (!result || !q) return [];
    const offset = result.meta?.gmtoffset ?? 0;
    const out: FxPoint[] = [];
    for (let i = 0; i < ts.length; i++) {
      const c = q.close[i];
      if (c == null || !(c > 0)) continue;
      const date = barDate(ts[i], offset);
      if (out.length && out[out.length - 1].date === date) out.pop();
      out.push({ date, close: Math.round(c * 10000) / 10000 });
    }
    return out;
  } catch {
    return [];
  }
}

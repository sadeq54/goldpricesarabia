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

export type HistoryRange = "1mo" | "3mo" | "6mo" | "1y" | "5y" | "10y" | "max";

export type MetalHistory = Record<"XAU" | "XAG" | "XPT" | "XPD", HistoricalPoint[]>;

/** What the interactive price chart draws: the daily close, to the cent. */
export type ChartPoint = { date: string; close: number };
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
      const date = new Date(ts[i] * 1000).toISOString().slice(0, 10);
      points.push({ date, open: o, high: h, low: l, close: c });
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

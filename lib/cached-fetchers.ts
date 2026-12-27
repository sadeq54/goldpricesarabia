// Server-only cached wrappers around upstream data fetchers.
//
// Kept in a dedicated file so client components that value-import constants
// from lib/goldapi.ts (e.g. MetalsStrip → METAL_META) don't get poisoned by
// the `next/cache` import. Pages import from here; client components keep
// importing types/values from the original libs.
import "server-only";
import { cacheLife } from "next/cache";

import { fetchFxOn, fetchFxRates, type FxRates } from "./fx";
import {
  fetchMetals,
  fetchSpot,
  type GoldApiResponse,
  type MetalsBundle,
} from "./goldapi";
import {
  fetchAllHistory,
  fetchDaily,
  fetchGoldDaily,
  fetchHistory,
  fetchIntraday,
  fetchUsdEgpDaily,
  type FxPoint,
  type HistoricalPoint,
  type HistoryRange,
  type IntradayPoint,
  type MetalHistory,
} from "./history";
import { routeHistoryYear } from "./history-years";
import { ratioHistory, type RatioHistory } from "./price-moves";
import { fetchResearch, type ResearchDigest } from "./research";
import { hasLocalSource, readLocalQuote, type LocalQuote } from "./local-market";

// Spot/metals — revalidate >= 300s qualifies for static prerender shell on
// serverless platforms (Netlify lambdas) where in-memory cache doesn't
// persist across instances. Live values are overlaid client-side via WebSocket.
export async function getCachedMetals(): Promise<MetalsBundle> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 300, expire: 1800 });
  return fetchMetals();
}

export async function getCachedSpot(
  metal: "XAU" | "XAG" | "XPT" | "XPD" = "XAU"
): Promise<GoldApiResponse | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 300, expire: 1800 });
  return fetchSpot(metal);
}

// FX rates change once per day from upstream — long cache safe.
export async function getCachedFxRates(): Promise<FxRates> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 21600 });
  return fetchFxRates();
}

// Daily OHLC history — long cache safe.
export async function getCachedAllHistory(
  range: HistoryRange = "1y"
): Promise<MetalHistory> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 21600 });
  return fetchAllHistory(range);
}

/**
 * Gold, every trading day since 2000: the year pages, the yearly tables, the
 * "since 2000" chart and the 20-year comparison. If the dated request fails,
 * the old monthly series stands in, which is thinner but never an empty page.
 */
export async function getCachedGoldHistory(): Promise<HistoricalPoint[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 21600 });
  const daily = await fetchGoldDaily();
  return daily.length > 1000 ? daily : fetchHistory("XAU", "max");
}

/** Gold/silver ratio by year since 2000. Only the sums are cached, not 13,000 daily bars. */
export async function getCachedRatioHistory(): Promise<RatioHistory | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 21600, expire: 604800 });
  const [gold, silver] = await Promise.all([fetchDaily("XAU"), fetchDaily("XAG")]);
  return ratioHistory(gold, silver);
}

/** Exchange rates of a past day; they never change once published. */
export async function getCachedFxOn(date: string): Promise<Record<string, number> | null> {
  "use cache";
  cacheLife({ stale: 86400, revalidate: 604800, expire: 2592000 });
  return fetchFxOn(date);
}

/** Daily USD/EGP since 2001, for the Egyptian-pound table on the year pages. */
export async function getCachedUsdEgp(): Promise<FxPoint[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 21600 });
  return fetchUsdEgpDaily();
}

/**
 * The newest year with a history page by the clock: the proxy's rule
 * (lib/history-years.ts). A prerendered page may not read the clock, so the
 * year page reads it here. The value can be a day old.
 */
export async function getCachedRouteHistoryYear(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return routeHistoryYear(Date.now());
}


// Scholarly digest — four open academic APIs, deduped + citation-ranked.
// Academic literature moves slowly: daily revalidate, week-long expiry.
/** Today's 5-minute gold path (dashboard "today" chart). */
export async function getCachedIntraday(): Promise<IntradayPoint[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 1800 });
  return fetchIntraday();
}

export async function getCachedResearch(): Promise<ResearchDigest> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 604800 });
  return fetchResearch();
}

// What the local market charges (jewellers' syndicate, official bulletin,
// market table), for the countries in lib/local-market/sources.ts. Read every
// 15 minutes at most; a failure or an implausible value gives null and the
// page keeps the world price only.
export async function getCachedLocalQuote(slug: string): Promise<LocalQuote | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 900, expire: 3600 });
  if (!hasLocalSource(slug)) return null;
  const [spot, fx] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates()]);
  return readLocalQuote(slug, spot, fx, Date.now());
}

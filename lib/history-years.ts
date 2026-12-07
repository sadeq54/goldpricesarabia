/**
 * Which years have a page at /historical-gold-prices/{year}.
 *
 * Until 2026-12-07 the newest year was typed into five files (the year page,
 * the hub, the sitemap, the route check, llms.txt). On 1 January the hub table
 * would have linked to a year the route check still answered with 404. Now
 * nothing names the current year. A year gets its page once it is two weeks
 * old, when the feed holds about ten trading days of it:
 *
 * - the route check runs in the proxy and reads the clock (`routeHistoryYear`);
 * - pages and llms.txt read the date of the newest daily close
 *   (`latestHistoryYear`), because a prerendered page may not read the clock;
 * - the year page checks its own address a second time, from a cached clock
 *   read (`getCachedRouteHistoryYear` in lib/cached-fetchers.ts), because a
 *   path with a dot in it skips the proxy.
 *
 * The route opens one day before the pages start linking to it, so a link
 * never leads to a 404: the newest close is at most an hour ahead of the clock
 * (the feed labels its bars in exchange time).
 *
 * No imports: the proxy bundles this file.
 */
export const FIRST_HISTORY_YEAR = 2000;

/** The newest year that had a page when this was written. A floor only: the clock and the feed take over. */
const KNOWN_LAST_YEAR = 2026;

const DAY_MS = 86_400_000;

const yearAfter = (t: number, days: number): number =>
  Math.max(KNOWN_LAST_YEAR, new Date(t - days * DAY_MS).getUTCFullYear());

/** Proxy: the newest year whose URL is accepted at `now` (ms since epoch). */
export const routeHistoryYear = (now: number): number => yearAfter(now, 13);

/** The page rule by the clock, for code that may read it (the sitemap). */
export const pageHistoryYear = (now: number): number => yearAfter(now, 14);

/** Pages: the newest year to list and link to, from the daily series. No data: the last known year. */
export function latestHistoryYear(points: readonly { date: string }[] | null | undefined): number {
  let last = "";
  for (const p of points ?? []) if (p.date > last) last = p.date;
  const t = Date.parse(`${last.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(t) ? yearAfter(t, 14) : KNOWN_LAST_YEAR;
}

/** 2000 … `last`, oldest first. */
export const historyYears = (last: number): number[] =>
  Array.from({ length: Math.max(0, last - FIRST_HISTORY_YEAR + 1) }, (_, i) => FIRST_HISTORY_YEAR + i);

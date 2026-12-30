/**
 * Keeps the price pages fresh for the first visitor.
 *
 * Self-hosted, Next answers with the saved page however old it is and renders
 * the new one after that. `cacheLife({ expire })` is meant to stop this but only
 * reaches a CDN's Cache-Control. On 2026-12-30 half of the country pages were
 * served more than 84 minutes old and the quietest 12 hours old, and the first
 * reader of a quiet page is often a search engine or a reviewer. So the server
 * asks itself for each price page in turn, one at a time.
 */
const ROUND_MS = 10 * 60_000;
/** At weekends the price stands still; local prices and exchange rates still change. */
const WEEKEND_ROUND_MS = 40 * 60_000;
const FIRST_MS = 60_000;
const MIN_GAP_MS = 500;

/** Pages without a current price: nothing on them ages within a day. */
const NO_LIVE_PRICE = /\/(news|research|about|contact|terms|editorial-standards|methodology|widgets)(\/|$)/;

export function needsFreshPrice(path: string, year: number): boolean {
  const history = path.match(/\/historical-gold-prices\/(\d{4})$/);
  return !NO_LIVE_PRICE.test(path) && (!history || Number(history[1]) >= year);
}

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms).unref());

async function read(origin: string, path: string): Promise<string | null> {
  try {
    const r = await fetch(`${origin}${path}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    const text = await r.text();
    return r.ok ? text : null;
  } catch {
    return null;
  }
}

async function round(origin: string): Promise<void> {
  const now = new Date();
  const sitemap = await read(origin, "/sitemap.xml");
  const paths = [...(sitemap ?? "").matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)]
    .map((m) => m[1] || "/")
    .filter((p) => needsFreshPrice(p, now.getUTCFullYear()));
  if (!paths.length) return pause(FIRST_MS);
  const weekend = now.getUTCDay() === 6 || (now.getUTCDay() === 0 && now.getUTCHours() < 22);
  const gap = Math.max(MIN_GAP_MS, (weekend ? WEEKEND_ROUND_MS : ROUND_MS) / paths.length);
  for (const path of paths) {
    const started = Date.now();
    await read(origin, path);
    await pause(Math.max(MIN_GAP_MS, gap - (Date.now() - started)));
  }
}

let running = false;

export function startKeepFresh(): void {
  if (running) return;
  running = true;
  const origin = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
  void (async () => {
    await pause(FIRST_MS);
    for (;;) await round(origin);
  })();
}

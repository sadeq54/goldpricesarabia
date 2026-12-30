import { COUNTRY_BY_SLUG } from "@/lib/countries";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";

import { LOCAL_SOURCES, type LocalKarat, type LocalMarket, type LocalQuote } from "./sources";

export type { LocalKarat, LocalMarket, LocalQuote } from "./sources";

/** Countries whose shops price differently from spot x FX and that have a source we read. */
export const hasLocalSource = (slug: string): boolean => Object.hasOwn(LOCAL_SOURCES, slug);

export function spotGrams(spot: GoldApiResponse): Record<LocalKarat, number> {
  return {
    "24k": spot.price_gram_24k,
    "22k": spot.price_gram_22k,
    "21k": spot.price_gram_21k,
    "18k": spot.price_gram_18k,
    "14k": spot.price_gram_14k,
  };
}

/**
 * A scraped number is shown only if it sits near the world price at the rate
 * the market itself uses: 0.85x to 1.35x (observed 1.00x to 1.15x on
 * 2026-12-26), buy at or under sell, and the price at most five days old. A
 * changed page layout then hides the block instead of printing nonsense.
 */
export function plausible(q: LocalQuote, spot: GoldApiResponse, fx: FxRates, now: number): boolean {
  const grams = spotGrams(spot);
  if (q.asOf) {
    const age = now - Date.parse(q.asOf);
    if (!Number.isFinite(age) || age > 5 * 86_400_000) return false;
  }
  for (const m of q.markets) {
    const rate = m.usdRate ?? (m.currency === "USD" ? 1 : Number(fx[m.currency]));
    if (!(rate > 0)) return false;
    for (const [k, p] of Object.entries(m.prices)) {
      const world = grams[k as LocalKarat];
      if (!p || !(world > 0)) return false;
      const ratio = p.sell / (world * rate);
      if (!(ratio > 0.85 && ratio < 1.35)) return false;
      if (p.buy !== undefined && !(p.buy <= p.sell * 1.001 && p.buy > p.sell * 0.8)) return false;
    }
  }
  return true;
}

/**
 * The last good quote per country, kept in the server process. A source that
 * times out once (Turkey's feed did, right after a deploy) then shows its
 * previous price, still checked for age, instead of the world price.
 */
const lastGood = new Map<string, LocalQuote>();

export async function readLocalQuote(
  slug: string,
  spot: GoldApiResponse | null,
  fx: FxRates,
  now: number,
): Promise<LocalQuote | null> {
  if (!spot || !hasLocalSource(slug)) return null;
  try {
    const country = COUNTRY_BY_SLUG[slug];
    const rate = country ? Number(fx[country.currency]) : NaN;
    const q = await LOCAL_SOURCES[slug](spotGrams(spot), Number.isFinite(rate) && rate > 0 ? rate : undefined);
    q.fetchedAt = new Date(now).toISOString();
    q.checkedAt = q.fetchedAt;
    if (plausible(q, spot, fx, now)) {
      lastGood.set(slug, q);
      return q;
    }
    console.warn(`[local-market] ${slug}: implausible values, hidden`);
  } catch (e) {
    console.warn(`[local-market] ${slug}: ${(e as Error).message}`);
  }
  const prev = lastGood.get(slug);
  const prevAge = prev ? now - Date.parse(prev.fetchedAt ?? "") : Infinity;
  return prev && prevAge < 2 * 86_400_000 && plausible(prev, spot, fx, now)
    ? { ...prev, checkedAt: new Date(now).toISOString() }
    : null;
}

/** The market's price for one karat in the country's own currency (first market), if any. */
export function localGram(q: LocalQuote | null, karat: string, currency: string): number | null {
  const m: LocalMarket | undefined = q?.markets[0];
  if (!m || m.currency !== currency) return null;
  const p = m.prices[karat as LocalKarat];
  return p && p.sell > 0 ? p.sell : null;
}

/** When the market price was set, else when we read it. */
export function quoteDate(q: LocalQuote | null): Date | null {
  const iso = q?.asOf ?? q?.fetchedAt;
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? d : null;
}

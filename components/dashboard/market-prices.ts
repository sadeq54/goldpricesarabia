import "server-only";

import type { MarketPrice } from "@/components/dashboard/DashboardQuotes";
import { getCachedLocalQuote } from "@/lib/cached-fetchers";
import { COUNTRY_BY_SLUG } from "@/lib/countries";
import { pick } from "@/lib/i18n-text";
import { hasLocalSource, type LocalQuote } from "@/lib/local-market";
import { LOCAL_SOURCES } from "@/lib/local-market/sources";

/** One country's market price for the dashboard's big number, in its own currency. */
export function dashboardMarket(locale: string, q: LocalQuote | null, currency: string): MarketPrice | undefined {
  const m = q?.markets[0];
  if (!q || !m || m.currency !== currency) return undefined;
  const prices: MarketPrice["prices"] = {};
  for (const [k, p] of Object.entries(m.prices)) if (p) prices[k] = p;
  const estimate = q.kind === "estimate" || q.kind === "parallel-fx";
  const coins = (m.coins ?? []).map((c) => ({ name: pick(locale, c.name), sell: c.sell, buy: c.buy }));
  return {
    currency,
    prices,
    coins,
    sellLabel: estimate
      ? pick(locale, { en: "local market price (estimate)", ar: "سعر السوق المحلية (تقديري)", tr: "yerel piyasa fiyatı (tahmini)", hi: "स्थानीय बाज़ार भाव (अनुमान)" })
      : pick(locale, { en: "shop selling price", ar: "سعر البيع في محلات الذهب", tr: "kuyumcu satış fiyatı", hi: "दुकान का बिक्री भाव" }),
    buyLabel: pick(locale, { en: "Shops buy at", ar: "سعر الشراء (يدفعه لك المحل)", tr: "Kuyumcu alış", hi: "दुकान ख़रीद भाव" }),
    diffLabel: pick(locale, { en: "difference", ar: "الفرق", tr: "fark", hi: "अंतर" }),
    worldLabel: pick(locale, { en: "World price now:", ar: "السعر العالمي الآن:", tr: "Şu an dünya fiyatı:", hi: "अभी विश्व भाव:" }),
  };
}

/**
 * Every market we read, keyed by currency, for the homepage: a visitor whose
 * currency is the dinar sees the syndicate price there too, not the world
 * price. Each quote is cached for 15 minutes (lib/cached-fetchers.ts).
 */
export async function allDashboardMarkets(locale: string): Promise<Record<string, MarketPrice>> {
  const slugs = Object.keys(LOCAL_SOURCES).filter(hasLocalSource);
  const quotes = await Promise.all(slugs.map((s) => getCachedLocalQuote(s).catch(() => null)));
  const out: Record<string, MarketPrice> = {};
  slugs.forEach((slug, i) => {
    const c = COUNTRY_BY_SLUG[slug];
    const m = c ? dashboardMarket(locale, quotes[i], c.currency) : undefined;
    if (m && !out[m.currency]) out[m.currency] = m;
  });
  return out;
}

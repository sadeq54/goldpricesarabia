/**
 * Route validation for the middleware.
 *
 * Why this exists: with `cacheComponents` (PPR) Next serves a prerendered
 * shell — status 200 — before the page body can call `notFound()`, and Next 16
 * forbids `dynamicParams = false` alongside `cacheComponents`. So
 * `/en/lebanon/gold-price/21k-1` used to return **200** with a real-looking
 * title ("Gold Price Today in Lebanon (21K-1)") and a self-canonical: an
 * unbounded soft-404 factory (47 of them in Search Console, plus 72
 * "crawled – currently not indexed"). The only layer that can still choose the
 * status is the middleware, so unknown segments are rejected there.
 *
 * Keep the lists below in sync with each route's `generateStaticParams`.
 * Deliberately dependency-free: this is bundled into the edge middleware.
 */
import { COUNTRIES } from "@/lib/countries";
import { FIRST_HISTORY_YEAR, routeHistoryYear } from "@/lib/history-years";

const COUNTRY_SLUGS = new Set(COUNTRIES.map((c) => c.slug));
const KARATS = new Set(["24k", "22k", "21k", "18k", "14k"]);
const METALS = new Set(["silver", "platinum", "palladium"]); // gold 308s to /spot-gold
/**
 * Every `/news/{slug}`. Hand-maintained rather than imported from
 * `content/news/*` on purpose: this module is bundled into the edge
 * middleware, and importing the articles would pull every article body
 * (~100 KB of markdown) into that bundle.
 *
 * ADD A SLUG HERE WHENEVER YOU ADD AN ARTICLE. Forgetting is silent and
 * ugly: the article still renders in the /news index and still goes into
 * the sitemap, but the middleware rejects the URL, so every link to it —
 * internal, Google's, a reader's — returns 404. That is exactly what
 * happened to the six guides below before this line was updated.
 */
const NEWS = new Set([
  "saudi-gold-21k-may-2026-overview",
  "spot-gold-vs-retail-jeweller-spread",
  "ramadan-eid-2026-gold-demand-cycle",
  "egypt-18k-vs-21k-gold-shift",
  "5-home-tests-to-spot-fake-gold",
  "silver-platinum-palladium-investment-comparison",
  "making-charges-explained",
  "two-exchange-rates-gold-price",
  "reading-a-gold-hallmark",
  "selling-gold-back-what-you-actually-get",
  "why-neighbouring-countries-differ",
  "18k-or-21k-for-daily-wear",
  "gold-vs-bank-deposit-devaluing-currency",
  "gold-coins-bars-or-jewellery-for-saving",
  "zakat-on-gold-how-to-calculate",
  "from-london-benchmark-to-your-jewellers-window",
  "how-to-read-a-jewellers-daily-board",
  "why-turkish-gold-prices-move-differently",
  "carrying-gold-across-borders-what-to-know",
  "wedding-gold-what-families-actually-buy",
  "why-subcontinent-gold-differs-from-the-gulf",
  "storing-gold-safely-home-or-bank",
  "caring-for-gold-jewellery",
  "insuring-gold-what-policies-cover",
  "gold-investment-scams-and-how-they-work",
  "jeweller-gold-savings-schemes-terms",
  "paper-gold-vs-physical-what-you-own",
  "what-actually-moves-the-gold-price",
  "why-central-banks-buy-gold",
  "how-much-gold-in-a-family-budget",
  "gold-shop-price-vs-world-price-seven-markets",
  "how-often-gold-buyers-lose-money-26-years",
]);
const BUY_GOLD_COUNTRIES = new Set(["usa", "uk", "canada", "australia", "saudi-arabia", "uae", "egypt", "morocco"]);
const BUY_GOLD_TYPES = new Set(["coins", "small-coins", "bars"]);
/** A year with a history page: 2000 up to the newest year the clock allows (lib/history-years.ts). */
const isYear = (s: string) =>
  /^\d{4}$/.test(s) && +s >= FIRST_HISTORY_YEAR && +s <= routeHistoryYear(Date.now());

/** Every page without a parameter, as its path. ADD A LINE WHEN YOU ADD A PAGE. */
const STATIC_PAGES = new Set([
  "about",
  "about/disclaimer",
  "about/privacy",
  "about/sadeq",
  "contact",
  "editorial-standards",
  "embed/ticker",
  "gold-calculator",
  "gold-price",
  "gold-price-chart",
  "gold-price-per-gram",
  "gold-price-per-kilo",
  "gold-price-per-ounce",
  "gold-silver-ratio",
  "historical-gold-prices",
  "methodology",
  "news",
  "offline",
  "page-not-found", // the 404 page itself: proxy.ts reads it from this server
  "precious-metals",
  "research",
  "shanghai-gold-exchange",
  "spot-gold",
  "terms",
  "widgets",
]);

/** `/jordan` or `/jordan/gold-price`: people type it; proxy.ts sends them to the 21K page. */
export function bareCountry(segments: readonly string[]): string | null {
  const [a, b] = segments;
  return COUNTRY_SLUGS.has(a) && (segments.length === 1 || (segments.length === 2 && b === "gold-price")) ? a : null;
}

/**
 * `false` when no page exists at the path: an unknown value in a dynamic
 * route, or an address we never had. proxy.ts then answers with our own 404.
 *
 * `segments` must already have the locale prefix stripped.
 */
export function isKnownDynamicRoute(segments: readonly string[]): boolean {
  const [a, b, c] = segments;
  if (!a) return true;

  // A page's share image lives under it: /{country}/gold-price/{karat}/opengraph-image-1abc
  if (segments.length > 1 && segments[segments.length - 1].startsWith("opengraph-image")) {
    return isKnownDynamicRoute(segments.slice(0, -1));
  }

  // /{country}/gold-price/{karat}
  if (segments.length === 3 && b === "gold-price") {
    return COUNTRY_SLUGS.has(a) && KARATS.has(c);
  }
  // /gold-price/{karat}
  if (a === "gold-price" && segments.length === 2) return KARATS.has(b);
  // /historical-gold-prices/{year}
  if (a === "historical-gold-prices" && segments.length === 2) return isYear(b);
  // /precious-metals/{metal}
  if (a === "precious-metals" && segments.length === 2) return METALS.has(b);
  // /news/{slug}
  if (a === "news" && segments.length === 2) return NEWS.has(b);
  // /buy-gold/{country}[/{type}]
  if (a === "buy-gold" && segments.length === 2) return BUY_GOLD_COUNTRIES.has(b);
  if (a === "buy-gold" && segments.length === 3) {
    return BUY_GOLD_COUNTRIES.has(b) && BUY_GOLD_TYPES.has(c);
  }

  return STATIC_PAGES.has(segments.join("/"));
}

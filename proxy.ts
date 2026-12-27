import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { routing } from "./i18n/routing";
import { buyGoldTarget, hasBuyGoldPage } from "./lib/buy-gold-pages";
import { countryKaratHref, hasCountryKaratPage } from "./lib/karat-pages";
import { BILINGUAL_SECTIONS, SITE_URL } from "./lib/metadata";
import { bareCountry, isKnownDynamicRoute } from "./lib/valid-routes";

const intlMiddleware = createMiddleware(routing);

const LOCALES = new Set<string>(routing.locales);

/**
 * The only hostnames a redirect of ours may point at. `x-forwarded-host` is an
 * ordinary request header — anyone can send one — so a value we have not
 * vouched for would turn this into an open redirect. Checking it against the
 * canonical domain means the Location we write is always our own site, whatever
 * the caller claims.
 */
const CANONICAL_HOSTNAME = new URL(SITE_URL).hostname;
const ALLOWED_HOSTNAMES = new Set([CANONICAL_HOSTNAME, `www.${CANONICAL_HOSTNAME}`]);

/** The public host serving this request, or null if no header names one we own. */
function publicHost(req: NextRequest): string | null {
  for (const header of ["x-forwarded-host", "host"]) {
    const host = first(req.headers.get(header));
    if (host && ALLOWED_HOSTNAMES.has(host.replace(/:\d+$/, "").toLowerCase())) return host;
  }
  return null;
}

/**
 * Reject unknown values in our dynamic routes with a real 404.
 *
 * Under `cacheComponents` (PPR) the prerendered shell is flushed with status
 * 200 before the page can call `notFound()`, and Next 16 forbids
 * `dynamicParams = false` with it — so `/en/lebanon/gold-price/21k-1` rendered
 * a 200 page titled "(21K-1)" with a self-canonical. Search Console counted 47
 * such soft 404s. Middleware runs before rendering, so the status is ours to
 * set here.
 */
function rejectUnknownRoute(req: NextRequest): Promise<NextResponse> | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const locale = segments.length && LOCALES.has(segments[0]) ? segments.shift()! : routing.defaultLocale;
  if (isKnownDynamicRoute(segments)) return null;
  return notFoundPage(req, locale);
}

const notFoundHtml = new Map<string, string>();

/**
 * Our own 404 page (app/[locale]/page-not-found) in the visitor's language,
 * with status 404.
 *
 * A rewrite cannot do both: to the page itself it answers 200, because Next
 * ignores a rewrite's status, and every junk address would be a soft 404; to a
 * path no route matches it answers 404 with Next's bare English page. So the
 * proxy reads the page once per language from this same server and sends its
 * HTML with the right status.
 */
async function notFoundPage(req: NextRequest, locale: string): Promise<NextResponse> {
  if (req.method !== "GET" && req.method !== "HEAD") return new NextResponse(null, { status: 404 });
  let html = notFoundHtml.get(locale);
  if (!html) {
    const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
    try {
      const page = await fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}${prefix}/page-not-found`, {
        signal: AbortSignal.timeout(5000),
      });
      if (page.ok) {
        html = await page.text();
        notFoundHtml.set(locale, html);
      }
    } catch {
      /* the bare page below */
    }
  }
  if (html) {
    return new NextResponse(html, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}/__not-found`;
  return NextResponse.rewrite(url, { status: 404 });
}

/** `/jordan` and `/en/egypt/gold-price` go to that country's 21K page. */
function redirectBareCountry(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const locale = segments.length && LOCALES.has(segments[0]) ? segments.shift()! : routing.defaultLocale;
  const country = bareCountry(segments);
  if (!country) return null;
  const url = req.nextUrl.clone();
  url.pathname = `${locale === routing.defaultLocale ? "" : `/${locale}`}${countryKaratHref(locale, country, "21k")}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * Locales the site no longer serves (see i18n/routing.ts) and where their
 * URLs now go: French readers to English, Urdu readers to Arabic (the same
 * script and right-to-left layout). A 308 keeps every external link and
 * indexed URL working while Google consolidates them.
 */
const REMOVED_LOCALES: Record<string, string> = { fr: "en", ur: "ar" };

function redirectRemovedLocale(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const target = segments.length ? REMOVED_LOCALES[segments[0]] : undefined;
  if (!target) return null;
  const rest = segments.slice(1);
  const url = req.nextUrl.clone();
  // Arabic is the unprefixed default locale.
  url.pathname = target === routing.defaultLocale ? `/${rest.join("/")}` : `/${[target, ...rest].join("/")}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * tr/hi URLs of an Arabic+English-only section (see BILINGUAL_SECTIONS
 * in lib/metadata.ts) 308 to the English page instead of rendering the English
 * copy inside a translated frame as a wrong-language duplicate.
 */
function redirectUntranslated(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;
  const [locale, section] = segments;
  if (!LOCALES.has(locale) || locale === "ar" || locale === "en") return null;
  if (!BILINGUAL_SECTIONS.has(section)) return null;
  const url = req.nextUrl.clone();
  url.pathname = `/en/${segments.slice(1).join("/")}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * The cryptocurrency section was removed on 2026-10-19: a CoinGecko price feed
 * unrelated to gold (40 URLs, 33 Google clicks in 90 days). Its URLs 308 to the
 * homepage of the same locale.
 */
const REMOVED_SECTIONS: Record<string, string> = {
  cryptocurrency: "/",
  // Same page as /spot-gold (live spot price), merged 2026-10-19.
  "live-gold-price": "/spot-gold",
  // Offered ad placements while the editorial standards and disclaimer say
  // AdSense is the only revenue and there are no sponsored placements.
  advertise: "/contact",
};

function redirectRemovedSection(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const prefixed = segments.length > 0 && LOCALES.has(segments[0]);
  const section = prefixed ? segments[1] : segments[0];
  let target = section ? REMOVED_SECTIONS[section] : undefined;
  let locale = prefixed ? segments[0] : routing.defaultLocale;
  // /best-gold-price (removed 2026-10-19): it promised a dealer comparison but
  // showed the converted spot price that /gold-price and the country pages show.
  if (section === "best-gold-price") {
    const country = prefixed ? segments[2] : segments[1];
    target = country && isKnownDynamicRoute([country, "gold-price", "21k"])
      ? countryKaratHref(locale, country, "21k")
      : "/gold-price";
  }
  // /precious-metals/gold (merged 2026-10-20): the same XAU spot price and hero
  // as /spot-gold; silver, platinum and palladium keep their pages.
  if (section === "precious-metals" && (prefixed ? segments[2] : segments[1]) === "gold") {
    target = "/spot-gold";
  }
  if (target === undefined) return null;
  const targetSection = target.split("/")[1];
  if (targetSection && BILINGUAL_SECTIONS.has(targetSection) && locale !== "ar" && locale !== "en") locale = "en";
  const url = req.nextUrl.clone();
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  url.pathname = target === "/" ? prefix || "/" : `${prefix}${target}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * Buy-gold pages without their own content were merged (lib/buy-gold-pages.ts);
 * their URLs 308 to the country's buy-gold page or, failing that, its price page.
 */
function redirectMergedBuyGold(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const prefixed = segments.length > 0 && LOCALES.has(segments[0]);
  const rest = prefixed ? segments.slice(1) : segments;
  if (rest[0] !== "buy-gold" || rest.length < 2 || rest.length > 3) return null;
  if (!isKnownDynamicRoute(rest)) return null;
  const locale = prefixed ? segments[0] : routing.defaultLocale;
  const [, country, type] = rest;
  if (hasBuyGoldPage(locale, country, type)) return null;
  const path = buyGoldTarget(locale, country, type);
  const url = req.nextUrl.clone();
  url.pathname = locale === routing.defaultLocale ? path : `/${locale}${path}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * A country's other karats were merged into its 21K page, which prices all five
 * (lib/karat-pages.ts). Their URLs 308 there so links and indexed URLs keep working.
 */
/**
 * Strip a stray "-1" / "-2" suffix from price and article URLs.
 *
 * Search Console listed 313 "Not found (404)" URLs (Nov 2026), every one a real
 * page with a numeric suffix: /saudi-arabia/gold-price/21k-2, /gold-price/21k-1,
 * /news/<slug>-2. Something outside the site links them that way. No real
 * karat or article slug ends in -<digits>, so the suffix is always junk: 308 to
 * the page itself (a merged karat then takes its usual second hop).
 */
function redirectSuffixedDuplicate(req: NextRequest): NextResponse | null {
  const path = req.nextUrl.pathname;
  const m = path.match(/^(.*\/(?:gold-price\/(?:24|22|21|18|14)k|news\/[a-z0-9-]+?))-\d{1,2}\/?$/);
  if (!m) return null;
  const url = req.nextUrl.clone();
  url.pathname = m[1];
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

function redirectMergedKarat(req: NextRequest): NextResponse | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const prefixed = segments.length === 4 && LOCALES.has(segments[0]);
  if (!prefixed && segments.length !== 3) return null;
  const locale = prefixed ? segments[0] : routing.defaultLocale;
  const [country, section, karat] = prefixed ? segments.slice(1) : segments;
  if (section !== "gold-price" || !isKnownDynamicRoute([country, section, karat])) return null;
  if (hasCountryKaratPage(locale, country, karat)) return null;
  const url = req.nextUrl.clone();
  const path = countryKaratHref(locale, country, karat);
  url.pathname = locale === routing.defaultLocale ? path : `/${locale}${path}`;
  return withForwardedOrigin(req, NextResponse.redirect(url, 308));
}

/**
 * Repoint a self-redirect at the origin the visitor actually asked for.
 *
 * next-intl builds an ABSOLUTE `Location` from `req.nextUrl`, and behind the
 * Coolify proxy that URL carries the container's own listening port — so
 * `/ar/saudi-arabia/gold-price/21k` 307'd to
 * `https://goldpricesarabia.com:3000/saudi-arabia/gold-price/21k`, a port
 * nothing listens on publicly. Every `/ar`-prefixed URL was a dead link for
 * readers and crawlers (Arabic is the unprefixed default, so the whole prefix
 * exists only to redirect away).
 *
 * The forwarded headers say what the visitor typed; trust those over the
 * socket, but only after `publicHost` confirms they name this site. Just
 * self-redirects are touched, so an outbound redirect elsewhere is left alone,
 * and in development no header names the canonical domain, so nothing changes.
 */
function withForwardedOrigin(req: NextRequest, res: NextResponse): NextResponse {
  const location = res.headers.get("location");
  if (!location) return res;

  try {
    const target = new URL(location, req.nextUrl.origin);
    // Local development: the Location is relative or points at the dev server.
    // Nothing to repair, and nothing a stranger can reach.
    if (isLoopback(target.hostname)) return res;

    const host = publicHost(req);
    const forwardedProto = first(req.headers.get("x-forwarded-proto"));
    const proto = forwardedProto === "http" ? "http" : "https";
    // A vouched-for header names the site. Anything else — an unrecognised
    // `Host`, a spoofed `x-forwarded-host` — falls back to the canonical
    // domain, so no request can steer a redirect off the site.
    const canonical = new URL(host ? `${proto}://${host}` : SITE_URL);
    if (target.host === canonical.host && target.protocol === canonical.protocol) return res;
    // Every Location reaching here was written by next-intl for one of OUR
    // routes — this middleware has no off-site redirect — so the origin is
    // ours to impose. That also disarms next-intl's own use of
    // `x-forwarded-host`, which would otherwise send a `//evil.com` or spoofed
    // header straight back to the visitor as a redirect.
    target.protocol = canonical.protocol;
    // `hostname` + `port`, never `host`: the URL host setter only touches the
    // port when the value it is given carries one, so assigning a bare
    // hostname leaves the stray `:3000` exactly where it was.
    target.hostname = canonical.hostname;
    target.port = canonical.port;
    res.headers.set("location", target.toString());
  } catch {
    // A Location we cannot parse is one we have no business rewriting.
  }
  return res;
}

/** Hostnames that only ever mean "this developer's own machine". */
function isLoopback(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "::1"
  );
}

/** First entry of a possibly comma-joined forwarded header. */
function first(value: string | null): string | null {
  const head = value?.split(",")[0]?.trim();
  return head ? head : null;
}

/**
 * next-intl handles locale routing. We additionally expose the original
 * pathname to Server Components (Header country detection, SiteJsonLd,
 * FooterGate / AnalyticsGate embed checks) via `headers().get("x-pathname")`.
 *
 * Setting the header on the RESPONSE only reaches the browser. To reach the
 * request pipeline we must use Next's middleware request-header override
 * protocol: list every forwarded header name in `x-middleware-override-headers`
 * and supply values as `x-middleware-request-<name>`. This is what
 * `NextResponse.next({ request: { headers } })` does under the hood — we apply
 * it to next-intl's response so its rewrite/redirect decision is preserved.
 */
export default function middleware(req: NextRequest) {
  const removed = redirectRemovedLocale(req);
  if (removed) return removed;

  const untranslated = redirectUntranslated(req);
  if (untranslated) return untranslated;

  const removedSection = redirectRemovedSection(req);
  if (removedSection) return removedSection;

  const suffixed = redirectSuffixedDuplicate(req);
  if (suffixed) return suffixed;

  const merged = redirectMergedKarat(req) ?? redirectMergedBuyGold(req);
  if (merged) return merged;

  const country = redirectBareCountry(req);
  if (country) return country;

  const rejected = rejectUnknownRoute(req);
  if (rejected) return rejected;

  // A share image's address carries its locale (/ar/jordan/gold-price/21k/opengraph-image):
  // serve it there. next-intl answers the Arabic ones with a redirect, which not
  // every chat app follows for a preview.
  const path = req.nextUrl.pathname.split("/");
  if (LOCALES.has(path[1]) && path[path.length - 1].startsWith("opengraph-image")) return NextResponse.next();

  const res = intlMiddleware(req);
  if (!res) return res;

  const pathname = req.nextUrl.pathname;
  const names = new Set<string>();
  req.headers.forEach((_v, k) => names.add(k.toLowerCase()));
  const existing = res.headers.get("x-middleware-override-headers");
  if (existing) for (const n of existing.split(",")) names.add(n.trim().toLowerCase());
  names.add("x-pathname");

  res.headers.set("x-middleware-override-headers", [...names].join(","));
  res.headers.set("x-middleware-request-x-pathname", pathname);
  // Keep the response header too — harmless, and handy for debugging.
  res.headers.set("x-pathname", pathname);
  return withForwardedOrigin(req, res);
}

export const config = {
  matcher: [
    "/((?!api|charts|social|_next|_vercel|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|favicon.ico|.*\\..*).*)",
  ],
};

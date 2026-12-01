import { localeMeta, routing } from "@/i18n/routing";
import { hasBuyGoldPage } from "@/lib/buy-gold-pages";
import { hasCountryKaratPage } from "@/lib/karat-pages";

/**
 * Canonical site URL — hardcoded to production domain so staging deploys
 * (e.g. tibers.netlify.app) emit canonicals + hreflang pointing at the real
 * domain. Prevents accidental indexation of staging hosts under the wrong URL.
 */
export const SITE_URL = "https://goldpricesarabia.com";
export const SITE_METADATA_BASE = new URL(SITE_URL);

/** Site locales — single source of truth is `i18n/routing.ts`. */
export const LOCALES = routing.locales;

/**
 * Sections written only in Arabic and English: the articles, the news index
 * and the research page. Their fr/tr/ur/hi URLs used to render the English
 * copy inside a translated frame (65–86% English body text on 120+ duplicate
 * URLs, measured 2026-10-10 after four AdSense "content quality" rejections).
 * Now those URLs 308 to /en (proxy.ts), and hreflang + the sitemap list only
 * ar and en for these paths. Translate a section properly before removing it.
 */
export const BILINGUAL_SECTIONS: ReadonlySet<string> = new Set([
  "news",
  "research",
  // Spot and unit-price pages: thin translated templates in tr/hi with near-zero
  // traffic; their FAQ was rewritten in ar/en only (content/tool-faqs.ts, 2026-10-19).
  "spot-gold",
  "gold-price-per-ounce",
  "gold-price-per-gram",
  "gold-price-per-kilo",
]);
const BILINGUAL_LOCALES = ["ar", "en"] as const;

/** Locales a locale-agnostic path genuinely exists in. */
export function localesForPath(path: string): readonly string[] {
  const segments = path.split("/").filter(Boolean);
  const section = segments[0];
  if (section && BILINGUAL_SECTIONS.has(section)) return BILINGUAL_LOCALES;
  // /{country}/gold-price/{karat}: most karats exist only as the 21K page (lib/karat-pages.ts).
  if (segments.length === 3 && segments[1] === "gold-price") {
    return LOCALES.filter((l) => hasCountryKaratPage(l, segments[0], segments[2]));
  }
  // /buy-gold/{country}[/{type}]: most were merged (lib/buy-gold-pages.ts).
  if (section === "buy-gold" && segments.length >= 2) {
    return LOCALES.filter((l) => hasBuyGoldPage(l, segments[1], segments[2]));
  }
  return LOCALES;
}
export type SiteLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: SiteLocale = routing.defaultLocale;

function cleanPath(path: string): string {
  return path === "/" || path === "" ? "" : path.startsWith("/") ? path : `/${path}`;
}

/**
 * Build the canonical path for a given locale + path. `path` is the
 * locale-agnostic path (e.g. `/gold-price/24k`, `/`, `/buy-gold/usa/coins`).
 * Arabic (the default) is unprefixed; every other locale is `/${locale}${path}`
 * (next-intl `localePrefix: "as-needed"`). Unknown locales resolve to the
 * default so a bad value can never mint a non-existent URL.
 */
export function canonicalPath(locale: string, path: string): string {
  const clean = cleanPath(path);
  // News and research exist in ar/en only: their canonical URL for any other
  // locale is the English page (the tr/hi URLs 308 there — see proxy.ts).
  const section = clean.split("/").filter(Boolean)[0];
  if (section && BILINGUAL_SECTIONS.has(section) && locale !== "ar" && locale !== "en") locale = "en";
  const known = (LOCALES as readonly string[]).includes(locale);
  if (!known || locale === DEFAULT_LOCALE) return clean === "" ? "/" : clean;
  return `/${locale}${clean}`;
}

/**
 * Build the `alternates` block for Next `Metadata` — sets the canonical for
 * the current locale and emits one hreflang entry per supported locale plus
 * `x-default` pointing at the Arabic (unprefixed) URL.
 *
 *   alternates: buildAlternates("ar", "/gold-price/24k")
 */
export function buildAlternates(locale: string, path: string) {
  const languages: Record<string, string> = {};
  const locales = localesForPath(path);
  for (const l of locales) languages[localeMeta(l).hreflang] = canonicalPath(l, path);
  // x-default must name a URL that exists; some karat pages have no Arabic version.
  const fallback = locales.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : (locales[0] ?? DEFAULT_LOCALE);
  languages["x-default"] = canonicalPath(fallback, path);
  return { canonical: canonicalPath(locale, path), languages };
}

/**
 * Build the `openGraph` block override for a given locale + path. Spreads on
 * top of the layout-level openGraph (siteName, title, images, type) so each
 * page emits the right `og:url`.
 *
 *   openGraph: buildOpenGraph("ar", "/gold-price/24k")
 */
/**
 * Fill the page's Open Graph and X/Twitter title + description from its own
 * metadata, so shared links show the page's language instead of the layout's
 * English defaults (Next keeps a parent's `twitter` block when a page sets none).
 */
export function withSocial<T extends { title?: unknown; description?: unknown; openGraph?: Record<string, unknown> }>(
  m: T,
  /** `false` on routes with their own opengraph-image file: a config image would replace it. */
  opts: { defaultImage?: boolean } = {},
): T {
  const t = m.title as string | { absolute?: string; default?: string } | undefined;
  const title = typeof t === "string" ? t : t?.absolute ?? t?.default;
  const description = typeof m.description === "string" ? m.description : undefined;
  if (!title) return m;
  // A page-level openGraph replaces the layout's (Next doesn't merge them), so
  // without this every such page shared with no picture. Route segments with
  // their own opengraph-image file still win over this default.
  const og = m.openGraph ?? {};
  const images =
    og.images ?? (opts.defaultImage === false ? undefined : [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }]);
  return {
    ...m,
    openGraph: { ...og, title, ...(description ? { description } : {}), ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, ...(description ? { description } : {}), ...(images ? { images } : {}) },
  };
}

export function buildOpenGraph(locale: string, path: string) {
  return { url: canonicalPath(locale, path) } as const;
}

const SITE_NAME = "Gold Prices Arabia";
const TWITTER_HANDLE = "@goldpricesarabia"; // update if/when account created

type PageMetaInput = {
  locale: string;
  /** Locale-agnostic path, e.g. `/gold-price/24k`. */
  path: string;
  title: string;
  description: string;
  /** Override default OG image (e.g. dynamic per-page OG). */
  ogImage?: string;
  /** `true` → `<meta name="robots" content="noindex,follow">` (search results pages, deploy-previews). */
  noindex?: boolean;
  type?: "website" | "article" | "profile";
  /** ISO date for articles. */
  publishedAt?: string;
  modifiedAt?: string;
  /** Locale-agnostic path to author's profile page, e.g. `/about/sadeq`. */
  authorPath?: string;
};

/**
 * Unified Metadata factory — emits canonical, hreflang alternates, OG, Twitter
 * card, robots toggles in one call. Prefer this over manually composing
 * `alternates + openGraph + twitter` in each page.
 *
 *   export async function generateMetadata({ params }) {
 *     const { locale } = await params;
 *     const t = await getTranslations({ locale, namespace: "KaratPage" });
 *     return buildPageMetadata({
 *       locale,
 *       path: `/gold-price/${karat}`,
 *       title: t("title", { karat: karat.toUpperCase() }),
 *       description: t("description", { karat: karat.toUpperCase() }),
 *     });
 *   }
 */
export function buildPageMetadata(input: PageMetaInput): import("next").Metadata {
  const {
    locale,
    path,
    title,
    description,
    ogImage,
    noindex,
    type = "website",
    publishedAt,
    modifiedAt,
    authorPath,
  } = input;
  const canonical = canonicalPath(locale, path);
  const ogImageUrl = ogImage ?? `${SITE_URL}/opengraph-image`;
  const ogLocale = localeMeta(locale).og;
  const ogAlt = LOCALES.map((l) => localeMeta(l).og).filter((og) => og !== ogLocale);

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: type as "website",
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: ogLocale,
      alternateLocale: ogAlt,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
      ...(publishedAt && { publishedTime: publishedAt }),
      ...(modifiedAt && { modifiedTime: modifiedAt }),
      ...(authorPath && { authors: [`${SITE_URL}${authorPath}`] }),
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Pair a path segment list with display labels to build a BreadcrumbList for
 * `<JsonLd>`. Always starts with a "Home" item pointing at the locale-aware
 * root.
 *
 *   buildBreadcrumb("ar", "/", [])
 *   → [{ name: "Home", url: "/" }]
 *
 *   buildBreadcrumb("ar", "/gold-price/24k", [
 *     { name: "Gold Price", url: "/spot-gold" },
 *     { name: "24K", url: "/gold-price/24k" },
 *   ])
 */
export function buildBreadcrumb(
  locale: string,
  homeLabel: string,
  crumbs: Array<{ name: string; url: string }>,
) {
  return [
    { name: homeLabel, url: canonicalPath(locale, "/") },
    ...crumbs.map((c) => ({
      name: c.name,
      url: canonicalPath(locale, c.url),
    })),
  ];
}

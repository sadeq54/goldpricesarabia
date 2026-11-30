import { routing } from "@/i18n/routing";
import { SOCIAL_URLS } from "@/lib/social";
import type { GoldApiResponse } from "@/lib/goldapi";
import { pick } from "@/lib/i18n-text";

/** Every site language, for `inLanguage` / `availableLanguage` lists. */
const SITE_LANGS: readonly string[] = routing.locales;

/** Locale encoded in a canonical page path: `/en/...` → "en", unprefixed → "ar". */
function langFromPath(pageUrl: string): string {
  const first = pageUrl.split("/").filter(Boolean)[0];
  return first && SITE_LANGS.includes(first) ? first : routing.defaultLocale;
}

const KARAT_TO_NAME: Record<string, string> = {
  "24K": "24 Karat Gold",
  "22K": "22 Karat Gold",
  "21K": "21 Karat Gold",
  "18K": "18 Karat Gold",
  "14K": "14 Karat Gold",
};

const KARAT_PURITY: Record<string, string> = {
  "24K": "99.9%",
  "22K": "91.7%",
  "21K": "87.5%",
  "18K": "75%",
  "14K": "58.3%",
};

type BreadcrumbItem = { name: string; url: string };

export function JsonLd({
  spot,
  siteUrl,
  breadcrumb,
  pageType = "WebPage",
  pageUrl,
  pageName,
  pageOnly = false,
  globalOnly = false,
  priceCurrency = "USD",
  fxRate = 1,
  locale,
}: {
  spot?: GoldApiResponse | null;
  siteUrl: string;
  /** Page locale for `WebPage.inLanguage`. Defaults to the locale encoded in
   *  `pageUrl` (`/en/...` → en, unprefixed → ar), so existing call sites need
   *  no change. */
  locale?: string;
  breadcrumb?: BreadcrumbItem[];
  pageType?: "WebPage" | "CollectionPage" | "ItemPage" | "FAQPage" | "ContactPage" | "AboutPage";
  pageUrl?: string;
  pageName?: string;
  /** When true, skip global schemas (Organization, WebSite, Service, FAQ) — use on pages where layout already emits them. Still emits WebPage, BreadcrumbList, and live-price schemas (Product/FinancialProduct). */
  pageOnly?: boolean;
  /** Layout use: emit only the site-wide entities (Organization, WebSite,
   *  Service, FAQ) and NO WebPage/BreadcrumbList — pages own those nodes, so a
   *  layout-level copy would collide on the same `#webpage` @id. */
  globalOnly?: boolean;
  /** ISO-4217 currency for the per-karat Product offers. Defaults to "USD".
   *  Pass the country currency on localized pages so the structured-data price
   *  matches the currency the page actually renders (no schema/UI mismatch). */
  priceCurrency?: string;
  /** USD→priceCurrency multiplier applied to Product offer prices. Defaults to
   *  1 (USD). This is the same conversion the UI uses — HeroSpot/KaratGrid
   *  render `usdValue × fxRate`. */
  fxRate?: number;
}) {
  // Language of this page's descriptive schema text (names, quote text, breadcrumb).
  const L = locale ?? (pageUrl ? langFromPath(pageUrl) : "ar");
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#org`,
    name: "Gold Prices Arabia",
    alternateName: ["GoldPricesArabia", "أسعار الذهب العربية", "GPA"],
    url: siteUrl,
    // Declared 512x512, so serve the 512 file. This pointed at the 4633x4633
    // master, which made the schema's own dimensions a lie and handed anything
    // fetching the logo a 5 MB download.
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/icon-512.png`,
      width: 512,
      height: 512,
    },
    image: `${siteUrl}/opengraph-image`,
    description:
      "Live gold prices across 53 countries and 40+ currencies. Track 24K, 22K, 21K, 18K and 14K gold per gram, ounce and kilogram.",
    knowsAbout: [
      "Gold price",
      "Silver price",
      "Platinum price",
      "Palladium price",
      "Precious metals",
      "Bullion",
      "Spot gold",
      "Gold karats",
      "Foreign exchange",
      "Cryptocurrency",
    ],
    areaServed: [
      { "@type": "Country", name: "Saudi Arabia" },
      { "@type": "Country", name: "Jordan" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "Egypt" },
      { "@type": "Country", name: "Qatar" },
      { "@type": "Country", name: "Kuwait" },
      { "@type": "Country", name: "Bahrain" },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@goldpricesarabia.com",
        availableLanguage: SITE_LANGS,
      },
      {
        "@type": "ContactPoint",
        contactType: "advertising",
        email: "ads@goldpricesarabia.com",
        availableLanguage: SITE_LANGS,
      },
    ],
    sameAs: ["https://www.linkedin.com/in/sadeq-sayed-ahmad-309101233/", ...SOCIAL_URLS],
    founder: {
      "@type": "Person",
      "@id": `${siteUrl}/#person-sadeq`,
      name: "Sadeq Sayed Ahmad",
      jobTitle: "Founder & Lead Developer",
      url: `${siteUrl}/about/sadeq`,
      image: `${siteUrl}/author/sadeq.jpeg`,
      sameAs: ["https://www.linkedin.com/in/sadeq-sayed-ahmad-309101233/"],
    },
    foundingDate: "2026",
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "Gold Prices Arabia",
    alternateName: "أسعار الذهب العربية",
    description:
      "Live gold prices across 53 countries and 51 currencies, from Swissquote spot with live PAXG/USD updates from Binance, Coinbase and Kraken.",
    inLanguage: SITE_LANGS,
    publisher: { "@id": `${siteUrl}/#org` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    copyrightYear: 2026,
    copyrightHolder: { "@id": `${siteUrl}/#org` },
  };

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}/#service`,
    name: "Live Gold Price Tracking",
    serviceType: "FinancialService",
    provider: { "@id": `${siteUrl}/#org` },
    areaServed: [
      { "@type": "Place", name: "MENA" },
      { "@type": "Place", name: "Worldwide" },
    ],
    description:
      "Gold price tracking: Swissquote XAU/USD spot, followed live by the median of PAXG/USD on Binance, Coinbase and Kraken, converted at daily mid-market FX rates.",
    audience: { "@type": "Audience", audienceType: "Investors, Jewellers, Traders" },
  };

  // FX multiplier for localized Product offers. Invalid/zero rate falls back to
  // USD parity so a schema price is never silently zeroed or NaN.
  const fxMul = Number.isFinite(fxRate) && fxRate > 0 ? fxRate : 1;

  const products = spot
    ? (
        [
          { karat: "24K", grams: spot.price_gram_24k },
          { karat: "22K", grams: spot.price_gram_22k },
          { karat: "21K", grams: spot.price_gram_21k },
          { karat: "18K", grams: spot.price_gram_18k },
          { karat: "14K", grams: spot.price_gram_14k },
        ] as const
      ).map(({ karat, grams }) => ({
        // FinancialProduct, NOT Product: this site publishes a live quote and
        // sells nothing, so a Product/Offer with `availability: InStock` would be
        // misleading price markup (manual-action territory).
        "@context": "https://schema.org",
        "@type": "FinancialProduct",
        "@id": `${siteUrl}/#product-${karat}`,
        name: pick(L, {
          en: `${KARAT_TO_NAME[karat] ?? `${karat} Gold`} — Live Spot Price`,
          ar: `سعر الذهب عيار ${karat.replace(/k/i, "")} المباشر`,
          tr: `${karat.replace(/k/i, "")} ayar altın — canlı fiyat`,
          hi: `${karat.replace(/k/i, "")} कैरेट सोना — लाइव भाव`,
        }),
        description: pick(L, {
          en: `Live spot price of ${KARAT_TO_NAME[karat]} (${KARAT_PURITY[karat]} purity) per gram and per troy ounce, derived from the Swissquote XAU/USD spot price.`,
          ar: `السعر الفوري المباشر للذهب عيار ${karat.replace(/k/i, "")} (نقاء ${KARAT_PURITY[karat]}) للجرام والأونصة، محسوبًا من سعر Swissquote الفوري.`,
          tr: `${karat.replace(/k/i, "")} ayar altının (saflık ${KARAT_PURITY[karat]}) gram ve ons başına canlı spot fiyatı; Swissquote spot fiyatından hesaplanır.`,
          hi: `${karat.replace(/k/i, "")} कैरेट सोने (शुद्धता ${KARAT_PURITY[karat]}) का प्रति ग्राम और प्रति औंस लाइव स्पॉट भाव, Swissquote स्पॉट भाव से निकाला गया।`,
        }),
        category: "Commodity",
        provider: { "@id": `${siteUrl}/#org` },
        additionalProperty: [
          { "@type": "PropertyValue", name: "Purity", value: KARAT_PURITY[karat] },
          { "@type": "PropertyValue", name: "Karat", value: karat },
        ],
        offers: {
          "@type": "Offer",
          priceCurrency,
          price: (grams * fxMul).toFixed(4),
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            priceCurrency,
            price: (grams * fxMul).toFixed(4),
            unitCode: "GRM",
            referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "GRM" },
          },
          validFrom: new Date(spot.timestamp * 1000).toISOString(),
        },
      }))
    : [];

  const financialProduct = spot
    ? {
        "@context": "https://schema.org",
        "@type": "FinancialProduct",
        "@id": `${siteUrl}/#xau`,
        name: pick(L, { en: "Spot Gold (XAU/USD)", ar: "الذهب الفوري (XAU/USD)", tr: "Spot altın (XAU/USD)", hi: "स्पॉट सोना (XAU/USD)" }),
        description: pick(L, {
          en: "Spot gold price (XAU/USD) from Swissquote, refreshed at least every five minutes.",
          ar: "سعر الذهب الفوري (XAU/USD) من Swissquote، يتحدث كل خمس دقائق على الأقل.",
          tr: "Swissquote'tan spot altın fiyatı (XAU/USD), en az beş dakikada bir güncellenir.",
          hi: "Swissquote से स्पॉट सोने का भाव (XAU/USD), कम से कम हर पाँच मिनट में अपडेट।",
        }),
        provider: { "@id": `${siteUrl}/#org` },
        category: "Commodity",
        feesAndCommissionsSpecification: "Free of charge",
        offers: {
          "@type": "Offer",
          price: spot.price.toFixed(2),
          priceCurrency: "USD",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            priceCurrency: "USD",
            price: spot.price.toFixed(2),
            referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "troy ounce" },
          },
        },
      }
    : null;

  const breadcrumbList: Record<string, unknown> = breadcrumb && breadcrumb.length
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumb.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          item: b.url.startsWith("http") ? b.url : `${siteUrl}${b.url}`,
        })),
      }
    : {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: pick(L, { en: "Home", ar: "الرئيسية", tr: "Ana sayfa", hi: "होम" }), item: siteUrl },
        ],
      };

  if (pageUrl) {
    breadcrumbList["@id"] = `${siteUrl}${pageUrl}#breadcrumb`;
  }

  const webPage = pageUrl
    ? {
        "@context": "https://schema.org",
        "@type": pageType,
        "@id": `${siteUrl}${pageUrl}#webpage`,
        url: `${siteUrl}${pageUrl}`,
        name: pageName,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#service` },
        inLanguage: locale ?? langFromPath(pageUrl),
        breadcrumb: { "@id": `${siteUrl}${pageUrl}#breadcrumb` },
        // Freshness: the page's main content (prices) is as recent as the spot
        // snapshot that rendered it.
        ...(spot ? { dateModified: new Date(spot.timestamp * 1000).toISOString() } : {}),
        ...(pageType === "ItemPage"
          ? {
              speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: ["h1", "#price-table-heading"],
              },
            }
          : {}),
      }
    : null;

  // Makes the USD->local conversion behind localized Offer prices explicit
  // and machine-readable (1 USD = fxMul priceCurrency).
  const exchangeRate =
    spot && priceCurrency !== "USD" && fxMul !== 1
      ? {
          "@context": "https://schema.org",
          "@type": "ExchangeRateSpecification",
          "@id": `${siteUrl}/#fx-${priceCurrency}`,
          currency: "USD",
          currentExchangeRate: {
            "@type": "UnitPriceSpecification",
            price: fxMul.toFixed(6),
            priceCurrency,
          },
        }
      : null;

  // Quotation = real-time entity signal. Tells Google "this is a live price
  // snapshot at a specific time" — strengthens commodity-data entity graph.
  const quotation = spot
    ? {
        "@context": "https://schema.org",
        "@type": "Quotation",
        "@id": `${siteUrl}/#quote-xau`,
        spokenByCharacter: { "@id": `${siteUrl}/#org` },
        about: { "@id": `${siteUrl}/#xau` },
        text: pick(L, {
          en: `Spot gold (XAU/USD): ${spot.price.toFixed(2)} per troy ounce, updated ${new Date(spot.timestamp * 1000).toISOString()}.`,
          ar: `الذهب الفوري (XAU/USD): ${spot.price.toFixed(2)} دولار للأونصة، آخر تحديث ${new Date(spot.timestamp * 1000).toISOString()}.`,
          tr: `Spot altın (XAU/USD): ons başına ${spot.price.toFixed(2)} USD, güncelleme ${new Date(spot.timestamp * 1000).toISOString()}.`,
          hi: `स्पॉट सोना (XAU/USD): ${spot.price.toFixed(2)} USD प्रति औंस, अपडेट ${new Date(spot.timestamp * 1000).toISOString()}.`,
        }),
        dateCreated: new Date(spot.timestamp * 1000).toISOString(),
        inLanguage: L,
      }
    : null;

  const payload: object[] = [];
  if (!pageOnly) {
    payload.push(organization, website, service);
  }
  if (!globalOnly) {
    payload.push(breadcrumbList);
    if (webPage) payload.push(webPage);
  }
  payload.push(...products);
  if (financialProduct) payload.push(financialProduct);
  if (exchangeRate) payload.push(exchangeRate);
  if (quotation) payload.push(quotation);
  // Escape `<` so a stray "</script>" inside any string (descriptions, notes,
  // dynamic text) cannot close the tag early. If it did, the HTML parser pours
  // following <head> content into <body> — root cause of "head outside" bugs.
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

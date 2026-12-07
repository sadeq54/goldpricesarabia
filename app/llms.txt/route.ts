/**
 * /llms.txt — content map for LLM crawlers (GPTBot, ClaudeBot, PerplexityBot,
 * Google-Extended, etc.). Follows the llms.txt proposal:
 * https://llmstxt.org/
 *
 * Served as plain text with a long cache TTL.
 */
import { getCachedGoldHistory } from "@/lib/cached-fetchers";
import { latestHistoryYear } from "@/lib/history-years";
import { SITE_URL } from "@/lib/metadata";

/** `year`: the newest year with a history page. */
const body = (year: number) => `# Gold Prices Arabia

> Live gold prices across 54 countries and 52 currencies. Tracks 24K, 22K, 21K, 18K and 14K gold per gram, ounce and kilogram. Free. Prices come from the Swissquote spot quote and refresh every minute while a page is open.

## About

- Brand: Gold Prices Arabia (also: GoldPricesArabia, GPA, أسعار الذهب العربية)
- Domain: ${SITE_URL}
- Languages: Arabic (default, unprefixed URLs), English (/en/), Turkish (/tr/), Hindi (/hi/) — price pages exist at the same path under each prefix, e.g. ${SITE_URL}/jordan/gold-price/21k, ${SITE_URL}/en/jordan/gold-price/21k, ${SITE_URL}/tr/jordan/gold-price/21k. Articles and research are in Arabic and English only
- Focus: Live spot gold (XAU/USD), silver (XAG), platinum (XPT), palladium (XPD); FX-converted retail karat prices; gold history; gold-silver ratio; precious-metal calculator
- Data sources: Swissquote spot quotes for all four metals, re-read every minute while a page is open (daily change and range from COMEX futures via Yahoo Finance); the spot gold and per-ounce, per-gram and per-kilo pages also follow the live PAXG/USD median of Binance, Coinbase and Kraken; fawazahmed0/currency-api for FX
- Update cadence: spot price every minute in the browser (server copy at least every five minutes); FX daily; historical data daily
- Pricing: Free, ad-supported, no signup
- Audience: Investors, jewellers, traders across MENA + global markets

## Key pages (English)

- [Home / Live gold price](${SITE_URL}/en): gold price by karat, unit and currency (52 currencies), silver/platinum/palladium, today and 60-day charts, performance and yearly change tables, calculator
- [24K gold price](${SITE_URL}/en/gold-price/24k): 99.9% purity, per gram, ounce, kilo and tola in 52 currencies
- [22K gold price](${SITE_URL}/en/gold-price/22k): 91.7% purity, Gulf + South Asia jewellery standard
- [21K gold price](${SITE_URL}/en/gold-price/21k): 87.5% purity, dominant MENA karat
- [18K gold price](${SITE_URL}/en/gold-price/18k): 75% purity
- [14K gold price](${SITE_URL}/en/gold-price/14k): 58.3% purity
- [Spot gold](${SITE_URL}/en/spot-gold): XAU/USD spot, chart, bid/ask
- [Gold price chart](${SITE_URL}/en/gold-price-chart): Historical chart with multi-currency overlay
- [Gold price per gram](${SITE_URL}/en/gold-price-per-gram)
- [Gold price per ounce](${SITE_URL}/en/gold-price-per-ounce)
- [Gold price per kilo](${SITE_URL}/en/gold-price-per-kilo)
- [Gold price history 2000–${year}](${SITE_URL}/en/historical-gold-prices): yearly open/close/high/low table + per-year pages since 2000
- [Historical gold prices ${year}](${SITE_URL}/en/historical-gold-prices/${year})
- [Gold–silver ratio](${SITE_URL}/en/gold-silver-ratio)
- [Shanghai Gold Exchange](${SITE_URL}/en/shanghai-gold-exchange)
- [Gold calculator](${SITE_URL}/en/gold-calculator)
- [Buying gold in Saudi Arabia, UAE, Egypt and Morocco](${SITE_URL}/en/buy-gold/saudi-arabia): VAT, hallmarks, coin and bar pricing
- [Precious metals](${SITE_URL}/en/precious-metals): Gold, silver, platinum, palladium
- [News](${SITE_URL}/en/news): Gold-market news feed
- [Research](${SITE_URL}/en/research): What the most-cited academic studies on gold find, plus a daily reading list (inflation hedge, safe haven, price drivers, portfolio allocation) aggregated from arXiv, OpenAlex, Crossref and Semantic Scholar
- [Widgets](${SITE_URL}/en/widgets): Embeddable price widgets, chart-image embeds and the free JSON endpoint
- [Methodology](${SITE_URL}/en/methodology): Exactly how every price is computed (sources, formulas, update cadence, limitations)
- [Founder / author](${SITE_URL}/en/about/sadeq): Sadeq Sayed Ahmad, who builds and reviews the site
- [Editorial standards](${SITE_URL}/en/editorial-standards): Corrections, sourcing and independence policy

## Country pages (Arabic, English, Turkish, Hindi)

Gold prices localised by country and karat at \`${SITE_URL}/{country-slug}/gold-price/{karat}\` (Arabic) and \`${SITE_URL}/{en|tr|hi}/{country-slug}/gold-price/{karat}\`. Coverage: Saudi Arabia, Jordan, UAE, Egypt, Qatar, Kuwait, Bahrain, USA, UK, Canada, Australia, Singapore, Switzerland, Japan, China, India, Pakistan, Turkey, Indonesia, Malaysia, Thailand, Vietnam, Philippines, Russia, Brazil, Mexico, Argentina, Colombia, Nigeria, South Korea, Hong Kong, Macau, Sweden, Norway, Denmark, Hungary, Myanmar, New Zealand, North Macedonia, Lebanon, Libya, Serbia, South Africa, Georgia and others — 54 countries total. Each page opens in the local currency; any of the 52 currencies can be picked in place.

## Free data & media

- JSON spot + daily history: \`${SITE_URL}/api/spot?symbol=XAU&year=${year}\` (CORS-open, no key)
- Chart images (PNG, 1200x630, branded, embeddable with attribution): \`${SITE_URL}/charts/gold/{currency}/{range}?lang={ar|en|tr|hi}&unit={oz|g}\` — range in 1m, 3m, 1y, 5y, 10y, max; currency any ISO code we cover (e.g. ${SITE_URL}/charts/gold/sar/1y?lang=ar)

## Sitemap

- ${SITE_URL}/sitemap.xml

## License & citation

Public, free-to-cite data. Attribution: "Gold Prices Arabia (${SITE_URL})". Prices are aggregated from third-party feeds and provided for informational use only — not financial advice. Always confirm with a licensed dealer before buying or selling.

## Contact

- Contact page (who runs the site, reply times): \`${SITE_URL}/contact\`
- General: support@goldpricesarabia.com
- Advertising: ads@goldpricesarabia.com
- Terms of use: \`${SITE_URL}/terms\`
`;

export async function GET() {
  // From the same cached feed the history pages read, so the file never names a year by hand.
  const year = latestHistoryYear(await getCachedGoldHistory());
  return new Response(body(year), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

/**
 * What each local gold market actually charges, read from the source locals
 * and the sites Google shows them use (research 2026-12-26). Our spot x FX
 * price was 2.2% to 40% below these, so the country pages looked wrong.
 *
 * Every adapter returns prices PER GRAM in the quote's currency, or throws.
 * `index.ts` checks each result against the world price before it is shown.
 * Robots.txt allowed every URL here on 2026-12-26; saghah.com disallows /api/,
 * so its public /prices page is read instead.
 */
import type { LocaleText } from "@/lib/i18n-text";

export type LocalKarat = "24k" | "22k" | "21k" | "18k" | "14k";
export type LocalPrice = { sell: number; buy?: number };

export type LocalMarket = {
  /** Shown when a country has more than one market (Yemen: Sanaa, Aden). */
  label?: LocaleText;
  /** ISO code the prices are in. */
  currency: string;
  /** Extra words after the currency name (Yemen's two rial editions). */
  currencyNote?: LocaleText;
  prices: Partial<Record<LocalKarat, LocalPrice>>;
  /** Gold coins the market prices separately (Jordan's lira, Egypt's gold pound). */
  coins?: Array<{ name: LocaleText; sell: number; buy?: number }>;
  /** Local currency per US dollar that these prices imply, for the sanity check. */
  usdRate?: number;
};

export type LocalQuote = {
  slug: string;
  kind: "official" | "market" | "parallel-fx";
  markets: LocalMarket[];
  /** When the source last set the price (ISO), or null when it does not say. */
  asOf: string | null;
  /** When we read it (set by index.ts). */
  fetchedAt?: string;
  source: { name: LocaleText; url: string };
};

const UA = "Mozilla/5.0 (compatible; GoldPricesArabia/1.0; +https://goldpricesarabia.com)";

export async function getText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html,application/json;q=0.9,*/*;q=0.8" },
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&nbsp;": " ", "&lt;": "<", "&gt;": ">" };
/** Tags out, entities and tooltips out, spaces collapsed. */
export function cellText(html: string): string {
  return html
    .replace(/<div popover[\s\S]*?<\/div>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** First number in a string: "5,635.50 ج.م" -> 5635.5. */
export function num(s: string | undefined): number {
  if (!s) return NaN;
  const m = s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).match(/\d[\d,]*(?:\.\d+)?/);
  return m ? Number(m[0].replace(/,/g, "")) : NaN;
}

const karatOf = (s: string): LocalKarat | null => {
  // Not \b: "24K" has no word boundary between the 4 and the K.
  const m = s.match(/(?:^|\D)(24|22|21|18|14)(?!\d)/);
  return m ? (`${m[1]}k` as LocalKarat) : null;
};

/** Jordan: the jewellers' syndicate price, from saghah.com's page data. */
async function jordan(): Promise<LocalQuote> {
  const html = await getText("https://saghah.com/prices");
  const prices: LocalMarket["prices"] = {};
  const coins: NonNullable<LocalMarket["coins"]> = [];
  let asOf: string | null = null;
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    if (!m[1].includes("itemListElement")) continue;
    const data = JSON.parse(m[1]);
    const nodes: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data["@graph"] ?? [data]);
    for (const node of nodes) {
      if (!String(node["@id"] ?? "").endsWith("#webpage")) continue;
      asOf = typeof node.dateModified === "string" ? node.dateModified : null;
      const list = (node.mainEntity as { itemListElement?: Array<{ name?: string; description?: string }> })?.itemListElement ?? [];
      for (const el of list) {
        const name = el.name ?? "";
        const buy = num(el.description?.match(/شراء\s*([\d.,]+)/)?.[1]);
        const sell = num(el.description?.match(/بيع\s*([\d.,]+)/)?.[1]);
        if (!(sell > 0)) continue;
        if (name.includes("الليرة")) {
          const english = name.includes("الإنجليز");
          coins.push({
            name: english
              ? { en: "English gold lira (sovereign)", ar: "الليرة الإنجليزي", tr: "İngiliz altın lirası", hi: "इंग्लिश सोने की लीरा" }
              : { en: "Rashadi gold lira", ar: "الليرة الرشادي", tr: "Reşadi altın", hi: "रशादी सोने की लीरा" },
            sell,
            buy: buy > 0 ? buy : undefined,
          });
          continue;
        }
        const k = name.includes("عيار") ? karatOf(name) : null;
        if (k) prices[k] = { sell, buy: buy > 0 ? buy : undefined };
      }
    }
  }
  if (!prices["21k"]) throw new Error("jordan: no 21K row");
  return {
    slug: "jordan",
    kind: "official",
    markets: [{ currency: "JOD", prices, coins }],
    asOf,
    source: {
      name: {
        en: "the Jordanian jewellers' syndicate (via saghah.com)",
        ar: "نقابة أصحاب محلات الحلي والمجوهرات (عبر موقع صاغة)",
        tr: "Ürdün kuyumcular sendikası (saghah.com)",
        hi: "जॉर्डन के ज्वैलर्स संघ (saghah.com)",
      },
      url: "https://saghah.com/prices",
    },
  };
}

/** Syria: the government precious-metals authority's own bulletin (JSON). */
async function syria(): Promise<LocalQuote> {
  const data = JSON.parse(await getText("https://pma.gov.sy/prices/bulletin.json")) as {
    updated_at?: string;
    items?: Array<{ metal?: string; purity?: number; prices?: Array<{ currency_id?: number; buy?: number; sale?: number }> }>;
  };
  const prices: LocalMarket["prices"] = {};
  let usd21 = 0;
  for (const it of data.items ?? []) {
    if (it.metal !== "gold" || !it.purity) continue;
    const k = `${it.purity}k` as LocalKarat;
    const syp = it.prices?.find((p) => p.currency_id === 1);
    const usd = it.prices?.find((p) => p.currency_id === 5);
    if (syp?.sale && syp.sale > 0) prices[k] = { sell: syp.sale, buy: syp.buy && syp.buy > 0 ? syp.buy : undefined };
    if (k === "21k" && usd?.sale && syp?.sale) usd21 = syp.sale / usd.sale;
  }
  if (!prices["21k"]) throw new Error("syria: no 21K row");
  return {
    slug: "syria",
    kind: "official",
    markets: [{ currency: "SYP", prices, usdRate: usd21 || undefined }],
    // "2026-12-24 14:48:50" is Damascus time (UTC+3).
    asOf: data.updated_at ? `${data.updated_at.replace(" ", "T")}+03:00` : null,
    source: {
      name: {
        en: "Syria's General Authority for Precious Metals",
        ar: "الهيئة العامة لإدارة المعادن الثمينة في سوريا",
        tr: "Suriye Değerli Madenler Genel Kurumu",
        hi: "सीरिया का बहुमूल्य धातु प्राधिकरण",
      },
      url: "https://pma.gov.sy/prices",
    },
  };
}

/** Egypt: the market price table on iSagha (sell and buy per gram). */
async function egypt(): Promise<LocalQuote> {
  const html = await getText("https://market.isagha.com/prices");
  const start = html.indexOf('data-testid="prices-table"');
  if (start < 0) throw new Error("egypt: table not found");
  const table = html.slice(start, html.indexOf("</table>", start));
  const prices: LocalMarket["prices"] = {};
  const coins: NonNullable<LocalMarket["coins"]> = [];
  for (const row of table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => cellText(c[1]));
    if (cells.length < 4) continue;
    const sell = num(cells[1]);
    const buy = num(cells[3]);
    if (!(sell > 0)) continue;
    if (cells[0].includes("جنيه ذهب")) {
      coins.push({
        name: { en: "Gold pound (8 g, 21K)", ar: "الجنيه الذهب (8 جرام عيار 21)", tr: "Altın pound (8 g, 21 ayar)", hi: "सोने का पाउंड (8 ग्राम, 21K)" },
        sell,
        buy: buy > 0 ? buy : undefined,
      });
      continue;
    }
    const k = cells[0].includes("عيار") ? karatOf(cells[0]) : null;
    if (k) prices[k] = { sell, buy: buy > 0 ? buy : undefined };
  }
  if (!prices["21k"]) throw new Error("egypt: no 21K row");
  const asOf = html.match(/datetime="([^"]+)"/)?.[1] ?? null;
  return {
    slug: "egypt",
    kind: "market",
    markets: [{ currency: "EGP", prices, coins }],
    asOf,
    source: {
      name: { en: "iSagha market prices", ar: "أسعار السوق على آي صاغة", tr: "iSagha piyasa fiyatları", hi: "iSagha बाज़ार भाव" },
      url: "https://market.isagha.com/prices",
    },
  };
}

/** UAE: the Dubai Jewellery Group's retail rate card (sell only). */
async function uae(): Promise<LocalQuote> {
  const html = await getText("https://dubaicityofgold.com/");
  const start = html.indexOf('id="gold-rate"');
  if (start < 0) throw new Error("uae: rate card not found");
  const card = html.slice(start, start + 8000);
  const prices: LocalMarket["prices"] = {};
  for (const m of card.matchAll(/djg-ratecard__karat[^>]*>([^<]*)<[\s\S]*?data-rate="([^"]*)"/g)) {
    const k = karatOf(m[1]);
    const sell = num(m[2]);
    if (k && sell > 0 && !prices[k]) prices[k] = { sell };
  }
  if (!prices["21k"] && !prices["22k"]) throw new Error("uae: no 21K/22K");
  return {
    slug: "uae",
    kind: "official",
    markets: [{ currency: "AED", prices }],
    asOf: null, // the card says "Updated N min ago"; the fetch time is close enough
    source: {
      name: { en: "Dubai Jewellery Group", ar: "مجموعة دبي للذهب والمجوهرات", tr: "Dubai Kuyumcular Grubu", hi: "दुबई ज्वेलरी ग्रुप" },
      url: "https://dubaicityofgold.com/",
    },
  };
}

type YeItem = { buy?: number; sell?: number; updated_at_iso?: string };
type YeMarket = { items?: { usd?: YeItem; gold_gram_21?: YeItem } };

/** Yemen: two rials. Sanaa trades the old notes, Aden the new ones (ye-rial.com API). */
async function yemen(): Promise<LocalQuote> {
  const data = JSON.parse(await getText("https://ye-rial.com/api/v1/current/?instrument=usd,gold_gram_21")) as {
    last_price_change_iso?: string;
    data?: { sanaa?: YeMarket; aden?: YeMarket };
  };
  const market = (m: YeMarket | undefined, label: LocaleText, note: LocaleText): LocalMarket | null => {
    const g = m?.items?.gold_gram_21;
    const usd = m?.items?.usd;
    if (!g?.sell || g.sell <= 0) return null;
    return {
      label,
      currency: "YER",
      currencyNote: note,
      prices: { "21k": { sell: g.sell, buy: g.buy && g.buy > 0 ? g.buy : undefined } },
      usdRate: usd?.sell && usd.sell > 0 ? usd.sell : undefined,
    };
  };
  const markets = [
    market(data.data?.sanaa, { en: "Sanaa", ar: "صنعاء", tr: "Sana", hi: "सना" }, { en: "old notes", ar: "الطبعة القديمة", tr: "eski banknot", hi: "पुराने नोट" }),
    market(data.data?.aden, { en: "Aden", ar: "عدن", tr: "Aden", hi: "अदन" }, { en: "new notes", ar: "الطبعة الجديدة", tr: "yeni banknot", hi: "नए नोट" }),
  ].filter((m): m is LocalMarket => m !== null);
  if (!markets.length) throw new Error("yemen: no market");
  return {
    slug: "yemen",
    kind: "market",
    markets,
    asOf: data.last_price_change_iso ?? null,
    source: { name: { en: "ye-rial.com market rates", ar: "أسعار السوق على موقع ye-rial", tr: "ye-rial.com piyasa", hi: "ye-rial.com बाज़ार" }, url: "https://ye-rial.com/" },
  };
}

/**
 * Libya: no market feed, but shops price at the parallel dollar rate (11.25
 * against an official ~6.55 on 2026-12-24). World gram price x that rate.
 */
async function libya(spotGramUsd: Record<LocalKarat, number>): Promise<LocalQuote> {
  const html = await getText("https://www.eanlibya.com/exchangerate/");
  const at = html.indexOf("السوق الموازي", html.indexOf("<body"));
  const seg = cellText(html.slice(at, at + 6000));
  const rate = num(seg.match(/الدولار\s*([\d.,]+)/)?.[1]);
  if (!(rate > 3 && rate < 40)) throw new Error(`libya: bad rate ${rate}`);
  const prices: LocalMarket["prices"] = {};
  for (const k of ["24k", "21k", "18k"] as const) prices[k] = { sell: spotGramUsd[k] * rate };
  return {
    slug: "libya",
    kind: "parallel-fx",
    markets: [{ currency: "LYD", prices, usdRate: rate }],
    asOf: null,
    source: {
      name: {
        en: "the parallel-market dollar rate on Ean Libya",
        ar: "سعر الدولار في السوق الموازية (عين ليبيا)",
        tr: "paralel piyasa dolar kuru (Ean Libya)",
        hi: "समानांतर बाज़ार डॉलर दर (Ean Libya)",
      },
      url: "https://www.eanlibya.com/exchangerate/",
    },
  };
}

export const LOCAL_SOURCES: Record<string, (spotGramUsd: Record<LocalKarat, number>) => Promise<LocalQuote>> = {
  jordan,
  syria,
  egypt,
  uae,
  yemen,
  libya,
};

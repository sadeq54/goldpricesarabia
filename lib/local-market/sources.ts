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
  /** Extra sentence under the table (how an estimate is made). */
  note?: LocaleText;
  /** What the market calls a karat ("Gram altın" for Turkey's 24K). */
  karatNames?: Partial<Record<LocalKarat, LocaleText>>;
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
  kind: "official" | "market" | "parallel-fx" | "estimate";
  markets: LocalMarket[];
  /** When the source last set the price (ISO), or null when it does not say. */
  asOf: string | null;
  /** When we read it (set by index.ts). */
  fetchedAt?: string;
  /** When the page that shows it was made; later than fetchedAt for a kept last-good quote. */
  checkedAt?: string;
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

/** Jordan, fallback: saghah.com's copy of the syndicate price (it lagged Roya by 0.20 JOD on 2026-12-26). */
async function jordanSaghah(): Promise<LocalQuote> {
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

type RoyaType = { key?: string; price?: string };
type RoyaEntry = { gold_types?: RoyaType[]; updated_at?: string; updated_at_en?: string };

/**
 * Roya stamps a price "24-12-2026 17:11" (Amman time) or, for the newest one,
 * "51 seconds ago" / "20 hours ago". Hours and days are too coarse for a clock
 * time, so those give the date alone.
 */
function royaTime(e: RoyaEntry | undefined, now: number): string | null {
  const exact = e?.updated_at?.match(/(\d{1,2}):(\d{2})\s+(\d{4}-\d{2}-\d{2})/);
  if (exact) return `${exact[3]}T${exact[1].padStart(2, "0")}:${exact[2]}:00+03:00`;
  const ago = e?.updated_at_en?.match(/(\d+)\s+(second|minute|hour|day)s?\s+ago/i);
  if (!ago) return null;
  const unit = ago[2].toLowerCase() as "second" | "minute" | "hour" | "day";
  const ms = Number(ago[1]) * { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5 }[unit];
  const amman = new Date(now - ms + 3 * 36e5).toISOString();
  return unit === "hour" || unit === "day" ? amman.slice(0, 10) : `${amman.slice(0, 16)}:00+03:00`;
}

/**
 * Jordan: the syndicate price exactly as Roya News publishes it (its public
 * API; api.royanews.tv/robots.txt allows everything). Locals check Roya, so
 * our numbers must be the same to the fils.
 */
async function jordan(): Promise<LocalQuote> {
  try {
    const d = JSON.parse(await getText("https://api.royanews.tv/api/v3/gold-prices")) as { data?: { gold_prices?: RoyaEntry[] } };
    const e = d.data?.gold_prices?.[0];
    const val = (key: string) => num(e?.gold_types?.find((t) => t.key === key)?.price);
    const prices: LocalMarket["prices"] = {};
    for (const k of ["24k", "21k", "18k", "14k"] as const) {
      const sell = val(`sell_${k}`);
      const buy = val(`buy_${k}`);
      if (sell > 0) prices[k] = { sell, buy: buy > 0 ? buy : undefined };
    }
    if (!prices["21k"]) throw new Error("no 21K");
    const coins: NonNullable<LocalMarket["coins"]> = [];
    const lira = (key: string, name: LocaleText) => {
      const sell = val(`sell_${key}`);
      const buy = val(`buy_${key}`);
      if (sell > 0) coins.push({ name, sell, buy: buy > 0 ? buy : undefined });
    };
    lira("lira_english", { en: "English gold lira (8 g)", ar: "الليرة الإنجليزي (8 غرام)", tr: "İngiliz altın lirası (8 g)", hi: "इंग्लिश सोने की लीरा (8 ग्राम)" });
    lira("lira_rshadi", { en: "Rashadi gold lira (7 g)", ar: "الليرة الرشادي (7 غرام)", tr: "Reşadi altın (7 g)", hi: "रशादी सोने की लीरा (7 ग्राम)" });
    return {
      slug: "jordan",
      kind: "official",
      markets: [{ currency: "JOD", prices, coins }],
      asOf: royaTime(e, Date.now()),
      source: {
        name: {
          en: "the Jordanian jewellers' syndicate (as published by Roya News)",
          ar: "نقابة أصحاب محلات الحلي والمجوهرات (كما تنشرها رؤيا)",
          tr: "Ürdün kuyumcular sendikası (Roya News)",
          hi: "जॉर्डन ज्वैलर्स संघ (Roya News)",
        },
        url: "https://royanews.tv/goldprice",
      },
    };
  } catch {
    return jordanSaghah();
  }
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

/**
 * Algeria: shops price gold at the free-market ("square") dollar, about 1.8x
 * the official rate (sarfdz.com, Algiers, 2026-12-25). World gram x that rate.
 */
async function algeria(spotGramUsd: Record<LocalKarat, number>): Promise<LocalQuote> {
  const html = await getText("https://sarfdz.com/");
  // Next.js page data, escaped inside a script string: currency USD, buy, sell, ..., source "market", updatedAt.
  const m = html.match(/currency\\?":\\?"USD\\?",\\?"buy\\?":([\d.]+),\\?"sell\\?":([\d.]+)[^}]*?\\?"source\\?":\\?"market\\?"[^}]*?\\?"updatedAt\\?":\\?"([^"\\]+)/);
  const rate = num(m?.[2]);
  if (!m || !(rate > 150 && rate < 500)) throw new Error(`algeria: bad rate ${rate}`);
  const prices: LocalMarket["prices"] = {};
  for (const k of ["24k", "21k", "18k"] as const) prices[k] = { sell: spotGramUsd[k] * rate };
  return {
    slug: "algeria",
    kind: "parallel-fx",
    markets: [{ currency: "DZD", prices, usdRate: rate }],
    asOf: m[3] ?? null,
    source: {
      name: {
        en: "the Algiers free-market dollar rate (sarfdz.com)",
        ar: "سعر الدولار في السوق الموازية بالجزائر العاصمة (موقع صرف دي زد)",
        tr: "Cezayir serbest piyasa dolar kuru (sarfdz.com)",
        hi: "अल्जीयर्स मुक्त बाज़ार डॉलर दर (sarfdz.com)",
      },
      url: "https://sarfdz.com/",
    },
  };
}

type TgItem = { Buying?: number; Selling?: number };

/** Turkey: Grand Bazaar prices (gram altın, 22-karat bracelet gold, coins) from truncgil's public feed. */
async function turkey(): Promise<LocalQuote> {
  const d = JSON.parse(await getText("https://finans.truncgil.com/v4/today.json")) as Record<string, TgItem | string>;
  const item = (k: string): TgItem | null => {
    const v = d[k];
    return v && typeof v === "object" && Number(v.Selling) > 0 ? v : null;
  };
  const price = (v: TgItem | null): LocalPrice | null =>
    v ? { sell: Number(v.Selling), buy: Number(v.Buying) > 0 ? Number(v.Buying) : undefined } : null;
  const prices: LocalMarket["prices"] = {};
  const g24 = price(item("GRA"));
  const g22 = price(item("YIA"));
  const g18 = price(item("18AYARALTIN"));
  if (g24) prices["24k"] = g24;
  if (g22) prices["22k"] = g22;
  if (g18) prices["18k"] = g18;
  if (!prices["24k"]) throw new Error("turkey: no gram altın");
  const coin = (k: string, name: LocaleText) => {
    const p = price(item(k));
    return p ? [{ name, ...p }] : [];
  };
  const coins = [
    ...coin("CEYREKALTIN", { en: "Quarter gold coin (çeyrek)", ar: "ربع ليرة (çeyrek)", tr: "Çeyrek altın", hi: "चौथाई सोने का सिक्का (çeyrek)" }),
    ...coin("YARIMALTIN", { en: "Half gold coin (yarım)", ar: "نصف ليرة (yarım)", tr: "Yarım altın", hi: "आधा सोने का सिक्का (yarım)" }),
    ...coin("TAMALTIN", { en: "Full gold coin (tam)", ar: "ليرة كاملة (tam)", tr: "Tam altın", hi: "पूरा सोने का सिक्का (tam)" }),
    ...coin("CUMHURIYETALTINI", { en: "Republic gold coin", ar: "ليرة الجمهورية", tr: "Cumhuriyet altını", hi: "रिपब्लिक सोने का सिक्का" }),
  ];
  const upd = typeof d.Update_Date === "string" ? d.Update_Date : null;
  return {
    slug: "turkey",
    kind: "market",
    markets: [
      {
        currency: "TRY",
        prices,
        coins,
        karatNames: {
          "24k": { en: "Gram gold (24K)", ar: "غرام الذهب (عيار 24)", tr: "Gram altın (24 ayar)", hi: "ग्राम गोल्ड (24 कैरेट)" },
          "22k": { en: "22K bracelet gold", ar: "عيار 22 (أساور)", tr: "22 ayar bilezik", hi: "22 कैरेट कंगन सोना" },
        },
      },
    ],
    // "2026-12-26 08:03:02" is Istanbul time (UTC+3).
    asOf: upd ? `${upd.replace(" ", "T")}+03:00` : null,
    source: {
      name: { en: "Grand Bazaar prices (truncgil)", ar: "أسعار البازار الكبير في إسطنبول (truncgil)", tr: "Kapalıçarşı fiyatları (truncgil)", hi: "ग्रैंड बाज़ार भाव (truncgil)" },
      url: "https://finans.truncgil.com/",
    },
  };
}

const TOLA_G = 11.6638038;

/** Pakistan: the Karachi sarafa rate per tola and per gram (24K), from gold.pk. */
async function pakistan(): Promise<LocalQuote> {
  const text = cellText(await getText("https://gold.pk/"));
  // The rate's own stamp, e.g. "Thu, Dec 24 2026, 17:14 PST" (PST = Pakistan, UTC+5).
  const stamp = text.match(/([A-Z][a-z]{2}) (\d{1,2}) (\d{4}),? (\d{1,2}):(\d{2}) PST/);
  const MONTHS = "JanFebMarAprMayJunJulAugSepOctNovDec";
  const month = stamp ? MONTHS.indexOf(stamp[1]) / 3 + 1 : 0;
  const asOf =
    stamp && month > 0
      ? `${stamp[3]}-${String(month).padStart(2, "0")}-${stamp[2].padStart(2, "0")}T${stamp[4].padStart(2, "0")}:${stamp[5]}:00+05:00`
      : null;
  const tola = num(text.match(/Rs\.?\s*([\d,.]+)\s*24 Karat Gold Rate \(1 Tola\)/)?.[1]);
  const gram = num(text.match(/Rs\.?\s*([\d,.]+)\s*24 Karat Gold Rate \(1 Gram\)/)?.[1]) || tola / TOLA_G;
  if (!(gram > 0)) throw new Error("pakistan: no 24K rate");
  const prices: LocalMarket["prices"] = {
    "24k": { sell: gram },
    "22k": { sell: (gram * 22) / 24 },
    "21k": { sell: (gram * 21) / 24 },
    "18k": { sell: (gram * 18) / 24 },
  };
  return {
    slug: "pakistan",
    kind: "market",
    markets: [
      {
        currency: "PKR",
        prices,
        coins: tola > 0 ? [{ name: { en: "1 tola of 24K (11.66 g)", ar: "تولة عيار 24 (11.66 جرام)", tr: "1 tola 24 ayar (11,66 g)", hi: "1 तोला 24 कैरेट (11.66 ग्राम)" }, sell: tola }] : [],
        note: {
          en: "22K, 21K and 18K are the 24K rate by purity, as the sarafa market quotes them.",
          ar: "أسعار عيار 22 و21 و18 محسوبة من سعر عيار 24 حسب النقاء، كما يحسبها سوق الصاغة.",
          tr: "22, 21 ve 18 ayar, 24 ayar fiyatından saflığa göre hesaplanır.",
          hi: "22K, 21K और 18K के भाव 24K से शुद्धता के अनुसार निकाले गए हैं, जैसे सर्राफ़ा बाज़ार करता है।",
        },
      },
    ],
    asOf,
    source: { name: { en: "Karachi sarafa rates (gold.pk)", ar: "أسعار سوق الصاغة في كراتشي (gold.pk)", tr: "Karaçi kuyumcu fiyatları (gold.pk)", hi: "कराची सर्राफ़ा भाव (gold.pk)" }, url: "https://gold.pk/" },
  };
}

/**
 * India: no free feed we may use (IBJA asks commercial users for its paid
 * API). Indian prices carry import duty: the IBJA benchmark sat 15% above
 * world x INR on 24 Dec 2026. Shown as an estimate, before 3% GST.
 */
const INDIA_PREMIUM = 1.15;
async function india(spotGramUsd: Record<LocalKarat, number>, fx?: number): Promise<LocalQuote> {
  if (!(fx && fx > 0)) throw new Error("india: no INR rate");
  const prices: LocalMarket["prices"] = {};
  for (const k of ["24k", "22k", "21k", "18k"] as const) prices[k] = { sell: spotGramUsd[k] * fx * INDIA_PREMIUM };
  return {
    slug: "india",
    kind: "estimate",
    markets: [
      {
        currency: "INR",
        prices,
        usdRate: fx * INDIA_PREMIUM,
        coins: [{ name: { en: "10 g of 24K", ar: "10 جرام عيار 24", tr: "10 g 24 ayar", hi: "10 ग्राम 24 कैरेट" }, sell: spotGramUsd["24k"] * fx * INDIA_PREMIUM * 10 }],
        note: {
          en: "Estimate: world price + 15% for import duty (the IBJA benchmark level on 24 December 2026), before 3% GST and making charges.",
          ar: "تقدير: السعر العالمي مضافًا إليه نحو 15% رسوم استيراد (مستوى مؤشر IBJA في 24 ديسمبر 2026)، قبل ضريبة 3% والمصنعية.",
          tr: "Tahmin: dünya fiyatı + %15 ithalat vergisi (24 Aralık 2026 IBJA seviyesi), %3 GST ve işçilik hariç.",
          hi: "अनुमान: विश्व भाव + 15% आयात शुल्क (24 दिसंबर 2026 का IBJA स्तर), 3% GST और बनवाई से पहले।",
        },
      },
    ],
    asOf: null,
    source: { name: { en: "our estimate from the world price", ar: "تقديرنا من السعر العالمي", tr: "dünya fiyatından tahminimiz", hi: "विश्व भाव से हमारा अनुमान" }, url: "https://ibjarates.com/" },
  };
}

/**
 * Iraq: the Baghdad market per mithqal (5 g), from iraqsm.com (robots allow
 * all but /api/). "Gulf" 21K is the imported jewellery most shops price;
 * "Iraqi" 21K is made locally and sells a little lower. On 2026-12-24 it
 * matched Shafaq News' market report to the dinar.
 */
async function iraq(): Promise<LocalQuote> {
  const html = await getText("https://iraqsm.com/gold");
  const card = (cls: string) => {
    const at = html.indexOf(`iqg-card ${cls}`);
    if (at < 0) return null;
    const seg = cellText(html.slice(at, at + 2500));
    const sell = num(seg.match(/بيع\s*([\d,]+)/)?.[1]);
    const buy = num(seg.match(/شراء\s*([\d,]+)/)?.[1]);
    return sell > 0 ? { sell, buy: buy > 0 ? buy : undefined } : null;
  };
  const gulf = card("is-gulf");
  const local = card("is-iraqi");
  if (!gulf) throw new Error("iraq: no Gulf 21K card");
  const MITHQAL = 5;
  const perGram = (p: LocalPrice): LocalPrice => ({ sell: p.sell / MITHQAL, buy: p.buy ? p.buy / MITHQAL : undefined });
  const coins: NonNullable<LocalMarket["coins"]> = [
    { name: { en: "Mithqal (5 g) of Gulf 21K", ar: "مثقال الذهب الخليجي عيار 21 (5 غرام)", tr: "Körfez 21 ayar miskal (5 g)", hi: "खाड़ी 21K मिस्क़ाल (5 ग्राम)" }, ...gulf },
  ];
  if (local) {
    coins.push({ name: { en: "Mithqal (5 g) of Iraqi 21K", ar: "مثقال الذهب العراقي عيار 21 (5 غرام)", tr: "Irak 21 ayar miskal (5 g)", hi: "इराक़ी 21K मिस्क़ाल (5 ग्राम)" }, ...local });
  }
  return {
    slug: "iraq",
    kind: "market",
    markets: [
      {
        currency: "IQD",
        prices: { "21k": perGram(gulf) },
        coins,
        karatNames: { "21k": { en: "Gulf 21K", ar: "عيار 21 خليجي", tr: "Körfez 21 ayar", hi: "खाड़ी 21K" } },
        note: {
          en: "Baghdad quotes gold per mithqal (5 g); the gram price is the mithqal price divided by five.",
          ar: "يُسعَّر الذهب في بغداد بالمثقال (5 غرامات)، وسعر الغرام هو سعر المثقال مقسومًا على خمسة.",
          tr: "Bağdat'ta altın miskal (5 g) ile fiyatlanır; gram fiyatı miskal fiyatının beşte biridir.",
          hi: "बग़दाद में सोना मिस्क़ाल (5 ग्राम) में बिकता है; ग्राम भाव मिस्क़ाल भाव का पाँचवाँ हिस्सा है।",
        },
      },
    ],
    asOf: null,
    source: { name: { en: "Baghdad market prices (iraqsm.com)", ar: "أسعار سوق بغداد (موقع iraqsm)", tr: "Bağdat piyasa fiyatları (iraqsm.com)", hi: "बग़दाद बाज़ार भाव (iraqsm.com)" }, url: "https://iraqsm.com/gold" },
  };
}

export const LOCAL_SOURCES: Record<string, (spotGramUsd: Record<LocalKarat, number>, fxRate?: number) => Promise<LocalQuote>> = {
  jordan,
  syria,
  egypt,
  uae,
  yemen,
  libya,
  algeria,
  turkey,
  pakistan,
  india,
  iraq,
};

import { AdSensePlacement } from "@/components/AdSensePlacement";
import { Arrow } from "@/components/Arrow";
import { DashboardQuotes, type GeoSuggest, type MarketPrice, type QuoteMetal } from "@/components/dashboard/DashboardQuotes";
import { PREVIEW_TABLE_CLASS, priceTableHeads } from "@/lib/dashboard-table";
import { Sparkline } from "@/components/dashboard/Sparkline";
import { LiveChange, LiveNum, LiveScope } from "@/components/live/LiveNum";
import { Link } from "@/i18n/navigation";
import {
  getCachedAllHistory,
  getCachedGoldHistory,
  getCachedFxRates,
  getCachedIntraday,
  getCachedMetals,
} from "@/lib/cached-fetchers";
import { ALL_CURRENCIES, COUNTRIES, COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import { Flag } from "@/components/Flag";
import { countryKaratHref, hasCountryPage } from "@/lib/karat-pages";
import { DASH_KARATS, KARAT_PURITY, OZ_G, UNIT_GRAMS, fmtPrice, performanceRows, signed, trendClass, unitLabel, metalLabel, type MetalId, type UnitId } from "@/lib/dashboard";
import { karatLabel } from "@/lib/karat-label";
import { closesWithSpot } from "@/lib/history";
import { currencyName } from "@/lib/seo";
import { pick, withThe } from "@/lib/i18n-text";
import { canonicalPath } from "@/lib/metadata";
import { isRtl, localeMeta } from "@/i18n/routing";
import type { GoldApiResponse } from "@/lib/goldapi";

/** Currencies offered first in the menu (the site's main markets), then the rest A-Z. */
const FIRST = ["USD", "SAR", "AED", "EGP", "JOD", "KWD", "QAR", "BHD", "OMR", "IQD", "MAD", "DZD", "TND", "LYD", "EUR", "GBP", "TRY", "INR", "PKR"];

/** `value`: a short price shown at the end of the row (homepage country list). */
export type DashboardLink = { href: string; label: string; value?: string };

/** Markets where 21K is the everyday jewellery karat. */
const ARAB_21K = new Set(["saudi-arabia", "uae", "egypt", "jordan", "kuwait", "qatar", "bahrain", "iraq", "lebanon", "palestine", "syria", "yemen", "libya"]);

/** Browser time zone → country page. Read in the browser only; no IP lookup. */
const TZ_COUNTRY: Record<string, string> = {
  "Asia/Riyadh": "saudi-arabia", "Asia/Dubai": "uae", "Africa/Cairo": "egypt", "Asia/Amman": "jordan",
  "Asia/Kuwait": "kuwait", "Asia/Qatar": "qatar", "Asia/Bahrain": "bahrain", "Asia/Baghdad": "iraq",
  "Africa/Casablanca": "morocco", "Africa/Algiers": "algeria", "Africa/Tunis": "tunisia", "Africa/Tripoli": "libya",
  "Asia/Beirut": "lebanon", "Asia/Hebron": "palestine", "Asia/Gaza": "palestine", "Asia/Damascus": "syria",
  "Asia/Aden": "yemen", "Europe/Istanbul": "turkey", "Asia/Kolkata": "india", "Asia/Calcutta": "india",
  "Asia/Karachi": "pakistan", "Asia/Manila": "philippines", "Asia/Jakarta": "indonesia", "Asia/Kuala_Lumpur": "malaysia",
  "Asia/Singapore": "singapore", "Asia/Bangkok": "thailand", "Asia/Ho_Chi_Minh": "vietnam", "Asia/Saigon": "vietnam",
  "Asia/Tbilisi": "georgia",
  "America/New_York": "usa", "America/Chicago": "usa", "America/Denver": "usa", "America/Phoenix": "usa",
  "America/Los_Angeles": "usa", "America/Anchorage": "usa", "Pacific/Honolulu": "usa", "America/Detroit": "usa",
  "America/Edmonton": "canada", "America/Winnipeg": "canada", "America/Halifax": "canada", "America/Regina": "canada",
  "America/St_Johns": "canada", "America/Montreal": "canada",
  "Australia/Brisbane": "australia", "Australia/Perth": "australia", "Australia/Adelaide": "australia",
  "Australia/Hobart": "australia", "Australia/Darwin": "australia", "Australia/Canberra": "australia",
  "America/Cancun": "mexico", "America/Monterrey": "mexico", "America/Tijuana": "mexico", "America/Merida": "mexico",
  "America/Manaus": "brazil", "America/Fortaleza": "brazil", "America/Recife": "brazil", "America/Bahia": "brazil",
  "America/Belem": "brazil", "America/Cuiaba": "brazil",
  "Asia/Makassar": "indonesia", "Asia/Jayapura": "indonesia", "Asia/Pontianak": "indonesia",
  "Europe/Samara": "russia", "Asia/Yekaterinburg": "russia", "Asia/Novosibirsk": "russia", "Asia/Krasnoyarsk": "russia",
  "Asia/Irkutsk": "russia", "Asia/Vladivostok": "russia", "Europe/Kaliningrad": "russia", "Asia/Omsk": "russia",
  "Asia/Kuching": "malaysia", "Asia/Chongqing": "china", "Asia/Urumqi": "china",
  "America/Argentina/Cordoba": "argentina", "America/Argentina/Mendoza": "argentina",
  "Europe/Luxembourg": "europe", "Europe/Bratislava": "europe", "Europe/Ljubljana": "europe", "Europe/Tallinn": "europe",
  "Europe/Riga": "europe", "Europe/Vilnius": "europe", "Europe/Malta": "europe", "Asia/Nicosia": "europe", "Asia/Famagusta": "europe",
  "Asia/Shanghai": "china", "Asia/Hong_Kong": "hong-kong", "Asia/Macau": "macau", "Asia/Taipei": "taiwan",
  "Asia/Seoul": "south-korea", "Asia/Tokyo": "japan", "Asia/Yangon": "myanmar", "Europe/London": "uk",
  "Europe/Moscow": "russia", "Africa/Lagos": "nigeria", "Africa/Johannesburg": "south-africa",
  "Europe/Zurich": "switzerland", "Europe/Stockholm": "sweden", "Europe/Oslo": "norway", "Europe/Copenhagen": "denmark",
  "Europe/Budapest": "hungary", "Europe/Belgrade": "serbia", "Europe/Zagreb": "croatia", "Europe/Skopje": "north-macedonia",
  "Europe/Paris": "europe", "Europe/Berlin": "europe", "Europe/Madrid": "europe", "Europe/Rome": "europe",
  "Europe/Amsterdam": "europe", "Europe/Brussels": "europe", "Europe/Vienna": "europe", "Europe/Dublin": "europe",
  "Europe/Lisbon": "europe", "Europe/Athens": "europe", "Europe/Helsinki": "europe",
  "America/Toronto": "canada", "America/Vancouver": "canada", "America/Mexico_City": "mexico", "America/Sao_Paulo": "brazil",
  "America/Argentina/Buenos_Aires": "argentina", "America/Bogota": "colombia", "Australia/Sydney": "australia",
  "Australia/Melbourne": "australia", "Pacific/Auckland": "new-zealand",
};

/**
 * Inline script: picks the visitor's quote by time zone, builds it inside
 * #geo-preview (same markup as the live quote) and flags <html data-geo>, all
 * before the first paint. Skipped when the visitor has chosen a currency before.
 */
function geoScript(zones: Record<string, string>, quotes: Record<string, unknown>, rtl: boolean): string {
  const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
  return (
    `(function(){try{if(localStorage.getItem("ga.currency"))return;` +
    `var k=${json(zones)}[Intl.DateTimeFormat().resolvedOptions().timeZone],p=k&&${json(quotes)}[k],b=document.getElementById("geo-preview");` +
    `if(!p||!b)return;` +
    `function m(t,c,x){var n=document.createElement(t);n.className=c;if(x)n.textContent=x;return n}` +
    `var a=m("p","flex min-h-9 items-center gap-2 text-[13px] text-[var(--color-text-dim)]");` +
    `if(p[4]){var i=m("img","inline-block align-text-bottom");i.src="/flags/"+p[4]+".svg";i.alt="";i.width=24;i.height=16;a.appendChild(i)}` +
    `a.appendChild(m("span","",p[0]));` +
    `var v=m("p","mt-0.5 flex flex-wrap items-baseline gap-x-3"),n=m("span","num text-[36px] font-semibold leading-tight text-[var(--color-text)]",p[1]),` +
    `c=m("span","num text-[15px] font-medium "+(p[3]>0?"text-[var(--color-up)]":p[3]<0?"text-[var(--color-down)]":"text-[var(--color-text-dim)]"),p[2]);` +
    `n.dir=c.dir="ltr";v.appendChild(n);v.appendChild(c);` +
    `var l=m("p","mt-3 text-[14px]"),h=m("a","font-medium text-[var(--color-gold)] hover:underline",p[6]+" "),s=m("span","","${rtl ? "\u2039" : "\u203a"}");` +
    `s.dir="ltr";h.href=p[5];h.appendChild(s);l.appendChild(h);b.appendChild(a);b.appendChild(v);` +
    `if(p[7]&&p[7].length){var t=m("table",${json(PREVIEW_TABLE_CLASS)}),hr=m("tr","border-b border-[var(--color-border)]"),hd=m("thead","");` +
    `p[8].forEach(function(x,i){hr.appendChild(m("th","px-2 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-dim)] "+(i?"text-right":"text-start"),x))});hd.appendChild(hr);t.appendChild(hd);var tb=m("tbody","");` +
    `p[7].forEach(function(r){var tr=m("tr","border-b border-[var(--color-border)]");r.forEach(function(c,i){var d=m(i?"td":"th",i?"num px-2 py-1.5 text-right text-[var(--color-text)]":"px-2 py-1.5 text-start font-semibold text-[var(--color-text)]",c);if(i)d.dir="ltr";tr.appendChild(d)});tb.appendChild(tr)});t.appendChild(tb);b.appendChild(t)}` +
    `b.appendChild(l);` +
    `document.documentElement.setAttribute("data-geo",k)}catch(x){}})();`
  );
}

/**
 * goldprice.org-style dashboard: two quotes with menus, two small charts
 * (today, 60 days), and a side column with the performance table, one ad and
 * country links. `afterQuotes` lets a page put its key table right under the
 * price (country pages: the karat table), so phones still see the answer first.
 * `sideFirstOnPhones` (homepage) puts the side column above the two small
 * charts on phones; wide screens keep it on the right.
 */
export async function PriceDashboard({
  locale,
  currency = "USD",
  unit = "oz",
  karat = "24k",
  afterQuotes,
  sideTitle,
  sideLinks = [],
  sideMore,
  markets,
  gold,
  countryMode = false,
  pageCountry,
  geoMode,
  sideFirstOnPhones = false,
}: {
  locale: string;
  sideFirstOnPhones?: boolean;
  /**
   * What the visitor's time zone may change. "full" (homepage): currency, and
   * the gram price of their usual karat. "currency" (karat pages): the currency
   * only. Absent (country pages): nothing.
   */
  geoMode?: "full" | "currency";
  /** The gold quote the page's own tables use, so the dashboard shows the same number. */
  gold?: GoldApiResponse | null;
  /** Country page: other countries' currencies open those countries' pages. */
  countryMode?: boolean;
  /** Country page slug (with countryMode). */
  pageCountry?: string;
  currency?: string;
  unit?: UnitId;
  karat?: string;
  afterQuotes?: React.ReactNode;
  sideTitle?: string;
  sideLinks?: DashboardLink[];
  sideMore?: DashboardLink;
  /** Local market prices by currency for the big number (see DashboardQuotes). */
  markets?: Record<string, MarketPrice>;
}) {
  // Daily closes: 60 days / 30 days / 6 months / 1 year from the 1y series, 5 years
  // from the 10y one, 20 years from the full series since 2000.
  const [metals, fxAll, history, tenYears, longHistory, intraday] = await Promise.all([
    getCachedMetals(),
    getCachedFxRates(),
    getCachedAllHistory("1y"),
    getCachedAllHistory("10y"),
    getCachedGoldHistory(),
    getCachedIntraday(),
  ]);
  const intl = localeMeta(locale).intl;

  const fx: Record<string, number> = { USD: 1 };
  for (const [k, v] of Object.entries(fxAll)) if (typeof v === "number" && Number.isFinite(v)) fx[k] = v;
  const codes = Array.from(new Set(["USD", ...ALL_CURRENCIES])).filter((c) => fx[c]);
  const currencies = [...FIRST.filter((c) => codes.includes(c)), ...codes.filter((c) => !FIRST.includes(c)).sort()];
  let dn: Intl.DisplayNames | null = null;
  try {
    dn = new Intl.DisplayNames([intl], { type: "currency" });
  } catch {
    dn = null;
  }
  const currencyNames = Object.fromEntries(currencies.map((c) => [c, locale === "ar" && c === "LBP" ? currencyName(c, locale) : (dn?.of(c) ?? c)]));

  const toQuote = (m: MetalId): QuoteMetal => {
    const r = m === "XAU" && gold ? gold : metals[m];
    return r && r.price > 0 ? { usdOz: r.price, ch: r.ch, chp: r.chp, ts: r.timestamp } : null;
  };
  const quoteMetals: Record<MetalId, QuoteMetal> = { XAU: toQuote("XAU"), XAG: toQuote("XAG"), XPT: toQuote("XPT"), XPD: toQuote("XPD") };

  const spot = gold ?? metals.XAU;

  // Flag shown beside every price: the first country that uses each currency.
  const currencyFlags: Record<string, string> = { USD: "US", EUR: "EU" };
  for (const c of COUNTRIES) if (!currencyFlags[c.currency]) currencyFlags[c.currency] = c.cc;

  // Visitors whose time zone we know get their own currency, and on the homepage
  // the gram price of their usual karat. A karat page keeps its karat: until
  // 2026-12-07 /gold-price/18k opened in Riyadh showed the 21K price under an
  // 18K title, and the USA 14K page showed 24K to Americans.
  let geo: GeoSuggest | undefined;
  if (geoMode && !countryMode) {
    geo = {};
    const linkKarat = karat === "24k" ? "21k" : karat;
    for (const [tz, slug] of Object.entries(TZ_COUNTRY)) {
      const c = COUNTRY_BY_SLUG[slug];
      if (!c || !hasCountryPage(locale, slug) || !fx[c.currency]) continue;
      const n = countryName(c, locale);
      geo[tz] = {
        href: countryKaratHref(locale, slug, linkKarat),
        currency: c.currency,
        ...(geoMode === "full"
          ? {
              karat: ARAB_21K.has(slug) ? "21k" : slug === "india" || slug === "pakistan" ? "22k" : "24k",
              // Americans price gold by the ounce; the other markets here by the gram.
              unit: (slug === "usa" ? "oz" : "g") as UnitId,
            }
          : {}),
        label: pick(locale, {
          en: `Gold price in ${withThe(n)} today`,
          ar: `سعر الذهب في ${n} اليوم`,
          tr: `${n} altın fiyatı bugün`,
          hi: `${n} में आज सोने का भाव`,
        }),
      };
    }
  }
  // The same quotes, ready to show before the first paint (no dollar flash, no
  // waiting for the page's JavaScript). They travel as data for one small inline
  // script: 53 ready-made hidden blocks, each with a hidden link, used to sit in
  // this HTML, more hidden words than visible ones on the homepage.
  type PreviewCells = [
    label: string, value: string, change: string, sign: number, flag: string, href: string, link: string,
    rows: string[][], heads: string[],
  ];
  // The same karat table DashboardQuotes draws, so the first paint does not jump.
  const previewTable = (cur: string): [string[][], string[]] => {
    if (geoMode !== "full" || !spot) return [[], []];
    const mk = markets?.[cur];
    const withBuy = Boolean(mk && Object.values(mk.prices).some((p) => p.buy !== undefined));
    const rows: string[][] = [];
    for (const k of DASH_KARATS) {
      const p = mk ? mk.prices[k] : { sell: (spot.price / OZ_G) * (KARAT_PURITY[k] ?? 1) * (fx[cur] ?? 1) };
      if (p && p.sell > 0) rows.push(withBuy ? [karatLabel(locale, k), fmtPrice(p.sell), p.buy !== undefined ? fmtPrice(p.buy) : "—"] : [karatLabel(locale, k), fmtPrice(p.sell)]);
    }
    for (const c of mk?.coins ?? []) rows.push(withBuy ? [c.name, fmtPrice(c.sell), c.buy !== undefined ? fmtPrice(c.buy) : "—"] : [c.name, fmtPrice(c.sell)]);
    return [rows, priceTableHeads(locale, withBuy)];
  };
  const previews = new Map<string, { tzs: string[]; cells: PreviewCells }>();
  if (geo && spot) {
    for (const [tz, g] of Object.entries(geo)) {
      const k = g.karat ?? karat;
      const u = g.unit ?? unit;
      // Nothing to swap when the visitor's quote is the page's own (the USA on the homepage).
      if (g.currency === currency && k === karat && u === unit) continue;
      const key = `${g.currency}-${k}-${u}`;
      const ex = previews.get(key);
      if (ex) {
        ex.tzs.push(tz);
        continue;
      }
      const f = (UNIT_GRAMS[u] / OZ_G) * (KARAT_PURITY[k] ?? 1) * (fx[g.currency] ?? 1);
      // A market we read (Jordan's syndicate...) shows its own price, as the dashboard will.
      const shop = u === "g" ? markets?.[g.currency]?.prices[k] : undefined;
      previews.set(key, {
        tzs: [tz],
        cells: [
          `${metalLabel(locale, "XAU")} · ${karatLabel(locale, k)} · ${currencyNames[g.currency] ?? g.currency} / ${unitLabel(locale, u)}`,
          fmtPrice(shop ? shop.sell : spot.price * f),
          shop ? markets![g.currency].sellLabel : `${signed(spot.ch * f)} (${signed(spot.chp)}%)`,
          shop ? 0 : Math.sign(spot.chp),
          (currencyFlags[g.currency] ?? "").toLowerCase(),
          canonicalPath(locale, g.href),
          g.label,
          ...previewTable(g.currency),
        ],
      });
    }
  }
  // Country pages: any currency converts in place (expats check the local price in
  // their home currency); the quote then says whose price it is, links to the
  // currency's own country page and offers the way back.
  let countryContext: { name: string; currency: string; others: Record<string, { href: string; name: string }> } | undefined;
  if (countryMode && pageCountry) {
    // Only currencies that belong to one country get a "that country's page" link:
    // the dollar and the euro (and the CFA francs) are no single country's price.
    const users = new Map<string, typeof COUNTRIES>();
    for (const c of COUNTRIES) users.set(c.currency, [...(users.get(c.currency) ?? []), c]);
    const others: Record<string, { href: string; name: string }> = {};
    for (const [cur, list] of users) {
      const c = list[0];
      if (cur === currency || cur === "USD" || list.length !== 1 || !hasCountryPage(locale, c.slug)) continue;
      others[cur] = { href: countryKaratHref(locale, c.slug, karat), name: countryName(c, locale) };
    }
    const own = COUNTRY_BY_SLUG[pageCountry];
    countryContext = { name: own ? countryName(own, locale) : pageCountry, currency, others };
  }
  const tzToKey: Record<string, string> = {};
  const previewCells: Record<string, PreviewCells> = {};
  for (const [key, pv] of previews) {
    previewCells[key] = pv.cells;
    for (const tz of pv.tzs) tzToKey[tz] = key;
  }
  // One clock per page: the country's own time on country pages, otherwise the
  // readers' usual one (Mecca for Arabic and English, Türkiye, India).
  const ownTz = pageCountry ? Object.keys(TZ_COUNTRY).find((z) => TZ_COUNTRY[z] === pageCountry) : undefined;
  const ownName = pageCountry && COUNTRY_BY_SLUG[pageCountry] ? countryName(COUNTRY_BY_SLUG[pageCountry], locale) : "";
  const clockTz = ownTz ?? pick(locale, { en: "Asia/Riyadh", ar: "Asia/Riyadh", tr: "Europe/Istanbul", hi: "Asia/Kolkata" });
  const clockName = ownTz
    ? pick(locale, { en: `${ownName} time`, ar: `بتوقيت ${ownName}`, tr: `${ownName} saati`, hi: `${ownName} समय` })
    : pick(locale, { en: "Mecca time", ar: "بتوقيت مكة المكرمة", tr: "Türkiye saati", hi: "भारतीय समय" });
  // Today: 5-minute COMEX path rescaled onto the spot quote; falls back to 7 days.
  const goldHist = history.XAU;
  const scale = (vals: number[]) => {
    const last = vals[vals.length - 1];
    return spot && last ? vals.map((v) => (v * spot.price) / last) : vals;
  };
  const dateFmt = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", timeZone: "UTC" });
  const hourFmt = new Intl.DateTimeFormat(intl, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: clockTz });
  let todayVals: number[];
  /** One time per point: minutes (today) or days (longer charts) since 1970. */
  let todayT: number[];
  let todayStep: "min" | "day";
  let todayX: string[];
  let todayTitle: string;
  const dayOf = (iso: string) => Math.round(Date.parse(iso) / 86_400_000);
  if (intraday.length >= 6) {
    // 10-minute steps are enough for a phone-wide chart (half the payload).
    const path = intraday.filter((_, i) => i % 2 === (intraday.length - 1) % 2);
    todayVals = scale(path.map((p) => p.close));
    todayT = path.map((p) => Math.round(p.t / 60_000));
    todayStep = "min";
    const pickAt = (f: number) => path[Math.min(path.length - 1, Math.round(f * (path.length - 1)))].t;
    todayX = [0, 0.5, 1].map((f) => hourFmt.format(new Date(pickAt(f))));
    todayTitle = pick(locale, { en: "Gold today", ar: "الذهب اليوم", tr: "Altın bugün", hi: "आज सोना" });
  } else {
    const wk = goldHist.slice(-7);
    todayVals = scale(wk.map((p) => p.close));
    todayT = wk.map((p) => dayOf(p.date));
    todayStep = "day";
    todayX = [wk[0], wk[wk.length - 1]].filter(Boolean).map((p) => dateFmt.format(new Date(p.date)));
    todayTitle = pick(locale, { en: "Gold, 7 days", ar: "الذهب خلال 7 أيام", tr: "Altın, 7 gün", hi: "सोना, 7 दिन" });
  }
  const d60 = closesWithSpot(goldHist, spot).slice(-60);
  const d60Vals = d60.map((p) => p.close);
  const d60X = [0, 0.5, 1].map((f) => d60[Math.round(f * (d60.length - 1))]).filter(Boolean).map((p) => dateFmt.format(new Date(p.date)));
  const perUsdOz = pick(locale, { en: "USD per ounce", ar: "دولار للأونصة", tr: "USD / ons", hi: "USD प्रति औंस" });

  const perf = spot ? performanceRows(locale, goldHist, tenYears.XAU, longHistory, spot, new Date(spot.timestamp * 1000)) : [];

  const sideHead = "mb-2 text-[14px] font-semibold text-[var(--color-text)]";

  const body = (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[auto_1fr] lg:gap-y-4" aria-label={pick(locale, { en: "Gold price now", ar: "سعر الذهب الآن", tr: "Şu an altın fiyatı", hi: "अभी सोने का भाव" })}>
      {/* relative: the geo preview sits over the real quote box, which stays in
          the layout (hidden) until it shows, so nothing below moves. */}
      <div className="relative min-w-0 space-y-5 lg:col-start-1 lg:row-start-1">
        {previews.size ? (
          <>
            <style
              dangerouslySetInnerHTML={{
                __html:
                  ".geo-preview{display:none}html[data-geo] .geo-here-slot{display:block}html[data-geo] .geo-default{visibility:hidden}" +
                  "html[data-geo] .geo-preview{display:block;position:absolute;top:0;inset-inline:0;z-index:1}",
              }}
            />
            {/* One empty box. The script below fills it with the visitor's own
                quote and sets html[data-geo]; DashboardQuotes clears that once it
                shows the same quote. React leaves the box's inside alone. */}
            <div
              id="geo-preview"
              className="geo-preview"
              aria-hidden="true"
              suppressHydrationWarning
              dangerouslySetInnerHTML={{ __html: "" }}
            />
            <script dangerouslySetInnerHTML={{ __html: geoScript(tzToKey, previewCells, isRtl(locale)) }} />
          </>
        ) : null}
        <DashboardQuotes
          locale={locale}
          currencyFlags={currencyFlags}
          currencyNames={currencyNames}
          metals={quoteMetals}
          fx={fx}
          currencies={currencies}
          initialCurrency={fx[currency] ? currency : "USD"}
          initialUnit={unit}
          initialKarat={karat}
          clock={{ intl, tz: clockTz, name: clockName }}
          geo={geo}
          countryContext={countryContext}
          markets={markets}
          table={geoMode === "full"}
        />
        {afterQuotes}
      </div>

      <div className={`grid gap-4 self-start sm:grid-cols-2 lg:col-start-1 lg:row-start-2 ${sideFirstOnPhones ? "order-3 lg:order-none" : ""}`}>
          {[
            { title: todayTitle, vals: todayVals, x: todayX, t: todayT, step: todayStep },
            { title: pick(locale, { en: "Gold, 60 days", ar: "الذهب خلال 60 يومًا", tr: "Altın, 60 gün", hi: "सोना, 60 दिन" }), vals: d60Vals, x: d60X, t: d60.map((p) => dayOf(p.date)), step: "day" as const },
          ].map((c) => (
            <figure key={c.title} className="border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 pb-3 pt-2">
              <figcaption className="mb-1 flex justify-between gap-2 text-[12px] text-[var(--color-text-dim)]">
                <span>{c.title}</span>
                <span>{perUsdOz}</span>
              </figcaption>
              <Sparkline
                values={c.vals}
                times={c.t}
                step={c.step}
                clock={{ intl, tz: clockTz }}
                rtl={isRtl(locale)}
                xLabels={c.x}
                lgHeight={110}
                label={`${c.title}, ${perUsdOz}`}
              />
            </figure>
          ))}
      </div>

      <aside className={`space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 ${sideFirstOnPhones ? "order-2 lg:order-none" : ""}`}>
        {perf.length ? (
          <table className="dtable dtable-tight">
            <caption>{pick(locale, { en: "Gold price performance (USD)", ar: "أداء سعر الذهب (بالدولار)", tr: "Altın fiyatı performansı (USD)", hi: "सोने के भाव का प्रदर्शन (USD)" })}</caption>
            <thead>
              <tr>
                <th>{pick(locale, { en: "Period", ar: "الفترة", tr: "Dönem", hi: "अवधि" })}</th>
                <th>{pick(locale, { en: "Change", ar: "التغيّر", tr: "Değişim", hi: "बदलाव" })}</th>
                <th>%</th>
              </tr>
            </thead>
            <tbody>
              {perf.map((r) => (
                <tr key={r.id}>
                  <td>{r.label}</td>
                  <td className="n num" dir="ltr">
                    <LiveChange show="amount" amount={r.amount} pct={r.pct} from={r.from} />
                  </td>
                  <td className="n num" dir="ltr">
                    <LiveChange show="pct" amount={r.amount} pct={r.pct} from={r.from} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {spot ? (
          <p className="num -mt-3 text-[12px] text-[var(--color-text-dim)]" dir="auto">
            {pick(locale, { en: "Spot", ar: "السعر الفوري", tr: "Spot", hi: "स्पॉट" })} <LiveNum v={spot.price} /> ·{" "}
            {pick(locale, { en: "range", ar: "النطاق", tr: "aralık", hi: "दायरा" })} <LiveNum v={spot.low_price} f="low" />–<LiveNum v={spot.high_price} f="high" />
          </p>
        ) : null}
        <AdSensePlacement name="sidebar" />
        {sideLinks.length ? (
          <nav aria-label={sideTitle}>
            {sideTitle ? <h2 className={sideHead}>{sideTitle}</h2> : null}
            <ul
              className={
                sideLinks.some((l) => l.value)
                  ? "grid grid-cols-1 gap-x-6 text-[14px] sm:grid-cols-2 lg:grid-cols-1"
                  : "columns-2 gap-4 text-[14px] lg:columns-3"
              }
            >
              {sideLinks.map((l) =>
                l.value ? (
                  <li key={l.href}>
                    <Link href={l.href as never} className="flex min-h-9 items-center justify-between gap-2 border-b border-[var(--color-border)] lg:min-h-8 hover:bg-[var(--color-bg-card)]">
                      <span className="text-[var(--color-gold)]">{l.label}</span>
                      <span dir="ltr" className="num text-[13px] font-semibold text-[var(--color-text)]">{l.value}</span>
                    </Link>
                  </li>
                ) : (
                  <li key={l.href}>
                    <Link href={l.href as never} className="inline-flex min-h-9 items-center lg:min-h-7 text-[var(--color-gold)] hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
            {sideMore ? (
              <Link href={sideMore.href as never} className="more-link mt-2 inline-block">
                {sideMore.label}
              </Link>
            ) : null}
          </nav>
        ) : null}
      </aside>
    </section>
  );
  return spot ? (
    <LiveScope price={spot.price} ts={spot.timestamp}>
      {body}
    </LiveScope>
  ) : (
    body
  );
}

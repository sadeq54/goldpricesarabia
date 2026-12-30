import { isWeekendQuote, tradeDay } from "@/lib/market-hours";
import type { HistoricalPoint } from "./history";
import { pick } from "./i18n-text";
import { TOLA_G } from "./seo";

/** Troy ounce in grams. */
export const OZ_G = 31.1034768;

export type UnitId = "oz" | "g" | "kg" | "tola";
export const UNIT_GRAMS: Record<UnitId, number> = { oz: OZ_G, g: 1, kg: 1000, tola: TOLA_G };

export function unitLabel(locale: string, unit: UnitId): string {
  switch (unit) {
    case "oz":
      return pick(locale, { en: "ounce", ar: "أونصة", tr: "ons", hi: "औंस" });
    case "g":
      return pick(locale, { en: "gram", ar: "جرام", tr: "gram", hi: "ग्राम" });
    case "kg":
      return pick(locale, { en: "kilo", ar: "كيلو", tr: "kilo", hi: "किलो" });
    case "tola":
      return pick(locale, { en: "tola", ar: "تولة", tr: "tola", hi: "तोला" });
  }
}

/** Same purities the server uses for price_gram_* (lib/goldapi.ts PURITY). */
export const KARAT_PURITY: Record<string, number> = {
  "24k": 1.0,
  "22k": 0.917,
  "21k": 0.875,
  "18k": 0.75,
  "14k": 0.583,
};
export const DASH_KARATS = ["24k", "22k", "21k", "18k", "14k"] as const;

export type MetalId = "XAU" | "XAG" | "XPT" | "XPD";
export function metalLabel(locale: string, metal: MetalId): string {
  switch (metal) {
    case "XAU":
      return pick(locale, { en: "Gold", ar: "ذهب", tr: "Altın", hi: "सोना" });
    case "XAG":
      return pick(locale, { en: "Silver", ar: "فضة", tr: "Gümüş", hi: "चांदी" });
    case "XPT":
      return pick(locale, { en: "Platinum", ar: "بلاتين", tr: "Platin", hi: "प्लैटिनम" });
    case "XPD":
      return pick(locale, { en: "Palladium", ar: "بلاديوم", tr: "Paladyum", hi: "पैलेडियम" });
  }
}

/** `from`: the older close the change is measured against (absent on the "today" row). */
export type PerfRow = { id: string; label: string; amount: number; pct: number; from?: number };

/**
 * Change of the spot price against the daily close on or before each look-back
 * date (goldprice.org's "Gold Price Performance"). USD per ounce: there is no
 * historical FX data, so local-currency history would be wrong for floating
 * currencies.
 */
export function performanceRows(
  locale: string,
  /** Daily series (1y): used for 30 days, 6 months and 1 year. */
  history: HistoricalPoint[],
  /** Daily series (10y): used for 5 years. */
  tenYears: HistoricalPoint[],
  /** Daily series since 2000: used for 20 years. */
  full: HistoricalPoint[],
  spot: { price: number; ch: number; chp: number },
  /** The quote's own time (never `new Date()`: PPR prerender forbids reading the clock). */
  now: Date,
): PerfRow[] {
  const rows: PerfRow[] = [
    { id: "today", label: pick(locale, { en: "Today", ar: "اليوم", tr: "Bugün", hi: "आज" }), amount: spot.ch, pct: spot.chp },
  ];
  const periods: Array<{ id: string; days?: number; months?: number; years?: number; label: string }> = [
    { id: "30d", days: 30, label: pick(locale, { en: "30 days", ar: "30 يومًا", tr: "30 gün", hi: "30 दिन" }) },
    { id: "6m", months: 6, label: pick(locale, { en: "6 months", ar: "6 أشهر", tr: "6 ay", hi: "6 महीने" }) },
    { id: "1y", years: 1, label: pick(locale, { en: "1 year", ar: "سنة", tr: "1 yıl", hi: "1 साल" }) },
    { id: "5y", years: 5, label: pick(locale, { en: "5 years", ar: "5 سنوات", tr: "5 yıl", hi: "5 साल" }) },
    { id: "20y", years: 20, label: pick(locale, { en: "20 years", ar: "20 سنة", tr: "20 yıl", hi: "20 साल" }) },
  ];
  for (const p of periods) {
    const d = new Date(now);
    if (p.days) d.setUTCDate(d.getUTCDate() - p.days);
    if (p.months) d.setUTCMonth(d.getUTCMonth() - p.months);
    if (p.years) d.setUTCFullYear(d.getUTCFullYear() - p.years);
    const iso = d.toISOString().slice(0, 10);
    const series = p.id === "20y" ? full : p.id === "5y" ? tenYears : history;
    // Last close on or before the look-back date; skip the row if history doesn't reach it.
    let base: number | null = null;
    for (let i = series.length - 1; i >= 0; i--) {
      if (series[i].date <= iso) {
        base = series[i].close;
        break;
      }
    }
    if (base == null || series.length === 0 || series[0].date > iso) continue;
    const amount = spot.price - base;
    rows.push({ id: p.id, label: p.label, amount, pct: (amount / base) * 100, from: base });
  }
  return rows;
}

export type YearChange = { year: number; open: number; close: number; pct: number };

/** Calendar-year change (first open to last close) from a daily series, newest first. */
export function annualChanges(history: HistoricalPoint[], fromYear: number, spot?: number): YearChange[] {
  // The newest year in the data counts as "this year" (no clock read during prerender).
  const byYear = new Map<number, { open: number; close: number }>();
  for (const p of history) {
    const y = Number(p.date.slice(0, 4));
    if (y < fromYear) continue;
    const e = byYear.get(y);
    if (!e) byYear.set(y, { open: p.open, close: p.close });
    else e.close = p.close;
  }
  const thisYear = history.length ? Number(history[history.length - 1].date.slice(0, 4)) : 0;
  const out: YearChange[] = [];
  for (const [year, v] of byYear) {
    const close = year === thisYear && spot ? spot : v.close;
    out.push({ year, open: v.open, close, pct: ((close - v.open) / v.open) * 100 });
  }
  return out.sort((a, b) => b.year - a.year);
}

export const fmtNum = (v: number, d = 2) =>
  v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Fewer decimals for big local numbers (EGP per kilo, IRR…). */
export const fmtPrice = (v: number) => fmtNum(v, Math.abs(v) >= 100000 ? 0 : 2);

export const signed = (v: number, d = 2) => (v > 0 ? "+" : v < 0 ? "−" : "") + fmtNum(Math.abs(v), d);
export const trendClass = (v: number) =>
  v > 0 ? "text-[var(--color-up)]" : v < 0 ? "text-[var(--color-down)]" : "text-[var(--color-text-dim)]";

/** "Updated 14:05 Saudi Arabia time · refreshes every minute · Swissquote spot". `ts` in seconds. */
export function updatedLabel(
  locale: string,
  ts: number,
  clock: { intl: string; tz: string; name: string },
  closed: boolean,
): string {
  const p = updatedBits(locale, ts, clock, closed);
  return `${p.time} · ${p.rest}`;
}

/**
 * The same line in two pieces: the time, which changes every minute, and the
 * part that never changes. Rendered as separate boxes so the minute updates
 * touch only a small box (each update is a new Largest Contentful Paint candidate).
 */
export function updatedBits(
  locale: string,
  ts: number,
  clock: { intl: string; tz: string; name: string },
  closed: boolean,
): { time: string; rest: string } {
  const source = pick(locale, { en: "Swissquote spot", ar: "سعر Swissquote الفوري", tr: "Swissquote spot", hi: "Swissquote स्पॉट" });
  // Closed: name the day the price belongs to instead of a bare clock time.
  if (closed || isWeekendQuote(ts)) {
    const day = new Intl.DateTimeFormat(clock.intl, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(tradeDay(ts));
    return {
      time: pick(locale, { en: `Last world price: ${day}`, ar: `آخر سعر عالمي: ${day}`, tr: `Son dünya fiyatı: ${day}`, hi: `आख़िरी विश्व भाव: ${day}` }),
      rest: `${pick(locale, { en: "world market closed now", ar: "السوق العالمي مغلق الآن", tr: "dünya piyasası şu an kapalı", hi: "विश्व बाज़ार अभी बंद है" })} · ${source}`,
    };
  }
  const day = new Intl.DateTimeFormat(clock.intl, { day: "numeric", month: "long", timeZone: clock.tz }).format(new Date(ts * 1000));
  const time = new Intl.DateTimeFormat(clock.intl, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: clock.tz,
  }).format(new Date(ts * 1000));
  const state = pick(locale, { en: "refreshes every minute", ar: "يتحدّث كل دقيقة", tr: "her dakika yenilenir", hi: "हर मिनट अपडेट होता है" });
  return {
    time: pick(locale, {
      en: `Updated ${day}, ${time} ${clock.name}`,
      ar: `آخر تحديث ${day}، ${time} ${clock.name}`,
      tr: `Güncelleme ${day}, ${time} ${clock.name}`,
      hi: `अपडेट ${day}, ${time} ${clock.name}`,
    }),
    rest: `${state} · ${source}`,
  };
}

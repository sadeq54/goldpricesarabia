"use client";

import { Fragment, useEffect, useId, useState } from "react";

import { Arrow } from "@/components/Arrow";
import { Flag } from "@/components/Flag";
import { LuxurySelect } from "@/components/LuxurySelect";
import { Link } from "@/i18n/navigation";
import {
  DASH_KARATS,
  KARAT_PURITY,
  OZ_G,
  UNIT_GRAMS,
  fmtNum,
  fmtPrice,
  metalLabel,
  signed,
  trendClass,
  unitLabel,
  updatedBits,
  type MetalId,
  type UnitId,
} from "@/lib/dashboard";
import { pick, withThe } from "@/lib/i18n-text";
import { karatLabel } from "@/lib/karat-label";
import { useLiveSnapshot, useNewerQuote } from "@/lib/live-quote";
import { track } from "@/lib/track";
import { PREVIEW_TABLE_CLASS, SOURCE_LINE_CLASS, priceTableHeads, sourcePieces } from "@/lib/dashboard-table";

export type QuoteMetal = { usdOz: number; ch: number; chp: number; ts: number } | null;
/** Time zone → the visitor's likely country (no IP lookup, nothing leaves the browser). */
/** `karat` and `unit` only where the page lets the visitor's place change them (the homepage). */
export type GeoSuggest = Record<string, { href: string; label: string; currency: string; karat?: string; unit?: UnitId }>;

const SAVED_KEY = "ga.currency";

/**
 * The two quotes at the top of the dashboard: gold with one-tap karat and unit
 * choices and a currency menu, plus a second metal in the same currency and
 * unit. Every number comes from our Swissquote quote, the same one the tables
 * below use, so the page never shows two prices for the same thing. While the
 * page is open the quote is refreshed every minute (lib/live-quote.ts): the
 * first days after the redesign had a frozen price and shorter visits.
 *
 * Where the page opens in dollars (homepage, karat hubs), the browser's time
 * zone picks the visitor's currency and offers a link to their country page.
 * No redirect: the page stays one cached URL for search engines and the
 * reader decides (Google's advice for locale-adaptive sites).
 */
export type MarketPrice = {
  currency: string;
  prices: Record<string, { sell: number; buy?: number }>;
  sellLabel: string;
  buyLabel: string;
  diffLabel: string;
  worldLabel: string;
  /** Coins the market prices (Jordan's liras, Egypt's gold pound), names already in the page language. */
  coins?: Array<{ name: string; sell: number; buy?: number }>;
  /** Computed by us (parallel dollar, import duty), not a published shop price. */
  estimate: boolean;
  /** "Source: ... · last update: ...", in the page language. */
  sourceLine: string;
  /** The parallel dollar this market prices gold at (Libya, Algeria). */
  usdRate?: number;
  /** The bank rate beside it, for the comparison line (set by PriceDashboard). */
  officialRate?: number;
};


export function DashboardQuotes({
  locale,
  currencyNames,
  currencyFlags,
  metals,
  fx,
  currencies,
  initialCurrency,
  initialUnit,
  initialKarat,
  clock,
  geo,
  countryContext,
  markets,
  table = false,
}: {
  locale: string;
  /** Localised currency names, resolved on the server so SSR and hydration match. */
  currencyNames: Record<string, string>;
  /** Currency → country code for the flag beside the price. */
  currencyFlags: Record<string, string>;
  metals: Record<MetalId, QuoteMetal>;
  fx: Record<string, number>;
  currencies: string[];
  initialCurrency: string;
  initialUnit: UnitId;
  initialKarat: string;
  /** How to print the quote's time: the page's one clock. */
  clock: { intl: string; tz: string; name: string };
  /** Only on pages that open in dollars. */
  geo?: GeoSuggest;
  /** Country pages: whose price this is, its own currency, and other countries'
   *  pages by currency (for the "shown in another currency" line). */
  countryContext?: { name: string; currency: string; others: Record<string, { href: string; name: string }> };
  /** Local market prices by currency (syndicate, bulletin): in that currency
   *  and in grams, that price is the big number and the live world price
   *  becomes the line under it. */
  markets?: Record<string, MarketPrice>;
  /** Homepage: a Roya-style table of every karat (sell / buy) under the price. */
  table?: boolean;
}) {
  const [currency, setCurrency] = useState(initialCurrency);
  const [unit, setUnit] = useState<UnitId>(initialUnit);
  const [karat, setKarat] = useState(initialKarat);
  const [metal, setMetal] = useState<MetalId>("XAG");
  const [here, setHere] = useState<{ href: string; label: string } | null>(null);
  const [synced, setSynced] = useState(false);
  const currencyMenuId = useId();

  useEffect(() => {
    if (!geo) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(SAVED_KEY);
    } catch {
      saved = null;
    }
    let tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    } catch {
      tz = "";
    }
    const g = geo[tz];
    const next = saved && fx[saved] ? saved : g && fx[g.currency] ? g.currency : null;
    // One-time sync from browser-only facts after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (next) setCurrency(next);
    if (g) {
      // Homepage: what people there look up, the gram price of their usual karat.
      // A karat page sends neither, so it keeps the karat it is about.
      if (g.unit) setUnit(g.unit);
      if (g.karat) setKarat(g.karat);
      setHere({ href: g.href, label: g.label });
    }
    setSynced(true);
  }, [geo, fx]);

  // The pre-paint preview (PriceDashboard) showed this same quote; once ours is
  // on screen with the visitor's currency, drop it.
  useEffect(() => {
    if (synced) document.documentElement.removeAttribute("data-geo");
  }, [synced]);

  const chooseCurrency = (c: string) => {
    setCurrency(c);
    track("currency_change", c);
    try {
      localStorage.setItem(SAVED_KEY, c);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  };

  const rate = fx[currency] ?? 1;
  const factor = (purity: number) => (UNIT_GRAMS[unit] / OZ_G) * purity * rate;
  const live = useLiveSnapshot();
  const newGold = useNewerQuote("XAU", metals.XAU?.ts);
  const newOther = useNewerQuote(metal, metals[metal]?.ts);
  const gold = newGold ? { usdOz: newGold.price, ch: newGold.ch, chp: newGold.chp, ts: newGold.ts } : metals.XAU;
  const other = newOther ? { usdOz: newOther.price, ch: newOther.ch, chp: newOther.chp, ts: newOther.ts } : metals[metal];
  const tick = newGold && newGold.dir !== 0 ? (newGold.dir > 0 ? " tick-up" : " tick-down") : "";
  const name = currencyNames[currency] ?? currency;
  const per = `${name} / ${unitLabel(locale, unit)}`;
  const units = Object.keys(UNIT_GRAMS) as UnitId[];
  const upd = gold ? updatedBits(locale, gold.ts, clock, live?.closed ?? false) : null;
  // The market's own price, when the visitor looks at grams in its currency.
  const market = markets?.[currency];
  const local = market && unit === "g" ? market.prices[karat] : undefined;
  const worldFactor = market?.officialRate
    ? (UNIT_GRAMS[unit] / OZ_G) * (KARAT_PURITY[karat] ?? 1) * market.officialRate
    : factor(KARAT_PURITY[karat] ?? 1);

  return (
    <div className="geo-default grid gap-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0">
        {/* Tapping the flag or this line opens the currency menu: visitors try it (Clarity, Dec 2026). */}
        <button
          type="button"
          onClick={() => document.getElementById(currencyMenuId)?.click()}
          className="flex min-h-9 items-center gap-2 text-start text-[13px] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
          aria-label={pick(locale, { en: "Change currency", ar: "تغيير العملة", tr: "Para birimini değiştir", hi: "मुद्रा बदलें" })}
        >
          {currencyFlags[currency] ? <Flag cc={currencyFlags[currency]} name={currencyNames[currency] ?? currency} locale={locale} size={16} /> : null}
          <span>
            {metalLabel(locale, "XAU")} · {karatLabel(locale, karat)} · {per}
          </span>
          <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {local ? (
          <>
            <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
              <span dir="ltr" className="num text-[36px] font-semibold leading-tight text-[var(--color-text)]">
                {fmtPrice(local.sell)}
              </span>
              <span className="text-[13px] font-medium text-[var(--color-text-muted)]">{market!.sellLabel}</span>
            </p>
            {local.buy ? (
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[15px] text-[var(--color-text)]">
                <span className="font-medium">{market!.buyLabel}:</span>
                <span dir="ltr" className="num text-[20px] font-semibold">{fmtPrice(local.buy)}</span>
                <span className="text-[13px] text-[var(--color-text-dim)]">
                  {market!.diffLabel} <span dir="ltr" className="num">{fmtPrice(local.sell - local.buy)}</span>
                </span>
              </p>
            ) : null}
            {gold ? (
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[13px] text-[var(--color-text-dim)]">
                <span>{market!.worldLabel}</span>
                <span key={newGold?.ts ?? 0} dir="ltr" className={`num font-medium text-[var(--color-text-muted)]${tick}`}>
                  {fmtPrice(gold.usdOz * worldFactor)}
                </span>
                <span dir="ltr" className={`num ${trendClass(gold.ch)}`}>({signed(gold.chp)}%)</span>
              </p>
            ) : null}
          </>
        ) : gold ? (
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
            {/* The key restarts the short colour flash on each new quote. */}
            <span key={newGold?.ts ?? 0} dir="ltr" className={`num text-[36px] font-semibold leading-tight text-[var(--color-text)]${tick}`}>
              {fmtPrice(gold.usdOz * factor(KARAT_PURITY[karat] ?? 1))}
            </span>
            <span dir="ltr" className={`num text-[15px] font-medium ${trendClass(gold.ch)}`}>
              {signed(gold.ch * factor(KARAT_PURITY[karat] ?? 1))} ({signed(gold.chp)}%)
            </span>
          </p>
        ) : null}

        {table && gold ? (
          <PriceRows
            locale={locale}
            market={market}
            karat={karat}
            onPick={setKarat}
            worldGram={(k) => (gold.usdOz / OZ_G) * (KARAT_PURITY[k] ?? 1) * rate}
          />
        ) : null}
        {table && market ? (
          <p className={SOURCE_LINE_CLASS}>
            {sourcePieces(market.sourceLine).map((piece, i) => (
              <Fragment key={i}>
                {i ? " " : null}
                <span className="inline-block">{piece}</span>
              </Fragment>
            ))}
          </p>
        ) : null}
        {countryContext && currency !== countryContext.currency ? (
          <div role="note" className="mt-3 border-s-2 border-[var(--color-gold)] bg-[var(--color-bg-card)] px-3 py-2.5 text-[13.5px] leading-6">
            <p className="text-[var(--color-text)]">
              {pick(locale, {
                en: `Shown in ${name}. Local currency in ${countryContext.name}: ${currencyNames[countryContext.currency] ?? countryContext.currency}.`,
                ar: `العملة المعروضة: ${name}. العملة المحلية في ${countryContext.name}: ${currencyNames[countryContext.currency] ?? countryContext.currency}.`,
                tr: `Gösterilen para birimi: ${name}. Yerel para birimi (${countryContext.name}): ${currencyNames[countryContext.currency] ?? countryContext.currency}.`,
                hi: `दिखाई गई मुद्रा: ${name}। स्थानीय मुद्रा (${countryContext.name}): ${currencyNames[countryContext.currency] ?? countryContext.currency}।`,
              })}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => chooseCurrency(countryContext.currency)}
                className="inline-flex min-h-9 items-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 font-medium text-[var(--color-text)] hover:border-[var(--color-gold)]"
              >
                {currencyFlags[countryContext.currency] ? <Flag cc={currencyFlags[countryContext.currency]} name={currencyNames[countryContext.currency] ?? countryContext.currency} locale={locale} size={16} /> : null}
                {pick(locale, {
                  en: "Show in local currency",
                  ar: "عرض بالعملة المحلية",
                  tr: "Yerel para birimiyle göster",
                  hi: "स्थानीय मुद्रा में दिखाएँ",
                })}
              </button>
              {countryContext.others[currency] ? (
                <Link href={countryContext.others[currency].href as never} className="inline-flex min-h-9 items-center font-medium text-[var(--color-gold)] hover:underline">
                  {pick(locale, {
                    en: `Gold price in ${withThe(countryContext.others[currency].name)}`,
                    ar: `سعر الذهب في ${countryContext.others[currency].name}`,
                    tr: `${countryContext.others[currency].name} altın fiyatı`,
                    hi: `${countryContext.others[currency].name} में सोने का भाव`,
                  })}{" "}
                  <Arrow locale={locale} />
                </Link>
              ) : null}
            </p>
          </div>
        ) : null}

        <div className="mt-3 space-y-2">
          <Choice
            label={pick(locale, { en: "Karat", ar: "العيار", tr: "Ayar", hi: "कैरेट" })}
            options={DASH_KARATS.map((k) => ({ value: k, label: k.replace("k", "") }))}
            value={karat}
            onChange={(v) => {
              setKarat(v);
              track("karat_change", v);
            }}
            numeric
          />
          <Choice
            label={pick(locale, { en: "Unit", ar: "الوحدة", tr: "Birim", hi: "इकाई" })}
            options={units.map((u) => ({ value: u, label: unitLabel(locale, u) }))}
            value={unit}
            onChange={(v) => {
              setUnit(v as UnitId);
              track("unit_change", v);
            }}
          />
          <div className="flex items-center gap-3">
            <span className="w-14 shrink-0 text-[12.5px] text-[var(--color-text-dim)]">
              {pick(locale, { en: "Currency", ar: "العملة", tr: "Para", hi: "मुद्रा" })}
            </span>
            <span className="w-64 max-w-full">
              <LuxurySelect
                triggerId={currencyMenuId}
                ariaLabel={pick(locale, { en: "Currency", ar: "العملة", tr: "Para birimi", hi: "मुद्रा" })}
                searchPlaceholder={pick(locale, { en: "Search currency or country code", ar: "ابحث باسم العملة أو رمزها", tr: "Para birimi ara", hi: "मुद्रा खोजें" })}
                value={currency}
                onChange={chooseCurrency}
                options={currencies.map((c) => ({ value: c, label: currencyNames[c] ?? c, hint: c, icon: currencyFlags[c] ? `/flags/${currencyFlags[c].toLowerCase()}.svg` : undefined }))}
              />
            </span>
          </div>
        </div>

        {here ? (
          <p className="mt-3 text-[14px]">
            <Link href={here.href as never} className="font-medium text-[var(--color-gold)] hover:underline">
              {here.label} <Arrow locale={locale} />
            </Link>
          </p>
        ) : (
          // Holds this line's place while the pre-paint preview is up (html[data-geo]),
          // so the box does not grow when the visitor's own line arrives.
          <p className="geo-here-slot mt-3 text-[14px]" aria-hidden="true">{"\u00a0"}</p>
        )}
        {gold ? (
          <p className="mt-2 text-[12px] text-[var(--color-text-dim)]">
            {/* Three small boxes, not one long line: the time changes every minute,
                and Chrome counts each change of the largest text on screen as a
                late "Largest Contentful Paint" (Lighthouse 2026-12-11: LCP 4-6 s on
                phones came from this line). Kept small, the static title stays largest. */}
            <span className="inline-block">{upd?.time}</span>{" "}
            <span className="inline-block">· {upd?.rest}</span>{" "}
            <span className="inline-block">
              ·{" "}
              <Link href="/methodology" className="text-[var(--color-gold)] underline underline-offset-2">
                {pick(locale, { en: "How we calculate prices", ar: "كيف نحسب الأسعار", tr: "Fiyatları nasıl hesaplıyoruz", hi: "हम भाव कैसे निकालते हैं" })}
              </Link>
            </span>
          </p>
        ) : null}
      </div>

      <div className="hidden min-w-0 sm:block">
        <p className="flex items-center gap-2 text-[13px] text-[var(--color-text-dim)]">
          {currencyFlags[currency] ? <Flag cc={currencyFlags[currency]} name={currencyNames[currency] ?? currency} locale={locale} size={16} /> : null}
          <span>
            {metalLabel(locale, metal)} · {per}
          </span>
        </p>
        {other ? (
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
            <span dir="ltr" className="num text-[36px] font-semibold leading-tight text-[var(--color-text)]">
              {other.usdOz * factor(1) < 10 ? fmtNum(other.usdOz * factor(1), 3) : fmtPrice(other.usdOz * factor(1))}
            </span>
            <span dir="ltr" className={`num text-[15px] font-medium ${trendClass(other.ch)}`}>
              {signed(other.ch * factor(1), other.usdOz * factor(1) < 10 ? 3 : 2)} ({signed(other.chp)}%)
            </span>
          </p>
        ) : null}
        <div className="mt-3">
          <Choice
            label={pick(locale, { en: "Metal", ar: "المعدن", tr: "Metal", hi: "धातु" })}
            options={(["XAG", "XPT", "XPD"] as MetalId[]).map((m) => ({ value: m, label: metalLabel(locale, m) }))}
            value={metal}
            onChange={(v) => {
              setMetal(v as MetalId);
              track("metal_change", v);
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** One-tap choice row: plain words, the active one underlined in gold. */
function Choice({
  label,
  options,
  value,
  onChange,
  numeric = false,
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (v: string) => void;
  numeric?: boolean;
}) {
  return (
    <div className="flex items-center gap-3" role="radiogroup" aria-label={label}>
      <span className="w-14 shrink-0 text-[12.5px] text-[var(--color-text-dim)]">{label}</span>
      <span className="flex flex-wrap gap-x-4 gap-y-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`min-h-8 min-w-6 border-b-2 text-[14px] transition-colors ${numeric ? "num" : ""} ${
                on
                  ? "border-[var(--color-gold)] font-semibold text-[var(--color-text)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </span>
    </div>
  );
}

/**
 * Every karat in one table, the way Roya shows Jordan's prices: the shop's
 * selling and buying price per gram where we read the market, else the world
 * price. Tapping a row switches the big number to that karat.
 */
function PriceRows({
  locale,
  market,
  karat,
  onPick,
  worldGram,
}: {
  locale: string;
  market?: MarketPrice;
  karat: string;
  onPick: (k: string) => void;
  worldGram: (k: string) => number;
}) {
  const withBuy = Boolean(market && Object.values(market.prices).some((p) => p.buy !== undefined));
  const heads = priceTableHeads(locale, withBuy);
  const rows: Array<{ key: string; label: string; sell: number; buy?: number; karat?: string }> = [];
  for (const k of DASH_KARATS) {
    const p = market ? market.prices[k] : { sell: worldGram(k) };
    if (p && p.sell > 0) rows.push({ key: k, label: karatLabel(locale, k), sell: p.sell, buy: p.buy, karat: k });
  }
  for (const c of market?.coins ?? []) rows.push({ key: c.name, label: c.name, sell: c.sell, buy: c.buy });
  if (!rows.length) return null;
  const th = "px-2 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  return (
    <table className={PREVIEW_TABLE_CLASS}>
      <thead>
        <tr className="border-b border-[var(--color-border)]">
          {heads.map((h, i) => (
            <th key={h} scope="col" className={`${th} ${i ? "text-right" : "text-start"}`}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr
            key={r.key}
            className={`border-b border-[var(--color-border)] ${r.karat ? "cursor-pointer hover:bg-[var(--color-bg-card)]" : ""} ${r.karat === karat ? "bg-[var(--color-bg-card)]" : ""}`}
            onClick={r.karat ? () => onPick(r.karat!) : undefined}
          >
            <th scope="row" className={`px-2 py-1.5 text-start ${r.karat === karat ? "font-bold" : "font-semibold"} text-[var(--color-text)]`}>{r.label}</th>
            <td dir="ltr" className={`num px-2 py-1.5 text-right ${r.karat === karat ? "font-bold" : ""} text-[var(--color-text)]`}>{fmtPrice(r.sell)}</td>
            {withBuy ? (
              <td dir="ltr" className="num px-2 py-1.5 text-right text-[var(--color-text-muted)]">{r.buy !== undefined ? fmtPrice(r.buy) : "—"}</td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

"use client";

import { Radio, TrendingDown, TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { useLivePrice } from "@/lib/live-quote";
import { HeroSpotSkeleton } from "@/components/skeletons";
import type { FxRates } from "@/lib/fx";
import { localeMeta } from "@/i18n/routing";
import { pick, type LocaleText } from "@/lib/i18n-text";
import { isWeekendQuote, tradeDay } from "@/lib/market-hours";
import type { GoldApiResponse } from "@/lib/goldapi";

/** Final formatted price (the old CountUp tween from 0 is gone; SSR shows the value). */
const money = (n: number, prefix: string) =>
  `${prefix}${(Number.isFinite(n) ? n : 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** The box serves four metals; a fixed "Spot Gold" headed the silver page until 2026-12-27. */
const SPOT_NAME: Record<string, LocaleText> = {
  XAU: { en: "Spot gold", ar: "السعر الفوري للذهب", tr: "Spot altın", hi: "स्पॉट सोना" },
  XAG: { en: "Spot silver", ar: "السعر الفوري للفضة", tr: "Spot gümüş", hi: "स्पॉट चांदी" },
  XPT: { en: "Spot platinum", ar: "السعر الفوري للبلاتين", tr: "Spot platin", hi: "स्पॉट प्लैटिनम" },
  XPD: { en: "Spot palladium", ar: "السعر الفوري للبلاديوم", tr: "Spot paladyum", hi: "स्पॉट पैलेडियम" },
};

const SYMBOL: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
  JOD: "JD ",
  SAR: "SR ",
  AED: "AED ",
  EGP: "EGP ",
};

export function HeroSpot({
  spot,
  displayCurrency,
  fx,
}: {
  spot: GoldApiResponse | null;
  displayCurrency?: string;
  fx?: FxRates;
}) {
  const t = useTranslations("HeroSpot");
  const locale = useLocale();
  const liveWord = pick(locale, { en: "Live", ar: "مباشر", tr: "Canlı", hi: "लाइव" });

  const feed = useLivePrice();

  if (!spot) {
    return <HeroSpotSkeleton />;
  }

  // useLivePrice() is gold: overlay it on gold only, never on the
  // silver/platinum/palladium heroes.
  const live = spot.metal === "XAU" ? feed : { ...feed, xau: null, bid: null, ask: null, high24: null, low24: null, change24: null, changePct24: null, isLive: false };

  // Overlay streaming values when available; fall back to SSR spot snapshot.
  const liveXau = live.xau ?? spot.price;
  const liveBid = live.bid ?? spot.bid;
  const liveAsk = live.ask ?? spot.ask;
  const liveHigh = live.high24 ?? spot.high_price;
  const liveLow = live.low24 ?? spot.low_price;
  const liveCh = live.change24 ?? spot.ch;
  const liveChp = live.changePct24 ?? spot.chp;

  const up = liveCh >= 0;
  const TrendIcon = up ? TrendingUp : TrendingDown;
  const trendColor = up ? "var(--color-up)" : "var(--color-down)";

  const useLocal = Boolean(displayCurrency && displayCurrency !== "USD" && fx);
  const rate = useLocal ? (fx?.[displayCurrency!] as number) ?? 1 : 1;
  const ccy = useLocal ? (displayCurrency as string) : "USD";
  const symbol = SYMBOL[ccy] ?? `${ccy} `;
  const localPrice = liveXau * rate;
  const localCh = liveCh * rate;
  const localPrev = spot.prev_close_price * rate;
  const localBid = liveBid * rate;
  const localAsk = liveAsk * rate;
  const localOpen = spot.open_price * rate;
  const localHigh = liveHigh * rate;
  const localLow = liveLow * rate;
  const localSpread = +(localAsk - localBid).toFixed(3);

  return (
    <div className="hero-spot-bg card-shadow relative overflow-hidden border border-[var(--color-border)] p-6">

      <div className="flex items-start justify-between gap-6">
        <div>
          <div className="text-[12px] font-medium text-[var(--color-text-dim)]">
            {pick(locale, SPOT_NAME[spot.metal] ?? SPOT_NAME.XAU)} · {spot.metal}/USD · {live.isLive ? liveWord : spot.exchange} · {ccy}
            {live.isLive ? (
              <span className="ms-2 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--color-up)]">
                <Radio size={9} aria-hidden />
                {t("streamBadge")}
              </span>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl md:text-5xl">
              {money(localPrice, symbol)}
            </span>
            <div className="text-sm text-[var(--color-text-dim)]">{t("perOz")}</div>
          </div>

          {isWeekendQuote(spot.timestamp) && !live.isLive ? (
            <div className="mt-1 text-xs text-[var(--color-text-dim)]">
              {pick(locale, {
                en: "Last price before the weekend:",
                ar: "آخر سعر قبل عطلة السوق:",
                tr: "Hafta sonu öncesi son fiyat:",
                hi: "सप्ताहांत से पहले का आख़िरी भाव:",
              })}{" "}
              {tradeDay(spot.timestamp).toLocaleDateString(localeMeta(locale).intl, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}
            </div>
          ) : null}

          {useLocal ? (
            <div className="mt-1 text-xs text-[var(--color-text-dim)]">
              ≈ ${liveXau.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </div>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold"
              style={{ color: trendColor, background: `${trendColor}1a` }}
            >
              <TrendIcon size={14} />
              {up ? "+" : ""}
              {localCh.toFixed(2)} ({up ? "+" : ""}
              {liveChp.toFixed(2)}%)
            </span>
            <span className="text-[var(--color-text-dim)]">
              {t("vsPrev", { value: `${symbol}${localPrev.toFixed(2)}` })}
            </span>
          </div>
        </div>

        <div className="hidden text-right md:block">
          <div className="text-[12px] text-[var(--color-text-dim)]">
            {t("bidAsk")}
          </div>
          <div className="mt-1 font-mono text-sm text-[var(--color-text)]">
            {symbol}{localBid.toFixed(2)}{" "}
            <span className="text-[var(--color-text-dim)]">/</span> {symbol}{localAsk.toFixed(2)}
          </div>
          <div className="mt-1 text-[10px] text-[var(--color-text-dim)]">
            {t("spread", { value: `${symbol}${localSpread}` })}
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t("open")} value={localOpen} prefix={symbol} />
        <Stat label={t("high")} value={localHigh} prefix={symbol} accent="var(--color-up)" />
        <Stat label={t("low")} value={localLow} prefix={symbol} accent="var(--color-down)" />
        <Stat label={t("prevClose")} value={localPrev} prefix={symbol} />
      </dl>
    </div>
  );
}

function Stat({
  label,
  value,
  prefix,
  accent,
}: {
  label: string;
  value: number;
  prefix: string;
  accent?: string;
}) {
  return (
    <div className="border-s border-[var(--color-border)] ps-3">
      <dt className="text-[12px] text-[var(--color-text-dim)]">{label}</dt>
      <dd
        className="mt-1 font-mono text-sm font-semibold"
        style={{ color: accent ?? "var(--color-text)" }}
      >
        {money(value, prefix)}
      </dd>
    </div>
  );
}

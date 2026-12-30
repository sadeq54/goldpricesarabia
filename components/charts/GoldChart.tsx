import { isWeekendQuote } from "@/lib/market-hours";
import Image from "next/image";

import { HistoryChart, type ChartRangeView, type ChartSeries } from "@/components/charts/HistoryChart";
import { isRtl, localeMeta } from "@/i18n/routing";
import { getCachedAllHistory, getCachedFxRates, getCachedGoldHistory, getCachedSpot } from "@/lib/cached-fetchers";
import { KARAT_PURITY, OZ_G } from "@/lib/dashboard";
import { closesWithSpot } from "@/lib/history";
import { pick, type LocaleText } from "@/lib/i18n-text";
import { karatLabel } from "@/lib/karat-label";
import { SITE_URL, canonicalPath } from "@/lib/metadata";
import { currencyName } from "@/lib/seo";

export type GoldChartRange = "1m" | "1y" | "5y" | "10y" | "max";

const RANGE_LABEL: Record<GoldChartRange, LocaleText> = {
  "1m": { en: "1 month", ar: "شهر", tr: "1 ay", hi: "1 महीना" },
  "1y": { en: "1 year", ar: "سنة", tr: "1 yıl", hi: "1 साल" },
  "5y": { en: "5 years", ar: "5 سنوات", tr: "5 yıl", hi: "5 साल" },
  "10y": { en: "10 years", ar: "10 سنوات", tr: "10 yıl", hi: "10 साल" },
  max: { en: "since 2000", ar: "منذ 2000", tr: "2000'den beri", hi: "2000 से" },
};

const UNIT_LABEL: Record<"oz" | "g", LocaleText> = {
  g: { en: "per gram", ar: "للجرام", tr: "gram başına", hi: "प्रति ग्राम" },
  oz: { en: "per troy ounce", ar: "للأونصة", tr: "troy ons başına", hi: "प्रति ट्रॉय औंस" },
};

const ATTRIBUTION: LocaleText = {
  en: "Source: Gold Prices Arabia",
  ar: "المصدر: أسعار الذهب العربية",
  tr: "Kaynak: Gold Prices Arabia",
  hi: "स्रोत: Gold Prices Arabia",
};

const EMBED_SUMMARY: LocaleText = {
  en: "Embed this chart on your site (free, with attribution)",
  ar: "تضمين هذا الرسم في موقعك (مجانًا مع ذكر المصدر)",
  tr: "Bu grafiği sitenize ekleyin (ücretsiz, kaynak belirterek)",
  hi: "यह चार्ट अपनी साइट पर लगाएं (मुफ़्त, स्रोत उल्लेख के साथ)",
};

/** Currencies fixed to the dollar: their past prices convert fairly at one rate. */
const DOLLAR_PEGGED = new Set(["USD", "SAR", "AED", "QAR", "BHD", "OMR", "JOD"]);

function chartName(locale: string, cur: string, unitLabel: string): string {
  return pick(locale, {
    en: `Gold price chart in ${cur} ${unitLabel}`,
    ar: `رسم بياني لسعر الذهب بـ${cur} ${unitLabel}`,
    tr: `${cur} cinsinden ${unitLabel} altın fiyat grafiği`,
    hi: `${cur} में ${unitLabel} सोने के भाव का चार्ट`,
  });
}

const day = (iso: string) => Math.round(Date.parse(iso) / 86_400_000);

/**
 * The gold price history chart, drawn on the server and readable by touch
 * (HistoryChart), plus an "embed this chart" snippet with the same chart as a
 * picture (/charts/gold/...), which links back to the page that hosts it.
 *
 * Daily closes for a month and a year, weekly for five and ten years, monthly
 * since 2000, and always the page's spot price as the last point. With `karat`
 * the chart is per gram of that karat, like the price box above it; otherwise
 * per ounce. Currencies that float against the dollar show a month and a year
 * only, and say that past days use today's exchange rate (we have no
 * historical rates).
 */
export async function GoldChart({
  currency,
  locale,
  pagePath,
  range = "1y",
  karat,
  rate: ownRate,
}: {
  currency: string;
  locale: string;
  /** Locale-agnostic path of the hosting page (for the link-back). */
  pagePath: string;
  range?: GoldChartRange;
  karat?: string;
  /** Local currency per dollar, where the market does not use the bank rate (Algeria, Libya). */
  rate?: number;
}) {
  const [fx, spot, oneYear, tenYears, all] = await Promise.all([
    getCachedFxRates(),
    getCachedSpot("XAU"),
    getCachedAllHistory("1y"),
    getCachedAllHistory("10y"),
    getCachedGoldHistory(),
  ]);
  const raw = ownRate ?? (currency === "USD" ? 1 : fx[currency]);
  const rate = typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : null;
  if (!rate || !spot || !(spot.price > 0)) return null;
  const pegged = DOLLAR_PEGGED.has(currency);
  const mul = rate * (karat ? (KARAT_PURITY[karat] ?? 1) / OZ_G : 1);

  type Close = { date: string; close: number };
  const daily = closesWithSpot(oneYear.XAU, spot);
  if (daily.length < 30) return null;
  const today = daily[daily.length - 1];
  // Every fifth trading day, counted back from the newest.
  const weekly = closesWithSpot(tenYears.XAU, spot).filter((_, i, a) => (a.length - 1 - i) % 5 === 0);
  // Month-end closes from the daily series since 2000; the running month is today's point.
  const monthEnds = new Map<string, Close>();
  for (const p of all) {
    const month = p.date.slice(0, 7);
    if (p.close > 0 && month < today.date.slice(0, 7)) monthEnds.set(month, { date: p.date, close: p.close });
  }
  const monthly = [...monthEnds.values(), today];

  const decimals = today.close * mul >= 100_000 ? 0 : 2;
  const toSeries = (pts: Close[], step: ChartSeries["step"]): ChartSeries => ({
    t: pts.map((p) => day(p.date)),
    v: pts.map((p) => +(p.close * mul).toFixed(decimals)),
    step,
  });
  const series: Record<string, ChartSeries> = { d: toSeries(daily, "day") };
  if (pegged) {
    series.w = toSeries(weekly, "day");
    series.m = toSeries(monthly, "month");
  }

  const { intl } = localeMeta(locale);
  const date = (t: number, long: boolean) =>
    new Intl.DateTimeFormat(intl, {
      ...(long ? { month: "short", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" }),
      timeZone: "UTC",
    }).format(new Date(t * 86_400_000));

  const ranges: ChartRangeView[] = [];
  const add = (id: GoldChartRange, src: string, days: number | null) => {
    const s = series[src];
    if (!s || s.t.length < 10) return;
    const end = s.t[s.t.length - 1];
    // The last close on or before the start of the period, like the performance table.
    const from = days === null ? 0 : Math.max(0, s.t.findLastIndex((t) => t <= end - days));
    const t = s.t.slice(from);
    // The series must really reach back that far, or the period label would lie.
    if (t.length < 10 || (days !== null && end - t[0] < days * 0.98)) return;
    const long = t[t.length - 1] - t[0] > 500;
    ranges.push({
      id,
      src,
      from,
      label: pick(locale, RANGE_LABEL[id]),
      x: [t[0], t[Math.round((t.length - 1) / 2)], end].map((v) => date(v, long)),
      lastLabel: `${
        isWeekendQuote(spot.timestamp)
          ? pick(locale, { en: "Last price", ar: "آخر سعر", tr: "Son fiyat", hi: "आख़िरी भाव" })
          : pick(locale, { en: "Now", ar: "الآن", tr: "Şimdi", hi: "अभी" })
      } · ${date(end, false)}`,
    });
  };
  add("1m", "d", 30);
  add("1y", "d", 365);
  add("5y", "w", 1826);
  add("10y", "w", 3652);
  add("max", "m", null);
  if (ranges.length === 0) return null;
  const initial = (ranges.find((r) => r.id === range) ?? ranges[ranges.length - 1]).id as GoldChartRange;

  const cur = currencyName(currency, locale);
  const unitLabel = karat
    ? `${pick(locale, UNIT_LABEL.g)} · ${karatLabel(locale, karat)}`
    : pick(locale, UNIT_LABEL.oz);
  // The reader switches the period, so the caption names none.
  const name = chartName(locale, cur, unitLabel);
  // The picture is per ounce: its route knows no karats.
  const pictureAlt = `${chartName(locale, cur, pick(locale, UNIT_LABEL.oz))}${locale === "ar" ? "، " : ", "}${pick(locale, RANGE_LABEL[initial])}`;
  const src = `/charts/gold/${currency.toLowerCase()}/${initial}?lang=${locale}&unit=oz`;
  const pageUrl = `${SITE_URL}${canonicalPath(locale, pagePath)}`;
  const embed =
    `<a href="${pageUrl}" rel="nofollow noopener"><img src="${SITE_URL}${src}" width="1200" height="630" alt="${pictureAlt}" loading="lazy"></a>\n` +
    `<p style="font:12px sans-serif"><a href="${pageUrl}" rel="nofollow noopener">${pick(locale, ATTRIBUTION)}</a></p>`;

  return (
    <figure className="border border-[var(--color-border)] bg-[var(--color-bg-card)]">
      <HistoryChart
        series={series}
        ranges={ranges}
        initial={initial}
        unitText={`${cur} ${unitLabel}`}
        sinceText={pick(locale, { en: "since |", ar: "منذ |", tr: "| tarihinden beri", hi: "| से" })}
        periodLabel={pick(locale, { en: "Period", ar: "الفترة", tr: "Dönem", hi: "अवधि" })}
        clock={{ intl, tz: "UTC" }}
        rtl={isRtl(locale)}
        decimals={decimals}
        label={name}
        quote={{ mul, ts: spot.timestamp }}
      />
      <figcaption className="border-t border-[var(--color-border)] px-4 py-3 text-xs leading-5 text-[var(--color-text-dim)]">
        {name}.{" "}
        {pick(locale, {
          en: "Past days are COMEX closing prices; the last point is the latest spot price.",
          ar: "الأيام السابقة أسعار إغلاق COMEX، وآخر نقطة هي أحدث سعر فوري.",
          tr: "Geçmiş günler COMEX kapanış fiyatlarıdır; son nokta en güncel spot fiyattır.",
          hi: "पिछले दिन COMEX के बंद भाव हैं; आख़िरी बिंदु सबसे नया स्पॉट भाव है।",
        })}
        {pegged
          ? null
          : ` ${pick(locale, {
              en: "They are converted at today's exchange rate.",
              ar: "وهي محوّلة بسعر صرف اليوم.",
              tr: "Hepsi bugünkü kurla çevrilmiştir.",
              hi: "ये आज की विनिमय दर से बदले गए हैं।",
            })}`}
      </figcaption>
      <details className="border-t border-[var(--color-border)] px-4 py-3 text-xs">
        <summary className="cursor-pointer py-1 font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-gold)]">
          {pick(locale, EMBED_SUMMARY)}
        </summary>
        <Image src={src} alt={pictureAlt} width={1200} height={630} unoptimized loading="lazy" className="mt-2 h-auto w-full max-w-xl" />
        <pre
          dir="ltr"
          className="mt-2 overflow-x-auto whitespace-pre-wrap break-all bg-[var(--color-bg)] p-3 font-mono text-[12px] leading-relaxed text-[var(--color-text-muted)]"
        >
          <code>{embed}</code>
        </pre>
      </details>
    </figure>
  );
}

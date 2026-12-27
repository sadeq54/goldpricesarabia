import { withLocales } from "@/lib/static-params";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { Sparkline } from "@/components/dashboard/Sparkline";
import { StudyLink } from "@/components/StudyLink";
import { Header } from "@/components/Header";
import { TradingViewChart } from "@/components/TradingViewChart";
import { AdSensePlacement } from "@/components/AdSensePlacement";
import { Link } from "@/i18n/navigation";
import { isRtl, localeMeta } from "@/i18n/routing";
import { YEAR_CONTEXT, YEAR_CONTEXT_HEADING } from "@/content/year-context";
import { getCachedGoldHistory, getCachedRouteHistoryYear, getCachedUsdEgp } from "@/lib/cached-fetchers";
import { egyptYear, type EgyptYear } from "@/lib/egypt-gold";
import { FIRST_HISTORY_YEAR, historyYears, latestHistoryYear } from "@/lib/history-years";
import { pick } from "@/lib/i18n-text";
import type { FxPoint, HistoricalPoint, MetalHistory } from "@/lib/history";
import { pointsForYear, yearStats, type YearStats } from "@/lib/year-stats";
import { faqPageSchema } from "@/lib/schemas";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath, SITE_URL } from "@/lib/metadata";

import {
  isoDateLabel,
  monthName,
  monthTableHeaders,
  yearAnswer,
  yearFaqs,
  yearPageText,
  yearStatLabels,
} from "./historical-year.i18n";
import { EgyptAnswer, EgyptTable, loadEgyptYear } from "./egypt";

/** Pages that show the Egyptian-pound section (its text exists in Arabic and English only). */
const showsEgypt = (locale: string) => locale === "ar" || locale === "en";
const noRates = (): Promise<FxPoint[]> => Promise.resolve([]);

/** The daily gold series in the shape the year helpers take. */
const goldHistory = (): Promise<MetalHistory> =>
  getCachedGoldHistory().then((XAU) => ({ XAU, XAG: [], XPT: [], XPD: [] }));

/**
 * Every year that has a page, read from the feed (lib/history-years.ts). No
 * year is typed in here, so January needs no edit. A year that opens between
 * two deploys is rendered on its first visit; which years exist is decided by
 * the proxy (lib/valid-routes.ts).
 */
export async function generateStaticParams() {
  const years = historyYears(latestHistoryYear(await getCachedGoldHistory()));
  return withLocales(years.map((y) => ({ year: String(y) })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  const yearNum = Number(year);
  // Same cached feed the page uses, so this costs nothing extra: the title
  // carries the year's real high/low, which is what these queries ask for.
  let stats: YearStats | null = null;
  let egypt: EgyptYear | null = null;
  try {
    const [hist, rates] = await Promise.all([goldHistory(), showsEgypt(locale) ? getCachedUsdEgp() : noRates()]);
    stats = yearStats(hist, yearNum);
    egypt = rates.length ? egyptYear(hist.XAU, rates, yearNum) : null;
  } catch {
    stats = null; // upstream down → neutral archive title
  }
  const t = yearPageText(locale, year, stats, egypt);
  return withSocial({
    title: t.title,
    description: t.description,
    alternates: buildAlternates(locale, `/historical-gold-prices/${year}`),
    openGraph: buildOpenGraph(locale, `/historical-gold-prices/${year}`),
  });
}

export default async function HistoricalPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  const yearNum = Number(year);
  // The proxy rejects unknown years, but a path with a dot in it skips the
  // proxy: "/2026.0" used to be served as a copy of the 2026 page, and
  // "/2099.rsc" reaches this code. So the page checks again: four digits, and
  // not past the year after the newest open one (the cached value can be a day
  // old on the day a year opens).
  const known =
    /^\d{4}$/.test(year) &&
    yearNum >= FIRST_HISTORY_YEAR &&
    yearNum <= (await getCachedRouteHistoryYear()) + 1;
  if (!known) notFound();
  setRequestLocale(locale);

  const t = yearPageText(locale, year);
  // Hand-written year context (ar/en, tr/hi translated); other locales omit it.
  const yearContext = YEAR_CONTEXT[yearNum];
  const context =
    yearContext && (locale === "ar" || locale === "en" || locale === "tr" || locale === "hi")
      ? yearContext[locale]
      : null;

  // Every year from the same daily series (GC=F since 30 Aug 2000).
  const histPromise = goldHistory();
  const fxPromise = showsEgypt(locale) ? getCachedUsdEgp() : noRates();
  // The newest year the other pages link to (lib/history-years.ts).
  const lastYear = latestHistoryYear((await histPromise).XAU);

  // In the page's language, and only what the page really offers: monthly
  // open/high/low/close in USD per ounce, built from COMEX daily closes.
  const pageUrl = `${SITE_URL}${canonicalPath(locale, `/historical-gold-prices/${year}`)}`;
  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": `${pageUrl}#dataset`,
    inLanguage: locale,
    name: pick(locale, {
      en: `Gold price history ${year}: monthly open, high, low and close`,
      ar: `أسعار الذهب في ${year}: الافتتاح والأعلى والأدنى والإغلاق لكل شهر`,
      tr: `${year} altın fiyatı geçmişi: aylık açılış, en yüksek, en düşük ve kapanış`,
      hi: `${year} सोने के भाव का इतिहास: हर महीने का शुरुआती, उच्चतम, न्यूनतम और समापन भाव`,
    }),
    description: pick(locale, {
      en: `Monthly gold prices for ${year} in US dollars per troy ounce, built from the daily closes of COMEX gold futures (GC=F).`,
      ar: `أسعار الذهب الشهرية لعام ${year} بالدولار الأمريكي للأونصة، محسوبة من أسعار الإغلاق اليومية لعقود الذهب الآجلة في بورصة كومكس (GC=F).`,
      tr: `${year} yılı aylık altın fiyatları, ons başına ABD doları cinsinden; COMEX altın vadeli işlemlerinin (GC=F) günlük kapanışlarından hesaplandı.`,
      hi: `${year} के मासिक सोने के भाव, अमेरिकी डॉलर प्रति ट्रॉय औंस में, COMEX गोल्ड फ्यूचर्स (GC=F) के दैनिक समापन भावों से निकाले गए।`,
    }),
    url: pageUrl,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    temporalCoverage: `${year}-01-01/${year}-12-31`,
    variableMeasured: (["open", "high", "low", "close"] as const).map((k) => ({
      "@type": "PropertyValue",
      name: pick(locale, {
        en: { open: "Open", high: "High", low: "Low", close: "Close" }[k],
        ar: { open: "الافتتاح", high: "الأعلى", low: "الأدنى", close: "الإغلاق" }[k],
        tr: { open: "Açılış", high: "En yüksek", low: "En düşük", close: "Kapanış" }[k],
        hi: { open: "शुरुआती", high: "उच्चतम", low: "न्यूनतम", close: "समापन" }[k],
      }),
      unitText: "USD/oz",
    })),
    measurementTechnique: "COMEX GC=F daily close",
    creator: { "@id": `${SITE_URL}/#org` },
    publisher: { "@id": `${SITE_URL}/#org` },
  };

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <section className="min-w-0 space-y-10">
            <header>
              <Link href="/" className="text-xs text-[var(--color-text-dim)] hover:text-[var(--color-gold)]">
                {isRtl(locale) ? "→" : "←"} Gold Prices Arabia
              </Link>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-[28px]">
                {t.h1}
              </h1>
            </header>

            {/* Primary data rendered inline, not in a Suspense boundary: the layout
                already defers the body, and an inner boundary streamed this after the
                footer, outside <main>. The data is "use cache". */}
            <YearAnswer yearNum={yearNum} promise={histPromise} locale={locale} />

            <EgyptAnswer yearNum={yearNum} promise={histPromise} fx={fxPromise} locale={locale} />

            <YearStats yearNum={yearNum} promise={histPromise} locale={locale} />

            <YearChart yearNum={yearNum} promise={histPromise} locale={locale} />

            {context ? (
              <section aria-labelledby="year-context-heading" className="space-y-2">
                <h2 id="year-context-heading" className="text-[18px] font-semibold text-[var(--color-text)]">
                  {pick(locale, YEAR_CONTEXT_HEADING).replace("{year}", String(yearNum))}
                </h2>
                <p className="max-w-3xl text-[15px] leading-[1.85] text-[var(--color-text-muted)]">{context}</p>
              </section>
            ) : null}

            <StudyLink locale={locale} study="holding" />

            <TradingViewChart />

            <AdSensePlacement name="inContent" />

            <MonthlyTable yearNum={yearNum} promise={histPromise} locale={locale} />

            <EgyptTable yearNum={yearNum} promise={histPromise} fx={fxPromise} locale={locale} />

            <div className="flex flex-wrap gap-x-4 gap-y-1 max-md:gap-y-4 text-[14px]" dir="ltr">
              {historyYears(lastYear).filter((y) => y !== yearNum).map((y) => (
                <Link
                  key={y}
                  href={`/historical-gold-prices/${y}`}
                  className="num text-[var(--color-gold)] hover:underline"
                >
                  {y}
                </Link>
              ))}
            </div>

            <YearFaq yearNum={yearNum} promise={histPromise} fx={fxPromise} locale={locale} year={year} />
          </section>
        </div>
      </main>
    </>
  );
}

/**
 * Opening answer paragraph. The year pages rank for answer-shaped queries
 * ("كم كان سعر الذهب 2024", "اعلى سعر للذهب في 2026"), so the page states the
 * numbers in a single liftable sentence before any table.
 */
async function YearAnswer({
  yearNum,
  promise,
  locale,
}: {
  yearNum: number;
  promise: Promise<MetalHistory>;
  locale: string;
}) {
  const stats = yearStats(await promise, yearNum);
  if (!stats) return null;
  return (
    <p className="text-base leading-relaxed text-[var(--color-text-muted)]">
      {yearAnswer(locale, stats)}
    </p>
  );
}

/** Per-year FAQ + FAQPage schema, mirroring the ranked questions. */
async function YearFaq({
  yearNum,
  promise,
  fx,
  locale,
  year,
}: {
  yearNum: number;
  promise: Promise<MetalHistory>;
  fx: Promise<FxPoint[]>;
  locale: string;
  year: string;
}) {
  const stats = yearStats(await promise, yearNum);
  if (!stats) return null;
  const faqs = yearFaqs(locale, stats, await loadEgyptYear(promise, fx, yearNum));
  const schema = {
    ...faqPageSchema(`/historical-gold-prices/${year}`, faqs, locale),
    "@id": `${SITE_URL}/historical-gold-prices/${year}#year-faq`,
  };
  return (
    <section aria-labelledby="year-faq-heading" className="max-w-3xl">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <h2 id="year-faq-heading" className="mb-4 text-lg font-semibold text-[var(--color-text)]">
        {pick(locale, {
          en: `Questions about the gold price in ${yearNum}`,
          ar: `أسئلة عن سعر الذهب في ${yearNum}`,
          tr: `${yearNum} altın fiyatı hakkında sorular`,
          hi: `${yearNum} में सोने के भाव पर सवाल`,
        })}
      </h2>
      <dl className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="text-sm font-semibold text-[var(--color-text)]">{f.q}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

async function YearStats({
  yearNum,
  promise,
  locale,
}: {
  yearNum: number;
  promise: Promise<MetalHistory>;
  locale: string;
}) {
  const hist = await promise;
  const points = pointsForYear(hist, yearNum);
  if (points.length === 0) return <NoData yearNum={yearNum} locale={locale} />;

  const closes = points.map((p) => p.close);
  const high = Math.max(...points.map((p) => p.high));
  const low = Math.min(...points.map((p) => p.low));
  const avg = closes.reduce((a, b) => a + b, 0) / closes.length;
  const open = points[0].open;
  const close = points[points.length - 1].close;
  const yoyPct = ((close - open) / open) * 100;
  const up = yoyPct >= 0;

  const labels = yearStatLabels(locale);
  const hiPoint = points.reduce((m, p) => (p.high > m.high ? p : m), points[0]);
  const loPoint = points.reduce((m, p) => (p.low < m.low ? p : m), points[0]);
  // The series begins on 30 Aug 2000, so that year is not a full one.
  const startsLate = points[0].date.slice(5, 7) !== "01";

  return (
    <section
      aria-labelledby="stats-heading"
      className="border-t border-[var(--color-border)] pt-5"
    >
      <h2 id="stats-heading" className="mb-4 text-lg font-semibold text-[var(--color-text)]">
        XAU/USD · {yearNum}
        <span className="ms-2 text-xs font-normal text-[var(--color-text-dim)]">
          ({points.length} {labels.points})
        </span>
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label={labels.open} value={`$${open.toFixed(2)}`} />
        <Stat label={labels.close} value={`$${close.toFixed(2)}`} />
        <Stat label={labels.high} value={`$${high.toFixed(2)}`} accent="var(--color-up)" sub={isoDateLabel(locale, hiPoint.date)} />
        <Stat label={labels.low} value={`$${low.toFixed(2)}`} accent="var(--color-down)" sub={isoDateLabel(locale, loPoint.date)} />
        <Stat label={labels.avg} value={`$${avg.toFixed(2)}`} />
        <Stat
          label={labels.yoy}
          value={`${up ? "+" : ""}${yoyPct.toFixed(2)}%`}
          accent={up ? "var(--color-up)" : "var(--color-down)"}
        />
      </dl>
      {startsLate ? (
        <p className="mt-3 text-[13px] text-[var(--color-text-dim)]">
          {pick(locale, {
            en: `Our data for ${yearNum} starts on ${isoDateLabel(locale, points[0].date)}.`,
            ar: `تبدأ بياناتنا لعام ${yearNum} من ${isoDateLabel(locale, points[0].date)}.`,
            tr: `${yearNum} verilerimiz ${isoDateLabel(locale, points[0].date)} tarihinde başlar.`,
            hi: `${yearNum} का हमारा डेटा ${isoDateLabel(locale, points[0].date)} से शुरू होता है।`,
          })}
        </p>
      ) : null}
    </section>
  );
}

/**
 * The year as a line: daily closes, readable by touch. People search for
 * "رسم بياني لسعر الذهب 2026" and the page had no chart of its own year.
 */
async function YearChart({
  yearNum,
  promise,
  locale,
}: {
  yearNum: number;
  promise: Promise<MetalHistory>;
  locale: string;
}) {
  const points = pointsForYear(await promise, yearNum);
  if (points.length < 20) return null;
  const { intl } = localeMeta(locale);
  const day = (iso: string) => Math.round(Date.parse(iso) / 86_400_000);
  const short = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", timeZone: "UTC" });
  const at = (f: number) => points[Math.round(f * (points.length - 1))];
  const hi = points.reduce((m, p) => (p.high > m.high ? p : m), points[0]);
  const lo = points.reduce((m, p) => (p.low < m.low ? p : m), points[0]);
  const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const heading = pick(locale, {
    en: `Gold price chart ${yearNum}`,
    ar: `الرسم البياني لسعر الذهب في ${yearNum}`,
    tr: `${yearNum} altın fiyat grafiği`,
    hi: `${yearNum} में सोने के भाव का चार्ट`,
  });
  return (
    <section aria-labelledby="year-chart-heading" className="border-t border-[var(--color-border)] pt-5">
      <h2 id="year-chart-heading" className="mb-4 text-lg font-semibold text-[var(--color-text)]">
        {heading}
      </h2>
      <figure className="border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 pb-3 pt-4 sm:px-4">
        <Sparkline
          values={points.map((p) => p.close)}
          times={points.map((p) => day(p.date))}
          step="day"
          clock={{ intl, tz: "UTC" }}
          rtl={isRtl(locale)}
          xLabels={[0, 0.5, 1].map((f) => short.format(new Date(`${at(f).date}T12:00:00Z`)))}
          height={230}
          label={heading}
        />
        <figcaption className="mt-3 text-[13px] leading-6 text-[var(--color-text-dim)]">
          {pick(locale, {
            en: `Daily closing price of the COMEX gold future, in US dollars per ounce. Highest price traded: $${money(hi.high)} on ${isoDateLabel(locale, hi.date)}. Lowest: $${money(lo.low)} on ${isoDateLabel(locale, lo.date)}.`,
            ar: `سعر الإغلاق اليومي لعقد الذهب الآجل في COMEX بالدولار للأونصة. أعلى سعر تداول: ${money(hi.high)}$ في ${isoDateLabel(locale, hi.date)}. وأدنى سعر: ${money(lo.low)}$ في ${isoDateLabel(locale, lo.date)}.`,
            tr: `COMEX altın vadeli kontratının günlük kapanış fiyatı, ons başına ABD doları. İşlem gören en yüksek fiyat: ${isoDateLabel(locale, hi.date)} tarihinde ${money(hi.high)} $. En düşük: ${isoDateLabel(locale, lo.date)} tarihinde ${money(lo.low)} $.`,
            hi: `COMEX गोल्ड फ्यूचर का दैनिक बंद भाव, अमेरिकी डॉलर प्रति औंस में। सबसे ऊँचा कारोबारी भाव: $${money(hi.high)}, ${isoDateLabel(locale, hi.date)} को। सबसे निचला: $${money(lo.low)}, ${isoDateLabel(locale, lo.date)} को।`,
          })}
        </figcaption>
      </figure>
    </section>
  );
}

async function MonthlyTable({
  yearNum,
  promise,
  locale,
}: {
  yearNum: number;
  promise: Promise<MetalHistory>;
  locale: string;
}) {
  const hist = await promise;
  const points = pointsForYear(hist, yearNum);
  if (points.length === 0) return null;

  const byMonth = new Map<number, HistoricalPoint[]>();
  for (const p of points) {
    const monthIdx = Number(p.date.slice(5, 7)) - 1;
    const arr = byMonth.get(monthIdx) ?? [];
    arr.push(p);
    byMonth.set(monthIdx, arr);
  }

  const headers = monthTableHeaders(locale);
  const heading = yearPageText(locale, yearNum).monthlyHeading;

  const rows = Array.from(byMonth.entries())
    .sort(([a], [b]) => a - b)
    .map(([monthIdx, pts]) => {
      const open = pts[0].open;
      const close = pts[pts.length - 1].close;
      const high = Math.max(...pts.map((p) => p.high));
      const low = Math.min(...pts.map((p) => p.low));
      const changePct = ((close - open) / open) * 100;
      return { monthIdx, open, close, high, low, changePct };
    });

  return (
    <section
      aria-labelledby="monthly-heading"
      className="border-t border-[var(--color-border)] pt-5"
    >
      <h2
        id="monthly-heading"
        className="mb-4 text-lg font-semibold text-[var(--color-text)]"
      >
        {heading}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-left">
              <th className="py-2 text-start text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.month}
              </th>
              <th className="py-2 text-right text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.open}
              </th>
              <th className="py-2 text-right text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.high}
              </th>
              <th className="py-2 text-right text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.low}
              </th>
              <th className="py-2 text-right text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.close}
              </th>
              <th className="py-2 text-right text-[12px] font-medium text-[var(--color-text-dim)]">
                {headers.change}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const up = r.changePct >= 0;
              const color = up ? "var(--color-up)" : "var(--color-down)";
              return (
                <tr
                  key={r.monthIdx}
                  className="border-b border-[var(--color-border)] last:border-b-0"
                >
                  <td className="py-3 font-semibold text-[var(--color-text)]">
                    {monthName(locale, r.monthIdx)}
                  </td>
                  <td className="py-3 text-right font-mono text-[var(--color-text)]">
                    ${r.open.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono text-[var(--color-up)]">
                    ${r.high.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono text-[var(--color-down)]">
                    ${r.low.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono text-[var(--color-text)]">
                    ${r.close.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono font-semibold" style={{ color }}>
                    {up ? "+" : ""}
                    {r.changePct.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  accent,
  sub,
}: {
  label: string;
  value: string;
  accent?: string;
  /** A second line under the value (the date of a high or low). */
  sub?: string;
}) {
  return (
    <div className="border-s border-[var(--color-border)] ps-3">
      <dt className="text-[12px] text-[var(--color-text-dim)]">
        {label}
      </dt>
      <dd
        className="mt-1 font-mono text-sm font-semibold"
        style={{ color: accent ?? "var(--color-text)" }}
      >
        {value}
      </dd>
      {sub ? <dd className="mt-0.5 text-[12px] text-[var(--color-text-dim)]">{sub}</dd> : null}
    </div>
  );
}

function NoData({ yearNum, locale }: { yearNum: number; locale: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-card)] p-8 text-center">
      <p className="text-sm text-[var(--color-text-muted)]">{yearPageText(locale, yearNum).noData}</p>
    </div>
  );
}

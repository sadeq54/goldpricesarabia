import { Sparkline } from "@/components/dashboard/Sparkline";
import { Link } from "@/i18n/navigation";
import { isRtl, localeMeta } from "@/i18n/routing";
import type { HistoricalPoint } from "@/lib/history";
import { FIRST_HISTORY_YEAR, latestHistoryYear } from "@/lib/history-years";
import { pick } from "@/lib/i18n-text";
import { canonicalPath, SITE_URL } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";
import { dateLabel, fmtNum } from "@/lib/seo";

/**
 * Answers for what people type before they land on the history hub (Search
 * Console, 28 days to 2026-12-25): "رسم بياني لسعر الذهب 2026" (1,886
 * impressions, position 8.6, 0.85% CTR), "سعر الذهب سنة 2000" (257),
 * "اعلى سعر وصل له الذهب", "اسعار الذهب من 2020 الى 2026". The hub had one
 * heading and no chart of the year itself. Each question is a heading and its
 * answer is the first sentence under it. Every figure comes from the same
 * daily COMEX series as the table. Arabic and English only.
 */
export const showsHubAnswers = (locale: string) => locale === "ar" || locale === "en";

const valid = (p: HistoricalPoint) => Number.isFinite(p.close) && p.close > 0;
const hi = (p: HistoricalPoint) => p.high || p.close;
const lo = (p: HistoricalPoint) => p.low || p.close;
const usd = (n: number) => fmtNum(n);
const day = (locale: string, iso: string) => dateLabel(locale, new Date(`${iso}T12:00:00Z`));

function yearPoints(points: HistoricalPoint[], year: number) {
  return points.filter((p) => valid(p) && p.date.startsWith(`${year}-`));
}

function extremes(pts: HistoricalPoint[]) {
  const top = pts.reduce((m, p) => (hi(p) > hi(m) ? p : m), pts[0]);
  const bottom = pts.reduce((m, p) => (lo(p) < lo(m) ? p : m), pts[0]);
  return { top, bottom };
}

/** The newest year as its own chart, with the numbers first. */
export function YearNowChart({ locale, points }: { locale: string; points: HistoricalPoint[] }) {
  if (!showsHubAnswers(locale)) return null;
  const year = latestHistoryYear(points);
  const pts = yearPoints(points, year);
  if (pts.length < 20) return null;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const open = first.open > 0 ? first.open : first.close;
  const change = ((last.close - open) / open) * 100;
  const { top, bottom } = extremes(pts);
  const pct = `${Math.abs(change).toFixed(1)}%`;
  const heading = pick(locale, { en: `Gold price chart ${year}`, ar: `رسم بياني لسعر الذهب ${year}` });
  const { intl } = localeMeta(locale);
  const short = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", timeZone: "UTC" });
  const at = (f: number) => pts[Math.round(f * (pts.length - 1))];

  return (
    <section aria-labelledby="year-now-heading" className="mt-10 max-w-3xl space-y-3">
      <h2 id="year-now-heading" className="text-xl font-semibold text-[var(--color-text)]">
        {heading}
      </h2>
      <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
        {pick(locale, {
          en: `Gold opened ${year} at $${usd(open)} an ounce and last closed at $${usd(last.close)} on ${day(locale, last.date)}, ${change >= 0 ? "up" : "down"} ${pct} for the year. Its highest price in ${year} was $${usd(hi(top))} on ${day(locale, top.date)}, and its lowest $${usd(lo(bottom))} on ${day(locale, bottom.date)}.`,
          ar: `بدأ الذهب عام ${year} عند ${usd(open)} دولار للأونصة، وآخر إغلاق له ${usd(last.close)} دولار يوم ${day(locale, last.date)}، أي ${change >= 0 ? "بارتفاع" : "بانخفاض"} ${pct} منذ بداية السنة. وأعلى سعر له في ${year} كان ${usd(hi(top))} دولار يوم ${day(locale, top.date)}، وأدنى سعر ${usd(lo(bottom))} دولار يوم ${day(locale, bottom.date)}.`,
        })}
      </p>
      <figure className="border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 pb-3 pt-4 sm:px-4">
        <Sparkline
          values={pts.map((p) => p.close)}
          times={pts.map((p) => Math.round(Date.parse(p.date) / 86_400_000))}
          step="day"
          clock={{ intl, tz: "UTC" }}
          rtl={isRtl(locale)}
          xLabels={[0, 0.5, 1].map((f) => short.format(new Date(`${at(f).date}T12:00:00Z`)))}
          height={200}
          label={heading}
        />
        <figcaption className="mt-3 text-[13px] leading-6 text-[var(--color-text-dim)]">
          {pick(locale, {
            en: "Daily closing price of the COMEX gold future, in US dollars per ounce.",
            ar: "سعر الإغلاق اليومي لعقد الذهب الآجل في COMEX بالدولار للأونصة.",
          })}{" "}
          <Link href={`/historical-gold-prices/${year}` as never} className="text-[var(--color-gold)] hover:underline">
            {pick(locale, { en: `${year} month by month`, ar: `${year} بالتفصيل شهرًا بشهر` })}
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}

/** Three questions people ask about the history, answered from the series. */
export function HubQuestions({ locale, points }: { locale: string; points: HistoricalPoint[] }) {
  if (!showsHubAnswers(locale)) return null;
  const all = points.filter(valid);
  if (all.length < 100) return null;
  const last = all[all.length - 1];
  const lastYear = latestHistoryYear(points);
  const { top } = extremes(all);

  const y2000 = yearPoints(all, FIRST_HISTORY_YEAR);
  const before2020 = all.filter((p) => p.date < "2020-01-01");
  const from2020 = before2020.length ? before2020[before2020.length - 1].close : 0;
  const rise2020 = from2020 > 0 ? ((last.close - from2020) / from2020) * 100 : null;

  const faqs: { q: string; a: string; href?: string; link?: string }[] = [
    {
      q: pick(locale, { en: "What is the highest price gold has reached?", ar: "ما أعلى سعر وصل له الذهب؟" }),
      a: pick(locale, {
        en: `The highest price gold has traded at since ${FIRST_HISTORY_YEAR} is $${usd(hi(top))} an ounce, on ${day(locale, top.date)}. Its last close was $${usd(last.close)}, on ${day(locale, last.date)}.`,
        ar: `أعلى سعر تداول للذهب منذ ${FIRST_HISTORY_YEAR} هو ${usd(hi(top))} دولار للأونصة، يوم ${day(locale, top.date)}. وآخر إغلاق له ${usd(last.close)} دولار يوم ${day(locale, last.date)}.`,
      }),
      href: `/historical-gold-prices/${top.date.slice(0, 4)}`,
      link: pick(locale, { en: `Gold in ${top.date.slice(0, 4)}`, ar: `الذهب في ${top.date.slice(0, 4)}` }),
    },
  ];
  if (y2000.length > 5) {
    const { top: t0, bottom: b0 } = extremes(y2000);
    faqs.push({
      q: pick(locale, { en: `What was the gold price in ${FIRST_HISTORY_YEAR}?`, ar: `كم كان سعر الذهب سنة ${FIRST_HISTORY_YEAR}؟` }),
      a: pick(locale, {
        en: `Gold ended ${FIRST_HISTORY_YEAR} at $${usd(y2000[y2000.length - 1].close)} an ounce. Our daily data starts on ${day(locale, y2000[0].date)}; from then to the end of the year it moved between $${usd(lo(b0))} and $${usd(hi(t0))}.`,
        ar: `أنهى الذهب عام ${FIRST_HISTORY_YEAR} عند ${usd(y2000[y2000.length - 1].close)} دولار للأونصة. وتبدأ بياناتنا اليومية يوم ${day(locale, y2000[0].date)}، ومنه حتى نهاية السنة تحرك السعر بين ${usd(lo(b0))} و${usd(hi(t0))} دولار.`,
      }),
      href: `/historical-gold-prices/${FIRST_HISTORY_YEAR}`,
      link: pick(locale, { en: `Gold in ${FIRST_HISTORY_YEAR}`, ar: `الذهب في ${FIRST_HISTORY_YEAR}` }),
    });
  }
  if (rise2020 !== null) {
    faqs.push({
      q: pick(locale, {
        en: `How much has gold risen from 2020 to ${lastYear}?`,
        ar: `كم ارتفع سعر الذهب من 2020 إلى ${lastYear}؟`,
      }),
      a: pick(locale, {
        en: `Gold closed 2019 at $${usd(from2020)} an ounce. Its last close was $${usd(last.close)}, on ${day(locale, last.date)}: ${rise2020 >= 0 ? "up" : "down"} ${Math.abs(rise2020).toFixed(1)}% since the start of 2020.`,
        ar: `أغلق الذهب نهاية 2019 عند ${usd(from2020)} دولار للأونصة، وآخر إغلاق له ${usd(last.close)} دولار يوم ${day(locale, last.date)}، أي ${rise2020 >= 0 ? "ارتفع" : "انخفض"} ${Math.abs(rise2020).toFixed(1)}% منذ بداية 2020.`,
      }),
      href: "/historical-gold-prices/2020",
      link: pick(locale, { en: "Gold in 2020", ar: "الذهب في 2020" }),
    });
  }

  const path = canonicalPath(locale, "/historical-gold-prices");
  const schema = {
    ...faqPageSchema(path, faqs.map(({ q, a }) => ({ q, a })), locale),
    "@id": `${SITE_URL}${path}#hub-faq`,
  };

  return (
    <section aria-labelledby="hub-questions" className="mt-10 max-w-3xl space-y-5">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <h2 id="hub-questions" className="text-xl font-semibold text-[var(--color-text)]">
        {pick(locale, { en: "Quick answers about gold price history", ar: "إجابات سريعة عن تاريخ سعر الذهب" })}
      </h2>
      {faqs.map((f) => (
        <div key={f.q} className="space-y-1">
          <h3 className="text-[16px] font-semibold text-[var(--color-text)]">{f.q}</h3>
          <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
            {f.a}{" "}
            {f.href ? (
              <Link href={f.href as never} className="text-[var(--color-gold)] hover:underline">
                {f.link}
              </Link>
            ) : null}
          </p>
        </div>
      ))}
    </section>
  );
}

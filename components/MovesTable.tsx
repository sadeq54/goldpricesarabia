import { pick, type LocaleText } from "@/lib/i18n-text";
import { biggestDays, moves, yearRange, type Close, type Period } from "@/lib/price-moves";
import { dateLabel, fmtNum } from "@/lib/seo";

const PERIOD: Record<Period, LocaleText> = {
  "1w": { en: "1 week", ar: "أسبوع", tr: "1 hafta", hi: "1 हफ़्ता" },
  "1m": { en: "1 month", ar: "شهر", tr: "1 ay", hi: "1 महीना" },
  "3m": { en: "3 months", ar: "3 أشهر", tr: "3 ay", hi: "3 महीने" },
  "6m": { en: "6 months", ar: "6 أشهر", tr: "6 ay", hi: "6 महीने" },
  "1y": { en: "1 year", ar: "سنة", tr: "1 yıl", hi: "1 साल" },
  "5y": { en: "5 years", ar: "5 سنوات", tr: "5 yıl", hi: "5 साल" },
  "10y": { en: "10 years", ar: "10 سنوات", tr: "10 yıl", hi: "10 साल" },
};
export const periodLabel = (locale: string, period: Period) => pick(locale, PERIOD[period]);

/** "+4.2%", kept left-to-right inside Arabic text. */
export const signedPct = (v: number) => `\u2066${v > 0 ? "+" : ""}${v.toFixed(1)}%\u2069`;
export const pctColor = (v: number) => ({ color: v >= 0 ? "var(--color-up)" : "var(--color-down)" });

const usd = (locale: string, v: number) =>
  pick(locale, { en: `$${fmtNum(v)}`, ar: `${fmtNum(v)} دولار`, tr: `${fmtNum(v)} dolar`, hi: `$${fmtNum(v)}` });

export const TH = "px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
export const TD = "num px-3 py-2 text-right text-sm";
export const TABLE = "w-full border-collapse border border-[var(--color-border)] bg-[var(--color-bg-card)]";

/**
 * How a metal's price moved, from daily closes: a table by period, the year's
 * highest and lowest close and, if asked, its largest one-day moves.
 */
export function MovesTable({
  id,
  locale,
  heading,
  points: all,
  periods,
  days = 0,
  openDay,
}: {
  id: string;
  locale: string;
  heading: string;
  points: readonly Close[];
  periods: readonly Period[];
  days?: number;
  /** Date (UTC, ISO) of the live quote on the page. */
  openDay?: string;
}) {
  // The day of the page's own quote is still trading: its bar is not a close yet.
  const points = all.filter((p) => !openDay || p.date < openDay);
  const last = points[points.length - 1];
  const range = yearRange(points);
  const rows = moves(points, periods);
  if (!last || !range || !rows.length) return null;
  const on = (p: Close) => dateLabel(locale, new Date(`${p.date}T12:00:00Z`));
  const big = days ? biggestDays(points, days) : [];
  return (
    <section aria-labelledby={id} className="max-w-3xl space-y-3">
      <h2 id={id} className="text-xl font-semibold text-[var(--color-text)]">{heading}</h2>
      <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
        {pick(locale, {
          en: `The last close was ${usd(locale, last.close)} an ounce on ${on(last)}. Over the last 12 months the highest close was ${usd(locale, range.high.close)} (${on(range.high)}) and the lowest ${usd(locale, range.low.close)} (${on(range.low)}).`,
          ar: `آخر إغلاق ${usd(locale, last.close)} للأونصة في ${on(last)}. أعلى إغلاق خلال آخر 12 شهرًا كان ${usd(locale, range.high.close)} (${on(range.high)})، وأدنى إغلاق ${usd(locale, range.low.close)} (${on(range.low)}).`,
          tr: `Son kapanış ${on(last)} tarihinde ons başına ${usd(locale, last.close)}. Son 12 ayın en yüksek kapanışı ${usd(locale, range.high.close)} (${on(range.high)}), en düşüğü ${usd(locale, range.low.close)} (${on(range.low)}).`,
          hi: `आख़िरी बंद भाव ${on(last)} को ${usd(locale, last.close)} प्रति औंस था। पिछले 12 महीनों में सबसे ऊँचा बंद भाव ${usd(locale, range.high.close)} (${on(range.high)}) और सबसे नीचा ${usd(locale, range.low.close)} (${on(range.low)}) रहा।`,
        })}
      </p>
      <table className={TABLE}>
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Since", ar: "منذ", tr: "Süre", hi: "अवधि" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Close then ($/oz)", ar: "الإغلاق حينها ($ للأونصة)", tr: "O günkü kapanış ($/ons)", hi: "तब का बंद भाव ($/औंस)" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Change", ar: "التغيّر", tr: "Değişim", hi: "बदलाव" })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((r) => (
            <tr key={r.period}>
              <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">
                {periodLabel(locale, r.period)}
                <span className="block text-[12px] font-normal text-[var(--color-text-dim)]">{on(r.then)}</span>
              </th>
              <td dir="ltr" className={`${TD} text-[var(--color-text)]`}>{fmtNum(r.then.close)}</td>
              <td dir="ltr" className={`${TD} font-semibold`} style={pctColor(r.pct)}>{signedPct(r.pct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {big.length ? (
        <>
          <h3 className="pt-2 text-base font-semibold text-[var(--color-text)]">
            {pick(locale, {
              en: "The largest one-day moves of the last 12 months",
              ar: "أكبر حركات في يوم واحد خلال آخر 12 شهرًا",
              tr: "Son 12 ayın en büyük günlük hareketleri",
              hi: "पिछले 12 महीनों के सबसे बड़े एक दिन के बदलाव",
            })}
          </h3>
          <table className={TABLE}>
            <thead className="border-b border-[var(--color-border)]">
              <tr>
                <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Day", ar: "اليوم", tr: "Gün", hi: "दिन" })}</th>
                <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Close ($/oz)", ar: "الإغلاق ($ للأونصة)", tr: "Kapanış ($/ons)", hi: "बंद भाव ($/औंस)" })}</th>
                <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Change", ar: "التغيّر", tr: "Değişim", hi: "बदलाव" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {big.map((d) => (
                <tr key={d.date}>
                  <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">{on(d)}</th>
                  <td dir="ltr" className={`${TD} text-[var(--color-text)]`}>{fmtNum(d.close)}</td>
                  <td dir="ltr" className={`${TD} font-semibold`} style={pctColor(d.pct)}>{signedPct(d.pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {pick(locale, {
          en: "From daily closes of the COMEX future (Yahoo Finance), which differ slightly from the spot price.",
          ar: "محسوبة من أسعار الإغلاق اليومية لعقود COMEX الآجلة (Yahoo Finance)، وهي تختلف قليلًا عن السعر الفوري.",
          tr: "COMEX vadeli işleminin günlük kapanışlarından hesaplanmıştır (Yahoo Finance); spot fiyattan biraz farklıdır.",
          hi: "COMEX वायदा के रोज़ाना बंद भाव से (Yahoo Finance), जो स्पॉट भाव से थोड़ा अलग होते हैं।",
        })}
      </p>
    </section>
  );
}

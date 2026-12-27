import { TABLE, TD, TH } from "@/components/MovesTable";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/i18n-text";
import type { Close, RatioHistory } from "@/lib/price-moves";
import { dateLabel, fmtNum } from "@/lib/seo";

/** The ratio by year since 2000, and where today's stands against the average. */
export function RatioYears({ locale, history, now }: { locale: string; history: RatioHistory | null; now: number | null }) {
  if (!history) return null;
  const n = (v: number) => fmtNum(v, 1);
  const on = (iso: string) => dateLabel(locale, new Date(`${iso}T12:00:00Z`));
  const day = (p: Close) => on(p.date);
  const { high, low, average, days, since } = history;
  const count = days.toLocaleString("en-US");
  const above = now !== null && now >= average;
  return (
    <section aria-labelledby="ratio-years" className="max-w-3xl space-y-3">
      <h2 id="ratio-years" className="text-xl font-semibold text-[var(--color-text)]">
        {pick(locale, {
          en: "The gold/silver ratio by year since 2000",
          ar: "نسبة الذهب إلى الفضة حسب السنة منذ 2000",
          tr: "2000'den bu yana yıllara göre altın/gümüş oranı",
          hi: "साल के अनुसार सोना/चांदी अनुपात, 2000 से अब तक",
        })}
      </h2>
      <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
        {pick(locale, {
          en: `Over ${count} trading days since ${on(since)}, one ounce of gold bought ${n(average)} ounces of silver on average. The highest daily close was ${n(high.close)} (${day(high)}) and the lowest ${n(low.close)} (${day(low)}).`,
          ar: `خلال ${count} يوم تداول منذ ${on(since)} اشترت أونصة الذهب ${n(average)} أونصة فضة في المتوسط. أعلى نسبة عند الإغلاق كانت ${n(high.close)} (${day(high)})، وأدناها ${n(low.close)} (${day(low)}).`,
          tr: `${on(since)} tarihinden bu yana ${count} işlem gününde bir ons altın ortalama ${n(average)} ons gümüş aldı. En yüksek günlük kapanış ${n(high.close)} (${day(high)}), en düşük ${n(low.close)} (${day(low)}).`,
          hi: `${on(since)} से अब तक ${count} कारोबारी दिनों में एक औंस सोने से औसतन ${n(average)} औंस चांदी आई। सबसे ऊँचा दैनिक बंद अनुपात ${n(high.close)} (${day(high)}) और सबसे नीचा ${n(low.close)} (${day(low)}) रहा।`,
        })}
        {now !== null ? (
          <>
            {" "}
            {pick(locale, {
              en: `Today's ${n(now)} is ${above ? "above" : "below"} that average.`,
              ar: `ونسبة اليوم ${n(now)}، أي ${above ? "أعلى" : "أقل"} من هذا المتوسط.`,
              tr: `Bugünkü ${n(now)}, bu ortalamanın ${above ? "üzerinde" : "altında"}.`,
              hi: `आज का ${n(now)} इस औसत से ${above ? "ऊपर" : "नीचे"} है।`,
            })}
          </>
        ) : null}
      </p>
      <table className={TABLE}>
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Year", ar: "السنة", tr: "Yıl", hi: "साल" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Average", ar: "المتوسط", tr: "Ortalama", hi: "औसत" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Highest", ar: "الأعلى", tr: "En yüksek", hi: "सबसे ऊँचा" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Lowest", ar: "الأدنى", tr: "En düşük", hi: "सबसे नीचा" })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {history.years.map((y) => (
            <tr key={y.year}>
              <th scope="row" className="px-3 py-2 text-start text-sm font-semibold">
                <Link href={`/historical-gold-prices/${y.year}`} className="num text-[var(--color-gold)] hover:underline">{y.year}</Link>
              </th>
              <td dir="ltr" className={`${TD} font-semibold text-[var(--color-text)]`}>{n(y.average)}</td>
              <td dir="ltr" className={`${TD} text-[var(--color-text-muted)]`}>{n(y.high.close)}</td>
              <td dir="ltr" className={`${TD} text-[var(--color-text-muted)]`}>{n(y.low.close)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {pick(locale, {
          en: "From the daily closes of the COMEX gold and silver futures (Yahoo Finance), on days both traded.",
          ar: "محسوبة من أسعار الإغلاق اليومية لعقود الذهب والفضة الآجلة في COMEX (Yahoo Finance)، في الأيام التي تداول فيها الاثنان.",
          tr: "COMEX altın ve gümüş vadeli işlemlerinin günlük kapanışlarından (Yahoo Finance), ikisinin de işlem gördüğü günler için.",
          hi: "COMEX सोने और चांदी के वायदा के रोज़ाना बंद भाव से (Yahoo Finance), जिन दिनों दोनों का कारोबार हुआ।",
        })}
      </p>
    </section>
  );
}

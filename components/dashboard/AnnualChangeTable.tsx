import { getCachedAllHistory } from "@/lib/cached-fetchers";
import { annualChanges, fmtNum, signed, trendClass } from "@/lib/dashboard";
import { pick } from "@/lib/i18n-text";
import { Link } from "@/i18n/navigation";

/**
 * Gold's change in each calendar year (first open to last close of the COMEX
 * daily series, this year to today's spot), newest first. USD only: there is no
 * historical FX data to convert old prices fairly.
 */
export async function AnnualChangeTable({ locale, spot, fromYear = 2006 }: { locale: string; spot?: number; fromYear?: number }) {
  const history = await getCachedAllHistory("max");
  const rows = annualChanges(history.XAU, fromYear, spot);
  if (rows.length < 3) return null;
  return (
    <section aria-labelledby="annual-change-heading">
      <div className="sec-head">
        <h2 id="annual-change-heading">
          {pick(locale, { en: "Gold price change by year (USD)", ar: "تغيّر سعر الذهب في كل سنة (بالدولار)", tr: "Yıllara göre altın fiyatı değişimi (USD)", hi: "हर साल सोने के भाव में बदलाव (USD)" })}
        </h2>
        <Link href="/historical-gold-prices" className="more-link">
          {pick(locale, { en: "Price history", ar: "سجل الأسعار", tr: "Fiyat geçmişi", hi: "भाव का इतिहास" })}
        </Link>
      </div>
      <table className="dtable">
        <thead>
          <tr>
            <th>{pick(locale, { en: "Year", ar: "السنة", tr: "Yıl", hi: "साल" })}</th>
            <th>{pick(locale, { en: "Open", ar: "الافتتاح", tr: "Açılış", hi: "शुरुआत" })}</th>
            <th>{pick(locale, { en: "Close", ar: "الإغلاق", tr: "Kapanış", hi: "समापन" })}</th>
            <th>{pick(locale, { en: "Change", ar: "التغيّر", tr: "Değişim", hi: "बदलाव" })}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.year}>
              <td>
                <Link href={`/historical-gold-prices/${r.year}` as never}>{r.year}</Link>
              </td>
              <td className="n num" dir="ltr">{fmtNum(r.open)}</td>
              <td className="n num" dir="ltr">{fmtNum(r.close)}</td>
              <td className={`n num ${trendClass(r.pct)}`} dir="ltr">{signed(r.pct, 1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

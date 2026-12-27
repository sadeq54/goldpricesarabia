import { pctColor, signedPct, TABLE, TD, TH } from "@/components/MovesTable";
import { Link } from "@/i18n/navigation";
import type { MetalsBundle } from "@/lib/goldapi";
import type { MetalHistory } from "@/lib/history";
import { pick } from "@/lib/i18n-text";
import { moves } from "@/lib/price-moves";
import { fmtNum, OZ_G } from "@/lib/seo";

const METALS = ["XAU", "XAG", "XPT", "XPD"] as const;
const PAGE = { XAU: "/spot-gold", XAG: "/precious-metals/silver", XPT: "/precious-metals/platinum", XPD: "/precious-metals/palladium" };
const NAME = {
  XAU: { en: "Gold", ar: "الذهب", tr: "Altın", hi: "सोना" },
  XAG: { en: "Silver", ar: "الفضة", tr: "Gümüş", hi: "चांदी" },
  XPT: { en: "Platinum", ar: "البلاتين", tr: "Platin", hi: "प्लैटिनम" },
  XPD: { en: "Palladium", ar: "البلاديوم", tr: "Paladyum", hi: "पैलेडियम" },
};

/** Gold, silver, platinum and palladium in one table: ounce, gram, one year, against gold. */
export function MetalsCompared({ locale, metals, history }: { locale: string; metals: MetalsBundle; history: MetalHistory }) {
  const gold = metals.XAU?.price ?? 0;
  const rows = METALS.flatMap((id) => {
    const price = metals[id]?.price ?? 0;
    if (!(price > 0)) return [];
    const year = moves(history[id], ["1y"])[0]?.pct;
    return [{ id, price, year, perGold: gold > 0 ? gold / price : null }];
  });
  if (rows.length < 2) return null;
  return (
    <section aria-labelledby="metals-compared" className="max-w-3xl space-y-3">
      <h2 id="metals-compared" className="text-xl font-semibold text-[var(--color-text)]">
        {pick(locale, { en: "The four metals side by side", ar: "المعادن الأربعة في جدول واحد", tr: "Dört metal yan yana", hi: "चारों धातुएँ एक तालिका में" })}
      </h2>
      <table className={TABLE}>
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Metal", ar: "المعدن", tr: "Metal", hi: "धातु" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Ounce ($)", ar: "الأونصة ($)", tr: "Ons ($)", hi: "औंस ($)" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Gram ($)", ar: "الجرام ($)", tr: "Gram ($)", hi: "ग्राम ($)" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "1 year", ar: "خلال سنة", tr: "1 yıl", hi: "1 साल" })}</th>
            <th scope="col" className={`${TH} hidden text-right sm:table-cell`}>{pick(locale, { en: "Ounces for 1 oz of gold", ar: "أونصات مقابل أونصة ذهب", tr: "1 ons altına karşılık ons", hi: "1 औंस सोने के बदले औंस" })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="px-3 py-2 text-start text-sm font-semibold">
                <Link href={PAGE[r.id]} className="inline-flex min-h-6 items-center text-[var(--color-gold)] hover:underline">{pick(locale, NAME[r.id])}</Link>
              </th>
              <td dir="ltr" className={`${TD} font-semibold text-[var(--color-text)]`}>{fmtNum(r.price)}</td>
              <td dir="ltr" className={`${TD} text-[var(--color-text)]`}>{fmtNum(r.price / OZ_G)}</td>
              <td dir="ltr" className={`${TD} font-semibold`} style={r.year === undefined ? undefined : pctColor(r.year)}>{r.year === undefined ? "—" : signedPct(r.year)}</td>
              <td dir="ltr" className={`${TD} hidden text-[var(--color-text-muted)] sm:table-cell`}>{r.perGold ? fmtNum(r.perGold, r.perGold < 10 ? 2 : 1) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {pick(locale, {
          en: "Prices are Swissquote spot quotes. The one-year change compares daily closes of each metal's future (Yahoo Finance).",
          ar: "الأسعار فورية من Swissquote. والتغيّر خلال سنة يقارن أسعار الإغلاق اليومية لعقود كل معدن الآجلة (Yahoo Finance).",
          tr: "Fiyatlar Swissquote spot fiyatlarıdır. Bir yıllık değişim, her metalin vadeli işleminin günlük kapanışlarını karşılaştırır (Yahoo Finance).",
          hi: "भाव Swissquote के स्पॉट भाव हैं। एक साल का बदलाव हर धातु के वायदा के रोज़ाना बंद भाव की तुलना है (Yahoo Finance)।",
        })}
      </p>
    </section>
  );
}

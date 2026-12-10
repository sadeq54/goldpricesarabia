import { egyptYear, type EgyptYear } from "@/lib/egypt-gold";
import type { FxPoint, MetalHistory } from "@/lib/history";
import { fmtNum } from "@/lib/seo";

import { egyptAnswer, egyptTableText, monthName } from "./historical-year.i18n";

/**
 * The year in Egyptian pounds (Arabic and English pages only). Egypt brings
 * most of the Arabic year pages' impressions, and its searches ask for pounds:
 * "سعر الذهب 2020 في مصر". See lib/egypt-gold.ts for how the numbers are made.
 */
type Props = { yearNum: number; promise: Promise<MetalHistory>; fx: Promise<FxPoint[]>; locale: string };

export async function loadEgyptYear(promise: Promise<MetalHistory>, fx: Promise<FxPoint[]>, yearNum: number): Promise<EgyptYear | null> {
  const [hist, rates] = await Promise.all([promise, fx]);
  return rates.length ? egyptYear(hist.XAU, rates, yearNum) : null;
}

const egp = (n: number) => fmtNum(n, n < 100 ? 1 : 0);

export async function EgyptAnswer({ yearNum, promise, fx, locale }: Props) {
  const data = await loadEgyptYear(promise, fx, yearNum);
  if (!data) return null;
  return <p className="text-base leading-relaxed text-[var(--color-text-muted)]">{egyptAnswer(locale, data)}</p>;
}

export async function EgyptTable({ yearNum, promise, fx, locale }: Props) {
  const data = await loadEgyptYear(promise, fx, yearNum);
  if (!data) return null;
  const t = egyptTableText(locale, data.year);
  return (
    <section aria-labelledby="egypt-heading" className="border-t border-[var(--color-border)] pt-5">
      <h2 id="egypt-heading" className="mb-4 text-lg font-semibold text-[var(--color-text)]">
        {t.heading}
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)]">
            <th className="py-2 text-start text-[12px] font-medium text-[var(--color-text-dim)]">{t.month}</th>
            <th className="py-2 text-end text-[12px] font-medium text-[var(--color-text-dim)]">{t.k21}</th>
            <th className="py-2 text-end text-[12px] font-medium text-[var(--color-text-dim)]">{t.k24}</th>
            <th className="py-2 text-end text-[12px] font-medium text-[var(--color-text-dim)]">{t.rate}</th>
          </tr>
        </thead>
        <tbody>
          {data.months.map((m) => (
            <tr key={m.monthIdx} className="border-b border-[var(--color-border)] last:border-b-0">
              <td className="py-3 font-semibold text-[var(--color-text)]">{monthName(locale, m.monthIdx)}</td>
              <td className="num py-3 text-end font-mono text-[var(--color-text)]">{egp(m.g21)}</td>
              <td className="num py-3 text-end font-mono text-[var(--color-text)]">{egp(m.g24)}</td>
              <td className="num py-3 text-end font-mono text-[var(--color-text-muted)]">{fmtNum(m.usdEgp, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-[var(--color-text-dim)]">{t.note}</p>
    </section>
  );
}

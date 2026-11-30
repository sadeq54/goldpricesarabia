import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/i18n-text";

const KARATS = ["24k", "22k", "21k", "18k", "14k"] as const;
const PURITY: Record<string, string> = {
  "24k": "99.9%",
  "22k": "91.7%",
  "21k": "87.5%",
  "18k": "75%",
  "14k": "58.3%",
};

/**
 * Sibling-karat switcher with a "luxury" treatment: brushed-gold gradient
 * borders, soft outer glow on hover, large display-weight karat numerals,
 * and a metallic-gradient active state. Optional 5th button links to the
 * historical OHLC year page when historicalHref is supplied.
 *
 *   <KaratSwitcher
 *     current="21k"
 *     basePath="/saudi-arabia/gold-price"
 *     locale={locale}
 *     historicalHref="/historical-gold-prices/2026"
 *   />
 */
export function KaratSwitcher({
  current,
  basePath,
  locale,
  historicalHref,
  karats = KARATS,
}: {
  current: string;
  basePath: string;
  locale: string;
  historicalHref?: string;
  /** Karats that have their own page here (a country's 21K page prices the rest). */
  karats?: readonly string[];
}) {
  // One karat page (most countries since the 2026-10 merge): a big card holding
  // only "this page" + a history tile is noise — history is in the header/footer.
  if (karats.length < 2) return null;
  const heading = pick(locale, {
    en: "Browse by Karat",
    ar: "تصفّح حسب العيار",
    fr: "Parcourir par carat",
    tr: "Ayara göre göz atın",
    ur: "قیراط کے لحاظ سے دیکھیں",
    hi: "कैरेट के अनुसार देखें",
  });
  const historicalLabel = pick(locale, {
    en: "Historical",
    ar: "السجل",
    fr: "Historique",
    tr: "Geçmiş",
    ur: "تاریخ",
    hi: "इतिहास",
  });
  const historicalSubLabel = pick(locale, {
    en: "OHLC by year",
    ar: "بيانات تاريخية",
    fr: "OHLC par année",
    tr: "Yıllık OHLC",
    ur: "سالانہ OHLC",
    hi: "वर्षवार OHLC",
  });
  const purityLabel = pick(locale, {
    en: "purity",
    ar: "نقاء",
    fr: "pureté",
    tr: "saflık",
    ur: "خلوص",
    hi: "शुद्धता",
  });
  return (
    <nav aria-labelledby="karat-switcher-heading" className="text-[14px]">
      <h2 id="karat-switcher-heading" className="mb-1.5 text-[15px] font-semibold text-[var(--color-text)]">
        {heading}
      </h2>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {karats.map((k) => {
          const n = k.replace("k", "");
          const label = pick(locale, { en: `${n}K`, ar: `عيار ${n}`, fr: `${n} carats`, tr: `${n} ayar`, ur: `${n} قیراط`, hi: `${n} कैरेट` });
          return (
            <li key={k}>
              {k === current ? (
                <span className="font-semibold text-[var(--color-text)]" aria-current="page">
                  {label} <span className="num text-[12px] text-[var(--color-text-dim)]">{PURITY[k]} {purityLabel}</span>
                </span>
              ) : (
                <Link href={`${basePath}/${k}` as never} className="text-[var(--color-gold)] hover:underline">
                  {label} <span className="num text-[12px] text-[var(--color-text-dim)]">{PURITY[k]}</span>
                </Link>
              )}
            </li>
          );
        })}
        {historicalHref ? (
          <li>
            <Link href={historicalHref as never} className="text-[var(--color-gold)] hover:underline">
              {historicalLabel} <span className="text-[12px] text-[var(--color-text-dim)]">{historicalSubLabel}</span>
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}

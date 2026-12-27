import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { pick } from "@/lib/i18n-text";
import { fmtNum, fxDate, latestDate, OZ_G, priceDay, spotDate, titleDateLabel } from "@/lib/seo";

/**
 * "10 جرام ذهب عيار 21 كم سعره" and its many weight/karat variants carry most of
 * the calculator's ~16,600 impressions a month (Search Console, 28 days to
 * 2026-12-25), at 0.2% CTR: the page had a tool but no printed answer. This
 * section answers the most common one in its first sentence and prints the
 * usual weights in a table a crawler can read. Text exists in Arabic and
 * English only, so the section is shown on those two locales.
 */
export const showsWeightPrices = (locale: string) => locale === "ar" || locale === "en";

const KARATS = [
  { key: "24k", field: "price_gram_24k", n: 24 },
  { key: "22k", field: "price_gram_22k", n: 22 },
  { key: "21k", field: "price_gram_21k", n: 21 },
  { key: "18k", field: "price_gram_18k", n: 18 },
] as const;

const WEIGHTS = [1, 5, 10, 20, 50, 100, OZ_G, 1000];

const rate = (fx: FxRates | null | undefined, code: string): number => {
  const r = fx?.[code];
  return typeof r === "number" && r > 0 ? r : 0;
};

/** 10 g of 21K in USD, SAR and EGP, or null when the spot feed is down. */
function tenGrams21(spot: GoldApiResponse | null | undefined, fx: FxRates | null | undefined) {
  const g = spot?.price_gram_21k ?? 0;
  if (!(g > 0)) return null;
  const usd = g * 10;
  return { usd, sar: usd * rate(fx, "SAR"), egp: usd * rate(fx, "EGP") };
}

/** Title and description with today's 10 g 21K figure (ar/en); null elsewhere or when the feed is down. */
export function calcSeoText(
  locale: string,
  spot: GoldApiResponse | null | undefined,
  fx: FxRates | null | undefined,
): { title: string; description: string } | null {
  if (!showsWeightPrices(locale)) return null;
  const ten = tenGrams21(spot, fx);
  const d = spotDate(spot);
  if (!ten || !d) return null;
  const usd = fmtNum(ten.usd);
  const g24 = fmtNum(spot?.price_gram_24k ?? 0);
  const date = titleDateLabel(locale, latestDate(d, fxDate(fx)) ?? d);
  return {
    title: pick(locale, {
      en: `Gold Calculator: 10 Grams of 21K = $${usd} Today | ${date}`,
      ar: `حاسبة الذهب: سعر 10 جرام عيار 21 اليوم ${usd} دولار | ${date}`,
    }),
    description: pick(locale, {
      en: `Price any gold weight in any karat and currency. Today 10 g of 21K = $${usd} and 1 g of 24K = $${g24}. Table from 1 gram to 1 kilogram.`,
      ar: `احسب سعر أي وزن من الذهب بأي عيار وعملة. اليوم 10 جرام عيار 21 = ${usd} دولار، وجرام عيار 24 = ${g24} دولار. جدول بالأوزان من جرام إلى كيلو.`,
    }),
  };
}

function weightLabel(locale: string, w: number): string {
  if (w === OZ_G) return pick(locale, { en: "1 ounce (31.1 g)", ar: "1 أونصة (31.1 جرام)" });
  if (w === 1000) return pick(locale, { en: "1 kilogram", ar: "1 كيلوجرام" });
  return pick(locale, { en: w === 1 ? "1 gram" : `${w} grams`, ar: `${w} جرام` });
}

export function WeightPrices({
  locale,
  spot,
  fx,
}: {
  locale: string;
  spot: GoldApiResponse | null | undefined;
  fx: FxRates | null | undefined;
}) {
  if (!showsWeightPrices(locale)) return null;
  const ten = tenGrams21(spot, fx);
  const d = spotDate(spot);
  if (!ten || !d || !spot) return null;
  const when = priceDay(locale, spot);
  const sar = ten.sar > 0 ? fmtNum(ten.sar) : null;
  const egp = ten.egp > 0 ? fmtNum(ten.egp) : null;
  const local =
    sar && egp
      ? pick(locale, {
          en: `, about ${sar} Saudi riyals or ${egp} Egyptian pounds`,
          ar: `، أي نحو ${sar} ريال سعودي أو ${egp} جنيه مصري`,
        })
      : "";
  const th = "px-3 py-2.5 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  const td = "num px-3 py-2.5 text-right text-sm";

  return (
    <section aria-labelledby="weight-prices-heading" className="max-w-3xl space-y-4">
      <h2 id="weight-prices-heading" className="text-xl font-semibold text-[var(--color-text)]">
        {pick(locale, {
          en: "How much are 10 grams of 21K gold today?",
          ar: "كم سعر 10 جرام ذهب عيار 21 اليوم؟",
        })}
      </h2>
      <p className="text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
        {pick(locale, {
          en: `10 grams of 21K gold are worth $${fmtNum(ten.usd)} today${local}. That is the value of the metal only: shops add a making charge and tax. Price: ${when}.`,
          ar: `سعر 10 جرامات من الذهب عيار 21 اليوم ${fmtNum(ten.usd)} دولار أمريكي${local}. هذه قيمة الذهب نفسه فقط، ويضيف المحل المصنعية والضريبة. السعر: ${when}.`,
        })}
      </p>
      <div className="overflow-x-auto border border-[var(--color-border)] bg-[var(--color-bg-card)]">
        <table className="w-full border-collapse">
          <caption className="px-3 pt-3 text-start text-[13px] font-semibold text-[var(--color-text)]">
            {pick(locale, {
              en: "Gold price by weight and karat today, in US dollars",
              ar: "سعر الذهب حسب الوزن والعيار اليوم بالدولار الأمريكي",
            })}
          </caption>
          <thead className="border-b border-[var(--color-border)]">
            <tr>
              <th scope="col" className={`${th} text-start`}>
                {pick(locale, { en: "Weight", ar: "الوزن" })}
              </th>
              {KARATS.map((k) => (
                <th
                  key={k.key}
                  scope="col"
                  className={`${th} text-right ${k.key === "22k" ? "hidden md:table-cell" : ""}`}
                >
                  {pick(locale, { en: `${k.n}K`, ar: `عيار ${k.n}` })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {WEIGHTS.map((w) => (
              <tr key={w}>
                <th scope="row" className="px-3 py-2.5 text-start text-sm font-semibold text-[var(--color-text)]">
                  {weightLabel(locale, w)}
                </th>
                {KARATS.map((k) => {
                  const v = (spot[k.field] ?? 0) * w;
                  return (
                    <td
                      key={k.key}
                      dir="ltr"
                      className={`${td} ${k.key === "21k" ? "font-bold text-[var(--color-text)]" : "text-[var(--color-text-muted)]"} ${k.key === "22k" ? "hidden md:table-cell" : ""}`}
                    >
                      ${fmtNum(v, v >= 10_000 ? 0 : 2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[13px] text-[var(--color-text-dim)]">
        {pick(locale, {
          en: "For any weight in your own currency, use the calculator above.",
          ar: "لسعر أي وزن بعملة بلدك استخدم الحاسبة في أعلى الصفحة.",
        })}
      </p>
    </section>
  );
}

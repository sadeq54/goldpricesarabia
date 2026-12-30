import { Flag } from "@/components/Flag";
import { TABLE, TD, TH } from "@/components/MovesTable";
import { Link } from "@/i18n/navigation";
import { COUNTRY_BY_SLUG, countryName } from "@/lib/countries";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { pick, type LocaleText } from "@/lib/i18n-text";
import { fmtNum, OZ_G, priceDay } from "@/lib/seo";

import type { MetalSlug } from "./faq.i18n";

type OtherMetal = Exclude<MetalSlug, "gold">;
export const isOtherMetal = (m: MetalSlug): m is OtherMetal => m !== "gold";

/** The metal inside a sentence: "سعر الفضة", "gümüş fiyatı", "चांदी का भाव". */
const NAME: Record<OtherMetal, LocaleText> = {
  silver: { en: "silver", ar: "الفضة", tr: "gümüş", hi: "चांदी" },
  platinum: { en: "platinum", ar: "البلاتين", tr: "platin", hi: "प्लैटिनम" },
  palladium: { en: "palladium", ar: "البلاديوم", tr: "paladyum", hi: "पैलेडियम" },
};

/** What jewellery in this metal is usually made of. */
const ALLOY: Record<OtherMetal, { mark: string; purity: number; note: LocaleText }> = {
  silver: {
    mark: "925",
    purity: 0.925,
    note: {
      en: "Most silver jewellery is marked 925, which means 92.5% silver.",
      ar: "أغلب مشغولات الفضة مختومة 925، أي 92.5% فضة.",
      tr: "Gümüş takıların çoğu 925 damgalıdır, yani %92,5 gümüştür.",
      hi: "ज़्यादातर चांदी के गहनों पर 925 लिखा होता है, यानी 92.5% चांदी।",
    },
  },
  platinum: {
    mark: "950",
    purity: 0.95,
    note: {
      en: "Platinum jewellery is usually marked 950, which means 95% platinum.",
      ar: "مشغولات البلاتين مختومة 950 غالبًا، أي 95% بلاتين.",
      tr: "Platin takılar genellikle 950 damgalıdır, yani %95 platindir.",
      hi: "प्लैटिनम के गहनों पर आमतौर पर 950 लिखा होता है, यानी 95% प्लैटिनम।",
    },
  },
  palladium: {
    mark: "950",
    purity: 0.95,
    note: {
      en: "Palladium jewellery is usually marked 950, which means 95% palladium.",
      ar: "مشغولات البلاديوم مختومة 950 غالبًا، أي 95% بلاديوم.",
      tr: "Paladyum takılar genellikle 950 damgalıdır, yani %95 paladyumdur.",
      hi: "पैलेडियम के गहनों पर आमतौर पर 950 लिखा होता है, यानी 95% पैलेडियम।",
    },
  },
};

export function metalHeadings(metal: OtherMetal, locale: string) {
  const n = pick(locale, NAME[metal]);
  return {
    countries: pick(locale, {
      en: `Price of ${n} per gram today, by country`,
      ar: `سعر جرام ${n} اليوم حسب البلد`,
      tr: `Ülkelere göre bugünkü ${n} gram fiyatı`,
      hi: `देश के अनुसार आज ${n} का प्रति ग्राम भाव`,
    }),
    moves: pick(locale, {
      en: `How the ${n} price has moved`,
      ar: `كيف تحرّك سعر ${n}`,
      tr: `${n.charAt(0).toUpperCase()}${n.slice(1)} fiyatı nasıl değişti`,
      hi: `${n} का भाव कैसे बदला`,
    }),
  };
}

/** Markets that price metal at the published exchange rate, our main readers first. */
const COUNTRIES = [
  "saudi-arabia", "uae", "egypt", "jordan", "kuwait", "qatar", "bahrain", "morocco",
  "tunisia", "turkey", "india", "pakistan", "uk", "europe", "usa",
];

/** A gram of silver is under half a Kuwaiti dinar: small amounts keep three decimals. */
const num = (v: number) => fmtNum(v, v < 10 ? 3 : v < 1000 ? 2 : 0);

/** The metal per gram, in jewellery alloy and per kilo, in fifteen currencies. */
export function MetalPrices({
  metal,
  locale,
  spot,
  gold,
  fx,
}: {
  metal: OtherMetal;
  locale: string;
  spot: GoldApiResponse | null;
  gold: GoldApiResponse | null;
  fx: FxRates;
}) {
  if (!spot || !(spot.price > 0)) return null;
  const n = pick(locale, NAME[metal]);
  const alloy = ALLOY[metal];
  const gramUsd = spot.price / OZ_G;
  const rows = COUNTRIES.flatMap((slug) => {
    const c = COUNTRY_BY_SLUG[slug];
    const rate = c?.currency === "USD" ? 1 : Number(fx[c?.currency ?? ""]);
    return c && rate > 0 ? [{ c, gram: gramUsd * rate }] : [];
  });
  const perGold = gold && gold.price > 0 ? gold.price / spot.price : null;
  const ounces = perGold ? fmtNum(perGold, perGold < 10 ? 2 : 1) : null;
  return (
    <section aria-labelledby="metal-countries" className="max-w-3xl space-y-3">
      <h2 id="metal-countries" className="text-xl font-semibold text-[var(--color-text)]">
        {metalHeadings(metal, locale).countries}
      </h2>
      <table className={TABLE}>
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Country", ar: "البلد", tr: "Ülke", hi: "देश" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Pure, 1 g", ar: "خالص، 1 جرام", tr: "Saf, 1 g", hi: "शुद्ध, 1 ग्राम" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: `${alloy.mark}, 1 g`, ar: `عيار ${alloy.mark}، 1 جرام`, tr: `${alloy.mark}, 1 g`, hi: `${alloy.mark}, 1 ग्राम` })}</th>
            <th scope="col" className={`${TH} hidden text-right sm:table-cell`}>{pick(locale, { en: "Pure, 1 kg", ar: "خالص، 1 كيلو", tr: "Saf, 1 kg", hi: "शुद्ध, 1 किलो" })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map(({ c, gram }) => (
            <tr key={c.slug}>
              <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">
                <Flag cc={c.cc} name={countryName(c, locale)} locale={locale} size={12} className="me-1.5" />
                {countryName(c, locale)} <span className="text-[12px] font-normal text-[var(--color-text-dim)]">{c.currency}</span>
              </th>
              <td dir="ltr" className={`${TD} font-semibold text-[var(--color-text)]`}>{num(gram)}</td>
              <td dir="ltr" className={`${TD} text-[var(--color-text)]`}>{num(gram * alloy.purity)}</td>
              <td dir="ltr" className={`${TD} hidden text-[var(--color-text-muted)] sm:table-cell`}>{num(gram * 1000)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {pick(locale, {
          en: `World price (${priceDay(locale, spot)}) at the daily exchange rate, before the making charge and the shop's margin.`,
          ar: `السعر العالمي (${priceDay(locale, spot)}) بسعر الصرف اليومي، قبل المصنعية وهامش المحل.`,
          tr: `Günlük kurla dünya fiyatı (${priceDay(locale, spot)}); işçilik ve kuyumcu payı hariç.`,
          hi: `रोज़ की विनिमय दर पर विश्व भाव (${priceDay(locale, spot)}), बनवाई और दुकान के मार्जिन से पहले।`,
        })}{" "}
        {pick(locale, alloy.note)}
      </p>
      {ounces ? (
        <p className="text-sm text-[var(--color-text-muted)]">
          {pick(locale, {
            en: `One ounce of gold costs as much as ${ounces} ounces of ${n} today.`,
            ar: `أونصة الذهب تساوي اليوم ${ounces} أونصة من ${n}.`,
            tr: `Bugün bir ons altın, ${ounces} ons ${n} ediyor.`,
            hi: `आज एक औंस सोना ${ounces} औंस ${n} के बराबर है।`,
          })}{" "}
          {metal === "silver" ? (
            <Link href="/gold-silver-ratio" className="text-[var(--color-gold)] underline underline-offset-2">
              {pick(locale, { en: "The ratio since 2000", ar: "النسبة منذ عام 2000", tr: "2000'den bu yana oran", hi: "2000 से अब तक का अनुपात" })}
            </Link>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}

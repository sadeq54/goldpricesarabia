import { pick, withThe } from "@/lib/i18n-text";

/** The karat each market's jewellers mostly sell (lib/content/buy-gold-editorial.ts). */
export const MAIN_KARAT: Record<string, "18k" | "21k" | "22k"> = {
  "saudi-arabia": "21k",
  uae: "22k",
  egypt: "21k",
  morocco: "18k",
};

type Vars = { country: string; karat: string; currency: string; gram: string; bar10: string };

/**
 * The page ranks for "gold price morocco" (4,589 impressions in 90 days, 0.3%
 * clicked), so the title carries the price those searchers came for.
 */
export function buyGoldMeta(locale: string, v: Vars): { title: string; description: string } {
  const k = v.karat.replace(/k$/i, "");
  return {
    title: pick(locale, {
      en: `Buy Gold in ${withThe(v.country)}: Price Today ${v.currency} ${v.gram} per Gram (${k}K)`,
      ar: `شراء الذهب في ${v.country}: سعر الجرام اليوم ${v.gram} ${v.currency} (عيار ${k})`,
    }),
    description: pick(locale, {
      en: `Gold in ${withThe(v.country)} today: ${k}K costs ${v.currency} ${v.gram} per gram and the gold in a 10 g bar is worth ${v.currency} ${v.bar10}. Bars, coins, and what to check before you buy.`,
      ar: `الذهب في ${v.country} اليوم: جرام عيار ${k} بـ${v.gram} ${v.currency}، وقيمة سبيكة 10 جرام ${v.bar10} ${v.currency}. أسعار السبائك والعملات وما تتحقق منه قبل الشراء.`,
    }),
  };
}

export function bullionText(locale: string, country: string, day: string) {
  return {
    heading: pick(locale, {
      en: `Gold bar and coin values in ${withThe(country)} today`,
      ar: `قيمة السبائك والعملات الذهبية في ${country} اليوم`,
    }),
    note: pick(locale, {
      en: `The pure gold inside, at the world price (${day}) and the daily exchange rate. The shop adds its premium on top, and per gram it is larger on small bars and coins.`,
      ar: `قيمة الذهب الخالص في كل قطعة بالسعر العالمي (${day}) وسعر الصرف اليومي. يضيف المحل علاوته فوقها، وهي أعلى لكل جرام في القطع الصغيرة.`,
    }),
    bars: pick(locale, { en: "Bars", ar: "السبائك" }),
    coins: pick(locale, { en: "Coins, by their pure gold", ar: "العملات، بحسب ذهبها الخالص" }),
  };
}

const OZ_G = 31.1034768;

export function bullionRows(locale: string) {
  const g = (n: number) => ({ label: pick(locale, { en: `${n} g`, ar: `${n} جرام` }), grams: n });
  const oz = (name: string, part: number) => ({
    label: pick(locale, { en: `${name} oz`, ar: `${name} أونصة` }),
    grams: OZ_G * part,
  });
  return {
    bars: [g(1), g(5), g(10), g(20), g(50), g(100), { label: pick(locale, { en: "1 kg", ar: "1 كيلو" }), grams: 1000 }],
    coins: [oz("1/10", 0.1), oz("1/4", 0.25), oz("1/2", 0.5), oz("1", 1)],
  };
}

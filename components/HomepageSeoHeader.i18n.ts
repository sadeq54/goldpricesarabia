import { pick, pickList, type LocaleText } from "@/lib/i18n-text";

/**
 * Static homepage SEO copy (ar/en/tr/hi), shortened 2026-11-30 for scanning:
 * answer first, two or three short sentences, every fact kept.
 * Kept beside HomepageSeoHeader.tsx to hold it under 500 lines.
 */

export const QUICK_LINKS: Array<{ href: string; label: LocaleText }> = [
  { href: "/gold-price/24k", label: { en: "24K" } },
  { href: "/gold-price/22k", label: { en: "22K" } },
  { href: "/gold-price/21k", label: { en: "21K" } },
  { href: "/gold-price/18k", label: { en: "18K" } },
  { href: "/gold-price/14k", label: { en: "14K" } },
  { href: "/spot-gold", label: { en: "Spot Gold", ar: "السعر الفوري", fr: "Or spot", tr: "Spot altın", ur: "اسپاٹ قیمت", hi: "स्पॉट भाव" } },
  { href: "/gold-price-chart", label: { en: "Chart", ar: "الرسم البياني", fr: "Graphique", tr: "Grafik", ur: "چارٹ", hi: "चार्ट" } },
  { href: "/gold-calculator", label: { en: "Calculator", ar: "الحاسبة", fr: "Calculateur", tr: "Hesaplayıcı", ur: "کیلکولیٹر", hi: "कैलकुलेटर" } },
  { href: "/gold-price", label: { en: "By country", ar: "أسعار حسب الدولة", fr: "Par pays", tr: "Ülkeye göre", ur: "ملک کے لحاظ سے", hi: "देश के अनुसार" } },
  { href: "/news", label: { en: "News", ar: "الأخبار", fr: "Actualités", tr: "Haberler", ur: "خبریں", hi: "समाचार" } },
];

export const MENA_COUNTRIES: Array<{ slug: string; cc: string; name: LocaleText }> = [
  { slug: "saudi-arabia", cc: "SA", name: { en: "Saudi Arabia", ar: "السعودية", fr: "Arabie saoudite", tr: "Suudi Arabistan", ur: "سعودی عرب", hi: "सऊदी अरब" } },
  { slug: "uae", cc: "AE", name: { en: "UAE", ar: "الإمارات", fr: "Émirats", tr: "BAE", ur: "امارات", hi: "यूएई" } },
  { slug: "egypt", cc: "EG", name: { en: "Egypt", ar: "مصر", fr: "Égypte", tr: "Mısır", ur: "مصر", hi: "मिस्र" } },
  { slug: "jordan", cc: "JO", name: { en: "Jordan", ar: "الأردن", fr: "Jordanie", tr: "Ürdün", ur: "اردن", hi: "जॉर्डन" } },
  { slug: "kuwait", cc: "KW", name: { en: "Kuwait", ar: "الكويت", fr: "Koweït", tr: "Kuveyt", ur: "کویت", hi: "कुवैत" } },
  { slug: "qatar", cc: "QA", name: { en: "Qatar", ar: "قطر", fr: "Qatar", tr: "Katar", ur: "قطر", hi: "क़तर" } },
  { slug: "bahrain", cc: "BH", name: { en: "Bahrain", ar: "البحرين", fr: "Bahreïn", tr: "Bahreyn", ur: "بحرین", hi: "बहरीन" } },
  { slug: "lebanon", cc: "LB", name: { en: "Lebanon", ar: "لبنان", fr: "Liban", tr: "Lübnan", ur: "لبنان", hi: "लेबनान" } },
  { slug: "morocco", cc: "MA", name: { en: "Morocco", ar: "المغرب", fr: "Maroc", tr: "Fas", ur: "مراکش", hi: "मोरक्को" } },
  { slug: "libya", cc: "LY", name: { en: "Libya", ar: "ليبيا", fr: "Libye", tr: "Libya", ur: "لیبیا", hi: "लीबिया" } },
];

/**
 * "What Gold Prices Arabia delivers" paragraph as text segments; `{ b }`
 * segments render in <strong>. fr/ur were removed with those locales.
 */
export type Segment = string | { b: string };

const DELIVERS: Record<"en" | "ar" | "tr" | "hi", Segment[]> = {
  en: [
    "We publish ", { b: "live gold prices" }, " for 53 countries in 51 currencies. Prices open at ", { b: "Swissquote's spot price" }, ", re-read at least every five minutes, then follow the live PAXG/USD median on ", { b: "Binance" }, ", ", { b: "Coinbase" }, " and ", { b: "Kraken" }, " while the page is open.",
  ],
  ar: [
    "ننشر ", { b: "أسعار الذهب الحية" }, " في 53 دولة بـ51 عملة. تبدأ الأسعار من ", { b: "سعر Swissquote الفوري" }, " المحدَّث كل خمس دقائق على الأقل، ثم تتبع وسيط PAXG/USD اللحظي في ", { b: "Binance" }, " و", { b: "Coinbase" }, " و", { b: "Kraken" }, " ما دامت الصفحة مفتوحة.",
  ],
  tr: [
    "53 ülke için 51 para biriminde ", { b: "canlı altın fiyatları" }, " yayımlıyoruz. Fiyatlar en az beş dakikada bir yenilenen ", { b: "Swissquote spot fiyatıyla" }, " açılır, sayfa açıkken ", { b: "Binance" }, ", ", { b: "Coinbase" }, " ve ", { b: "Kraken" }, " üzerindeki canlı PAXG/USD medyanını izler.",
  ],
  hi: [
    "हम 53 देशों के लिए 51 मुद्राओं में ", { b: "सोने के लाइव भाव" }, " प्रकाशित करते हैं। भाव ", { b: "Swissquote के स्पॉट भाव" }, " से शुरू होते हैं, जो कम से कम हर पाँच मिनट में ताज़ा होता है, फिर पेज खुला रहने तक ", { b: "Binance" }, ", ", { b: "Coinbase" }, " और ", { b: "Kraken" }, " की लाइव PAXG/USD माध्यिका के साथ चलते हैं।",
  ],
};

const TEXT = {
  quickLinks: { en: "Quick links", ar: "روابط سريعة", fr: "Liens rapides", tr: "Hızlı bağlantılar", ur: "فوری لنکس", hi: "त्वरित लिंक" },
  deliversH2: {
    en: "What Gold Prices Arabia delivers",
    ar: "ما الذي يقدمه Gold Prices Arabia",
    fr: "Ce que propose Gold Prices Arabia",
    tr: "Gold Prices Arabia ne sunar",
    ur: "Gold Prices Arabia کیا فراہم کرتا ہے",
    hi: "Gold Prices Arabia क्या देता है",
  },
  coverageH2: {
    en: "Live coverage of the Middle East and North Africa",
    ar: "تغطية لحظية في الشرق الأوسط وشمال أفريقيا",
    fr: "Couverture MENA en direct",
    tr: "Orta Doğu ve Kuzey Afrika için canlı fiyatlar",
    ur: "مشرقِ وسطیٰ و شمالی افریقہ کی لائیو کوریج",
    hi: "मध्य पूर्व और उत्तरी अफ़्रीका की लाइव कवरेज",
  },
  coverageP: {
    en: "Live gold prices for the region's biggest markets, each in its local currency, with every karat per gram and per troy ounce.",
    ar: "أسعار الذهب الحية لأكبر أسواق المنطقة بعملة كل بلد، لكل العيارات بالجرام والأونصة.",
    fr: "Parcourez les cours de l'or en direct des plus grands marchés de la région — Arabie saoudite, Émirats, Égypte, Jordanie, Koweït, Qatar, Bahreïn, Liban, Maroc et Libye — avec conversion automatique en devise locale et chaque carat affiché au gramme et à l'once troy.",
    tr: "Bölgenin en büyük piyasaları için canlı altın fiyatları: her biri kendi para biriminde, her ayar gram ve troy ons bazında.",
    ur: "خطے کی سب سے بڑی منڈیوں — سعودی عرب، امارات، مصر، اردن، کویت، قطر، بحرین، لبنان، مراکش اور لیبیا — کے لیے سونے کی لائیو قیمتیں دیکھیں، مقامی کرنسی میں خودکار تبدیلی کے ساتھ اور ہر قیراط فی گرام اور فی ٹرائے اونس دکھایا جاتا ہے۔",
    hi: "क्षेत्र के सबसे बड़े बाज़ारों के लिए सोने के लाइव भाव, हर एक अपनी स्थानीय मुद्रा में, हर कैरेट प्रति ग्राम और प्रति ट्रॉय औंस।",
  },
} satisfies Record<string, LocaleText>;

export function seoHeaderText(locale: string) {
  return {
    quickLinks: pick(locale, TEXT.quickLinks),
    deliversH2: pick(locale, TEXT.deliversH2),
    delivers: pickList(locale, DELIVERS),
    coverageH2: pick(locale, TEXT.coverageH2),
    coverageP: pick(locale, TEXT.coverageP),
  };
}

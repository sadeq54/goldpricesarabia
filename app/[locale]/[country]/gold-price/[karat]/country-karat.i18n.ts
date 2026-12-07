import { KARAT_GUIDE } from "@/content/karat-guide";
import { pick, withThe, type LocaleText } from "@/lib/i18n-text";
import { COUNTRY_HUB_KARAT, hasCountryKaratPage } from "@/lib/karat-pages";
import { karatLabel } from "@/lib/karat-label";
import { KARAT_DEFS, currencyName, fmtNum } from "@/lib/seo";

/**
 * Per-country tax notes spliced into the FAQ. Checked against tax-authority
 * guidance and press on 2026-10-19; Jordan removed (no source for a current
 * rate). Every locale carries its own sentence so the FAQ never mixes languages.
 */
export const COUNTRY_VAT: Record<string, { rate: string } & LocaleText> = {
  "saudi-arabia": {
    rate: "15%",
    en: "Saudi Arabia charges 15% VAT on the full price of jewellery (investment gold of 99% purity or more, in a form traded on bullion markets, is zero-rated)",
    ar: "تفرض السعودية ضريبة قيمة مضافة 15% على سعر المجوهرات كاملًا (الذهب الاستثماري بنقاء 99% فأكثر، بشكل يُتداول في أسواق السبائك، بنسبة الصفر)",
    tr: "Suudi Arabistan mücevherin tüm fiyatına %15 KDV uygular (külçe piyasalarında işlem gören biçimde, saflığı %99 ve üzeri yatırım altını sıfır oranlıdır)",
    hi: "सऊदी अरब गहनों की पूरी क़ीमत पर 15% VAT लगाता है (बुलियन बाज़ार में कारोबार होने वाले रूप में 99% या अधिक शुद्धता का निवेश सोना शून्य-दर पर है)",
  },
  uae: {
    rate: "5%",
    en: "The UAE charges 5% VAT on the full price of jewellery, gold and making charge alike (investment gold of 99% purity or more, in a form traded on bullion markets, is zero-rated)",
    ar: "تفرض الإمارات ضريبة قيمة مضافة 5% على سعر المجوهرات كاملًا، الذهب والمصنعية معًا (الذهب الاستثماري بنقاء 99% فأكثر، بشكل يُتداول في أسواق السبائك، بنسبة الصفر)",
    tr: "BAE, altın ve işçilik dahil mücevherin tüm fiyatına %5 KDV uygular (külçe piyasalarında işlem gören biçimde, saflığı %99 ve üzeri yatırım altını sıfır oranlıdır)",
    hi: "UAE सोना और मेकिंग चार्ज मिलाकर गहनों की पूरी क़ीमत पर 5% VAT लगाता है (बुलियन बाज़ार में कारोबार होने वाले रूप में 99% या अधिक शुद्धता का निवेश सोना शून्य-दर पर है)",
  },
  egypt: {
    rate: "14%",
    en: "Egypt charges 14% VAT only on an agreed average making charge per gram, paid when the piece is hallmarked (the gold itself is not taxed)",
    ar: "تفرض مصر ضريبة قيمة مضافة 14% على متوسط متفق عليه للمصنعية لكل جرام فقط، تُدفع عند دمغ القطعة (الذهب نفسه لا يخضع لها)",
    tr: "Mısır yalnızca gram başına üzerinde anlaşılan ortalama işçilik ücretine %14 KDV uygular; vergi damgalama sırasında ödenir (altının kendisi vergilendirilmez)",
    hi: "मिस्र केवल प्रति ग्राम तय औसत मेकिंग चार्ज पर 14% VAT लगाता है, जो हॉलमार्किंग के समय चुकाया जाता है (सोने पर ख़ुद कर नहीं लगता)",
  },
  bahrain: {
    rate: "10%",
    en: "Bahrain charges 10% VAT on jewellery (investment gold of 99% purity or more, as bars or coins, is zero-rated)",
    ar: "تفرض البحرين ضريبة قيمة مضافة 10% على المجوهرات (الذهب الاستثماري بنقاء 99% فأكثر على شكل سبائك أو عملات بنسبة الصفر)",
    tr: "Bahreyn mücevhere %10 KDV uygular (külçe veya sikke biçiminde, saflığı %99 ve üzeri yatırım altını sıfır oranlıdır)",
    hi: "बहरीन गहनों पर 10% VAT लगाता है (सिल्ली या सिक्के के रूप में 99% या अधिक शुद्धता का निवेश सोना शून्य-दर पर है)",
  },
  kuwait: {
    rate: "0%",
    en: "Kuwait levies no VAT on gold",
    ar: "لا تفرض الكويت ضريبة قيمة مضافة على الذهب",
    tr: "Kuveyt altına KDV uygulamaz",
    hi: "कुवैत सोने पर VAT नहीं लगाता",
  },
  qatar: {
    rate: "0%",
    en: "Qatar levies no VAT on gold (imports from outside the GCC pay the standard 5% customs duty)",
    ar: "لا تفرض قطر ضريبة قيمة مضافة على الذهب (وتخضع الواردات من خارج دول مجلس التعاون للرسوم الجمركية العامة 5%)",
    tr: "Katar altına KDV uygulamaz (KİK dışından yapılan ithalata standart %5 gümrük vergisi uygulanır)",
    hi: "क़तर सोने पर VAT नहीं लगाता (GCC के बाहर से आयात पर सामान्य 5% सीमा शुल्क लगता है)",
  },
  uk: {
    rate: "20%",
    en: "The UK charges 20% VAT on jewellery (investment bars of 99.5% purity or more, and gold coins of 90% or more that meet HMRC's investment-coin tests, are VAT-exempt)",
    ar: "تفرض المملكة المتحدة ضريبة قيمة مضافة 20% على المجوهرات (وتُعفى منها السبائك الاستثمارية بنقاء 99.5% فأكثر والعملات الذهبية بنقاء 90% فأكثر التي تستوفي شروط هيئة الضرائب البريطانية للعملات الاستثمارية)",
    tr: "Birleşik Krallık mücevhere %20 KDV uygular (saflığı %99,5 ve üzeri yatırım külçeleri ile HMRC'nin yatırım sikkesi şartlarını karşılayan %90 ve üzeri altın sikkeler KDV'den muaftır)",
    hi: "ब्रिटेन गहनों पर 20% VAT लगाता है (99.5% या अधिक शुद्धता की निवेश सिल्लियाँ और HMRC की निवेश-सिक्का शर्तें पूरी करने वाले 90% या अधिक के सोने के सिक्के VAT से मुक्त हैं)",
  },
};

export const homeLabel = (locale: string) =>
  pick(locale, { en: "Home", ar: "الرئيسية", fr: "Accueil", tr: "Ana Sayfa", ur: "ہوم", hi: "होम" });

/** Breadcrumb leaf: "21K Gold Price" / "سعر الذهب عيار 21". */
export function karatCrumb(locale: string, karat: string) {
  const k = karatLabel(locale, karat);
  return pick(locale, {
    en: `${k} Gold Price`,
    ar: `سعر الذهب ${k}`,
    fr: `Prix de l'or ${k}`,
    tr: `${k} altın fiyatı`,
    ur: `${k} سونے کی قیمت`,
    hi: `${k} सोने का भाव`,
  });
}

export type FaqCtx = { karat: string; country: string; currency: string; slug: string };

/** Today's price of one gram of the page's karat in the page currency, and the decimals the page's tables use. */
export type FaqPrice = { gram: number; frac: number };

/** "7.5" / "9.167": grams of pure gold, at most three decimals. */
export const fineGrams = (grams: number) => grams.toLocaleString("en-US", { maximumFractionDigits: 3 });

/**
 * FAQPage block (also emitted as JSON-LD). Two questions since 2026-11-23: three
 * generic ones (why it differs, where to buy, update frequency) repeated the same
 * wording on every country page and the method section on the same page.
 *
 * Since 2026-12-07 the first answer gives today's number instead of pointing at
 * the table, and a karat that kept its own page (18K in the Philippines, 14K in
 * the USA...) adds a question about that karat, priced by weight: after the
 * November trim a country's karat pages read 91% alike.
 */
export function countryKaratFaqs(locale: string, { karat, country, currency, slug }: FaqCtx, price?: FaqPrice | null) {
  const k = karatLabel(locale, karat);
  const vatNote = COUNTRY_VAT[slug];
  const vat = vatNote ? `${pick(locale, vatNote)}. ` : "";
  const curAr = currencyName(currency, "ar");
  const n = (v: number) => fmtNum(v, price?.frac ?? 2);
  const def = KARAT_DEFS.find((d) => d.key === karat.toLowerCase());
  const p1 = price ? n(price.gram) : "";

  const faqs = [
    {
      q: pick(locale, {
        en: `What is the ${k} gold price today in ${withThe(country)}?`,
        ar: `كم سعر الذهب ${k} اليوم في ${country}؟`,
        fr: `Quel est le prix de l'or ${k} aujourd'hui (${country}) ?`,
        tr: `${country} için bugün ${k} altın fiyatı ne kadar?`,
        ur: `آج ${country} میں ${k} سونے کی قیمت کیا ہے؟`,
        hi: `आज ${country} में ${k} सोने का भाव क्या है?`,
      }),
      a: price
        ? pick(locale, {
            en: `About ${currency} ${p1} per gram right now. That is the value of the gold itself, before making charges and VAT, and it follows the international spot price.`,
            ar: `نحو ${p1} ${curAr} للجرام الآن. هذا سعر الذهب الخام قبل المصنعية والضريبة، ويتحرك مع السعر الفوري العالمي.`,
            tr: `Şu an gram başına yaklaşık ${p1} ${currency}. Bu, işçilik ve KDV hariç altının kendi değeridir ve uluslararası spot fiyatı izler.`,
            hi: `अभी लगभग ${p1} ${currency} प्रति ग्राम। यह मेकिंग चार्ज और टैक्स से पहले सिर्फ़ सोने का मूल्य है और अंतरराष्ट्रीय स्पॉट भाव के साथ चलता है।`,
          })
        : pick(locale, {
            en: `The table above shows it per gram in ${currency}, before making charges and VAT. It moves live with the international spot price.`,
            ar: `يعرضه الجدول أعلاه للجرام بـ${currency} قبل المصنعية والضريبة، ويتحرك لحظيًا مع السعر الفوري العالمي.`,
            tr: `Yukarıdaki tablo bunu gram başına ${currency} cinsinden, işçilik ve KDV hariç gösterir; fiyat uluslararası spotla canlı hareket eder.`,
            hi: `ऊपर की तालिका इसे प्रति ग्राम ${currency} में, मेकिंग चार्ज और टैक्स से पहले दिखाती है; यह अंतरराष्ट्रीय स्पॉट भाव के साथ लाइव चलता है।`,
          }),
    },
    {
      q: pick(locale, {
        en: `Does the ${country} gold price include making charges and VAT?`,
        ar: `هل سعر الذهب في ${country} يشمل المصنعية وضريبة القيمة المضافة؟`,
        fr: `Le prix de l'or (${country}) inclut-il la façon et la TVA ?`,
        tr: `${country} altın fiyatına işçilik ve KDV dahil mi?`,
        ur: `کیا ${country} کے سونے کی قیمت میں بناوائی اور VAT شامل ہے؟`,
        hi: `क्या ${country} के सोने के भाव में मेकिंग चार्ज और VAT शामिल है?`,
      }),
      a: pick(locale, {
        en: `No, only the spot value of the raw gold. ${vat}Each shop adds its own making charge and margin.`,
        ar: `لا، هو سعر الذهب الخام الفوري فقط. ${vat}ثم يضيف كل محل مصنعيته وهامش ربحه.`,
        fr: `Non. Le prix affiché correspond uniquement à la valeur spot de l'or brut. ${vat}Les bijouteries ajoutent la façon (généralement 5 à 30 unités monétaires locales par gramme pour les pièces complexes) et une marge de détail (3 à 10 %).`,
        tr: `Hayır, yalnızca ham altının spot değeridir. ${vat}Her kuyumcu kendi işçilik ücretini ve marjını ekler.`,
        ur: `نہیں۔ دکھائی گئی قیمت صرف خام سونے کی اسپاٹ قیمت ہے۔ ${vat}جیولرز اس میں بناوائی (پیچیدہ زیورات کے لیے عموماً فی گرام 5-30 مقامی کرنسی یونٹ) اور خوردہ منافع (3-10%) شامل کرتے ہیں۔`,
        hi: `नहीं, यह सिर्फ़ कच्चे सोने का स्पॉट मूल्य है। ${vat}हर दुकान अपना मेकिंग चार्ज और मार्जिन जोड़ती है।`,
      }),
    },
  ];

  // A karat with a page of its own: what 5 and 10 grams of it are worth.
  if (price && def && karat.toLowerCase() !== COUNTRY_HUB_KARAT) {
    const p5 = n(price.gram * 5);
    const p10 = n(price.gram * 10);
    const fine10 = fineGrams(10 * def.purity);
    const pctTr = `%${def.pct.replace("%", "")}`;
    faqs.push({
      q: pick(locale, {
        en: `How much are 5 and 10 grams of ${k} gold in ${withThe(country)}?`,
        ar: `كم سعر 5 جرامات و10 جرامات من الذهب ${k} في ${country}؟`,
        tr: `${country} için 5 ve 10 gram ${k} altın ne kadar?`,
        hi: `${country} में 5 और 10 ग्राम ${k} सोने का भाव कितना है?`,
      }),
      a: pick(locale, {
        en: `At today's price 5 grams of ${k} gold are worth about ${currency} ${p5}, and 10 grams about ${currency} ${p10}. ${k} is ${def.pct} gold, so 10 grams hold ${fine10} grams of pure gold. A jeweller adds the making charge on top.`,
        ar: `بسعر اليوم تساوي 5 جرامات من الذهب ${k} نحو ${p5} ${curAr}، و10 جرامات نحو ${p10} ${curAr}. ونقاء الذهب ${k} هو ${def.pct}، أي أن في كل 10 جرامات منه ${fine10} جرام من الذهب الخالص. ويضيف الصائغ المصنعية فوق ذلك.`,
        tr: `Bugünkü fiyatla 5 gram ${k} altın yaklaşık ${p5} ${currency}, 10 gram yaklaşık ${p10} ${currency} eder. ${k} altın ${pctTr} saflıktadır; 10 gramında ${fine10} gram saf altın bulunur. Kuyumcu buna işçilik ekler.`,
        hi: `आज के भाव पर 5 ग्राम ${k} सोना लगभग ${p5} ${currency} का और 10 ग्राम लगभग ${p10} ${currency} का है। ${k} सोना ${def.pct} शुद्ध होता है, यानी 10 ग्राम में ${fine10} ग्राम शुद्ध सोना। जौहरी इसके ऊपर मेकिंग चार्ज जोड़ता है।`,
      }),
    });
  }
  return faqs;
}

/** Texts of the "this karat by weight" table on a kept karat page. */
export function karatWeightsText(locale: string, { karat, country, currency }: Omit<FaqCtx, "slug">) {
  const k = karatLabel(locale, karat);
  const guide = KARAT_GUIDE[karat.toLowerCase()];
  const pct = guide?.purity ?? "";
  const mark = guide?.hallmark ?? "";
  const cur = currencyName(currency, locale);
  return {
    heading: pick(locale, {
      en: `${k} gold price by weight in ${withThe(country)}`,
      ar: `سعر الذهب ${k} بحسب الوزن في ${country}`,
      tr: `${country}: ağırlığa göre ${k} altın fiyatı`,
      hi: `${country} में वज़न के अनुसार ${k} सोने का भाव`,
    }),
    lead: pick(locale, {
      en: `${k} gold is ${pct} pure gold, stamped ${mark}. These are today's prices for the gold itself in ${cur}, before making charges and tax, with the pure gold inside each weight.`,
      ar: `نقاء الذهب ${k} هو ${pct} وختمه ${mark}. هذه أسعار اليوم للذهب نفسه بعملة ${cur} قبل المصنعية والضريبة، مع مقدار الذهب الخالص في كل وزن.`,
      tr: `${k} altın %${pct.replace("%", "")} saflıktadır ve ${mark} damgası taşır. Aşağıda, işçilik ve vergi hariç altının bugünkü değeri (${cur}) ile her ağırlıktaki saf altın miktarı yer alır.`,
      hi: `${k} सोना ${pct} शुद्ध होता है और उस पर ${mark} की मुहर लगती है। नीचे ${cur} में आज के भाव सिर्फ़ सोने के हैं, मेकिंग चार्ज और टैक्स से पहले; साथ में हर वज़न में शुद्ध सोने की मात्रा।`,
    }),
    weight: pick(locale, { en: "Weight", ar: "الوزن", tr: "Ağırlık", hi: "वज़न" }),
    price: pick(locale, { en: `Price (${currency})`, ar: `السعر (${currency})`, tr: `Fiyat (${currency})`, hi: `भाव (${currency})` }),
    fine: pick(locale, { en: "Pure gold", ar: "الذهب الخالص", tr: "Saf altın", hi: "शुद्ध सोना" }),
    /** "5 g" / "5 جم": the abbreviation needs no plural form. */
    grams: (v: string) => pick(locale, { en: `${v} g`, ar: `${v} جم`, tr: `${v} g`, hi: `${v} ग्राम` }),
  };
}

/** "Related {country} pages" link block. */
export function relatedPageLinks(locale: string, { country, currency, slug }: Omit<FaqCtx, "karat">) {
  return {
    heading: pick(locale, {
      en: `Related ${country} pages`,
      ar: `صفحات ذات صلة لـ ${country}`,
      fr: `Pages liées – ${country}`,
      tr: `${country} ile ilgili sayfalar`,
      ur: `${country} سے متعلق صفحات`,
      hi: `${country} से जुड़े पेज`,
    }),
    items: [
      ...(hasCountryKaratPage(locale, slug, "24k")
        ? [
            {
              href: `/${slug}/gold-price/24k`,
              label: `${country} · ${karatLabel(locale, "24k")}`,
              note: pick(locale, { en: "Highest purity", ar: "أعلى نقاء", fr: "Pureté maximale", tr: "En yüksek saflık", ur: "سب سے زیادہ خلوص", hi: "सर्वोच्च शुद्धता" }),
            },
          ]
        : []),
      {
        href: `/${slug}/gold-price/21k`,
        label: `${country} · ${karatLabel(locale, "21k")}`,
        note: pick(locale, { en: "Most traded", ar: "الأكثر تداولاً", fr: "Le plus négocié", tr: "En çok işlem gören", ur: "سب سے زیادہ رائج", hi: "सबसे ज़्यादा कारोबार" }),
      },
      {
        href: "/spot-gold",
        label: pick(locale, { en: "Spot Gold (XAU/USD)", ar: "السعر الفوري XAU/USD", fr: "Or spot (XAU/USD)", tr: "Spot altın (XAU/USD)", ur: "اسپاٹ گولڈ (XAU/USD)", hi: "स्पॉट गोल्ड (XAU/USD)" }),
        note: pick(locale, { en: "Global USD reference", ar: "السعر العالمي بالدولار", fr: "Référence mondiale en USD", tr: "Küresel USD referansı", ur: "عالمی USD حوالہ", hi: "वैश्विक USD संदर्भ" }),
      },
      {
        href: "/gold-calculator",
        label: pick(locale, { en: "Gold calculator", ar: "حاسبة الذهب", fr: "Calculateur d'or", tr: "Altın hesaplayıcı", ur: "سونے کا کیلکولیٹر", hi: "सोना कैलकुलेटर" }),
        note: inCurrency(locale, currency),
      },
      {
        href: "/news/spot-gold-vs-retail-jeweller-spread",
        label: pick(locale, { en: "Spot vs retail spread", ar: "هامش الصائغ", fr: "Écart spot / détail", tr: "Spot-perakende farkı", ur: "اسپاٹ بمقابلہ ریٹیل فرق", hi: "स्पॉट बनाम रिटेल अंतर" }),
        note: pick(locale, { en: "How prices are set", ar: "كيف يُحسب السعر", fr: "Comment les prix sont fixés", tr: "Fiyatlar nasıl belirlenir", ur: "قیمتیں کیسے طے ہوتی ہیں", hi: "भाव कैसे तय होते हैं" }),
      },
      {
        href: "/methodology",
        label: pick(locale, { en: "Methodology", ar: "المنهجية", fr: "Méthodologie", tr: "Metodoloji", ur: "طریقۂ کار", hi: "कार्यप्रणाली" }),
        note: pick(locale, { en: "Where prices come from", ar: "من أين تأتي الأسعار", fr: "D'où viennent les prix", tr: "Fiyatlar nereden geliyor", ur: "قیمتیں کہاں سے آتی ہیں", hi: "भाव कहाँ से आते हैं" }),
      },
    ],
  };
}

/** "In JOD" / "بعملة JOD" — note under currency-specific links. */
export const inCurrency = (locale: string, currency: string) =>
  pick(locale, {
    en: `In ${currency}`,
    ar: `بعملة ${currency}`,
    fr: `En ${currency}`,
    tr: `${currency} cinsinden`,
    ur: `${currency} میں`,
    hi: `${currency} में`,
  });

/** "{karat} gold price in nearby countries" block labels. */
export function nearbyText(locale: string, karat: string) {
  const k = karatLabel(locale, karat);
  return {
    heading: pick(locale, {
      en: `${k} gold price in nearby countries`,
      ar: `سعر الذهب ${k} في دول قريبة`,
      fr: `Prix de l'or ${k} dans les pays voisins`,
      tr: `Yakın ülkelerde ${k} altın fiyatı`,
      ur: `قریبی ممالک میں ${k} سونے کی قیمت`,
      hi: `पड़ोसी देशों में ${k} सोने का भाव`,
    }),
    allLabel: pick(locale, { en: "All countries", ar: "كل الدول", fr: "Tous les pays", tr: "Tüm ülkeler", ur: "تمام ممالک", hi: "सभी देश" }),
    allNote: pick(locale, { en: "Browse every market", ar: "تصفّح جميع الأسواق", fr: "Parcourir tous les marchés", tr: "Tüm piyasalara göz atın", ur: "تمام مارکیٹیں دیکھیں", hi: "सभी बाज़ार देखें" }),
  };
}

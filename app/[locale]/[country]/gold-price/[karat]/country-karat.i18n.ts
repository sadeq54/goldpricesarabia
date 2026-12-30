import { KARAT_GUIDE } from "@/content/karat-guide";
import { COUNTRY_FACTS } from "@/lib/countries";
import { pick, withThe, type LocaleText } from "@/lib/i18n-text";
import { COUNTRY_HUB_KARAT, hasCountryKaratPage } from "@/lib/karat-pages";
import { karatLabel } from "@/lib/karat-label";
import { KARAT_DEFS, currencyName, fmtNum } from "@/lib/seo";

/**
 * Per-country tax notes spliced into the FAQ. Checked against tax-authority
 * guidance and press on 2026-10-19; Jordan removed (no source for a current
 * rate). The Philippines was added on 2026-12-07 from the Tax Code as the BIR
 * publishes it (Sec. 106: 12% on the sale of goods; Sec. 109: no exemption for
 * jewellery, small sellers below the threshold are exempt). Every locale
 * carries its own sentence so the FAQ never mixes languages.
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
  philippines: {
    rate: "12%",
    en: "The Philippines charges 12% VAT on the sale of goods, jewellery included (small sellers below the VAT threshold do not charge it)",
    ar: "تفرض الفلبين ضريبة قيمة مضافة 12% على بيع السلع ومنها المجوهرات (ولا يحصّلها صغار الباعة الذين تقل مبيعاتهم عن حد التسجيل في الضريبة)",
    tr: "Filipinler mal satışlarına %12 KDV uygular, mücevher de buna dahildir (KDV eşiğinin altındaki küçük satıcılar bu vergiyi tahsil etmez)",
    hi: "फ़िलिपींस वस्तुओं की बिक्री पर 12% VAT लगाता है, जिसमें गहने भी शामिल हैं (VAT सीमा से नीचे के छोटे विक्रेता यह कर नहीं लेते)",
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
export type FaqPrice = {
  gram: number;
  frac: number;
  /** When the price is from, in the page's language. */
  day: string;
  /** What the local market itself asks, when the page leads with it. */
  shop?: { gram: number; estimate: boolean; day: string };
  /** The market's price is on the page in another currency (Yemen's two rials). */
  shopElsewhere?: boolean;
};

/** "7.5" / "9.167": grams of pure gold, at most three decimals. */
export const fineGrams = (grams: number) => grams.toLocaleString("en-US", { maximumFractionDigits: 3 });

/**
 * Questions that belong to one country only. English and Arabic, like the
 * country note: other locales skip them rather than print English.
 *
 * `labels` are about a karat and return null on a page of another karat, so a
 * country's karat pages do not all ask the same thing. `market` is about the
 * country as a whole and goes on the 21K hub and on the page of the country's
 * own main karat (COUNTRY_FACTS) only.
 *
 * Philippines, checked 2026-12-07 against saved copies of the sources. The shop
 * labels: three Philippine jewellers' own pages (Meycauayan Jewelries, Cebu
 * Wedding Rings, Marico Jewelry). The karat of each label is trade usage, so
 * the answers say "most often" and "usually"; that a label does not change the
 * value is Marico's "value comes from karat and weight, not the country".
 * Pawnshops: Cebuana Lhuillier's help centre on appraisal, Presidential Decree
 * 114 (Sec. 9 and 13 to 15) on the 30% floor, the 90 days and the auction.
 * Central bank: the BSP "Gold and Silver Buying" page. Not sourced, so not
 * said: what share of the appraised value chains actually lend, and any customs
 * allowance for returning workers.
 */
type CountryFaqCtx = {
  /** "18K" / "عيار 18". */
  k: string;
  /** "18k". */
  karat: string;
  /** Stamp of this karat: "750". */
  mark: string;
  /** Today's gram price with its currency; "" when there is no price. */
  amount: string;
};
type CountryFaq = (locale: string, c: CountryFaqCtx) => { q: string; a: string } | null;

export const COUNTRY_FAQS: Record<string, { labels: CountryFaq[]; market: CountryFaq[] }> = {
  philippines: {
    labels: [
      // "Saudi gold": the three karats the jewellers name for it.
      (locale, { k, karat, mark, amount }) =>
        ["21k", "22k", "18k"].includes(karat)
          ? {
              q: pick(locale, {
                en: `How much is ${k} Saudi gold per gram in the Philippines?`,
                ar: `كم سعر جرام الذهب السعودي ${k} في الفلبين؟`,
              }),
              a:
                (amount
                  ? pick(locale, {
                      en: `About ${amount} per gram today for the gold itself, the same as any other ${k} gold. A shop adds its making charge and margin on top. `,
                      ar: `نحو ${amount} للجرام اليوم للذهب الخام، مثل أي ذهب آخر من ${k}، ويضيف المحل مصنعيته وهامش ربحه فوق ذلك. `,
                    })
                  : pick(locale, {
                      en: `The same as any other ${k} gold: the ${k} price on this page, before the making charge. `,
                      ar: `سعره مثل أي ذهب آخر من ${k}: سعر ${k} في هذه الصفحة قبل المصنعية. `,
                    })) +
                pick(locale, {
                  en: `"Saudi gold" is what sellers in the Philippines call jewellery made in or bought from Saudi Arabia. It is most often 21K, stamped 875, though some pieces are 22K or 18K. The name is not a purity grade, so read the stamp`,
                  ar: `و«الذهب السعودي» اسم يطلقه الباعة في الفلبين على الحلي المصنوعة في السعودية أو المشتراة منها. وهو في الغالب عيار 21 بدمغة 875، وإن كانت بعض القطع عيار 22 أو 18. والاسم ليس درجة نقاء، فاقرأ الدمغة`,
                }) +
                (mark && karat !== "21k"
                  ? pick(locale, { en: `: ${k} is stamped ${mark}.`, ar: `: دمغة ${k} هي ${mark}.` })
                  : "."),
            }
          : null,
      // "Japan gold" and "Italian gold": the two karats named for them.
      (locale, { k, karat, mark, amount }) =>
        ["18k", "14k"].includes(karat)
          ? {
              q: pick(locale, {
                en: `What karat are Japan gold and Italian gold in the Philippines?`,
                ar: `ما عيار الذهب الياباني والذهب الإيطالي في الفلبين؟`,
              }),
              a:
                pick(locale, {
                  en: `Japan gold is usually 18K, stamped K18 or 750. Italian gold is usually 18K (750) and sometimes 14K (585). The names say where a piece came from, not how pure it is, so the stamp decides: a piece stamped ${mark} is ${k}`,
                  ar: `الذهب الياباني عيار 18 في الغالب، بدمغة K18 أو 750. والذهب الإيطالي عيار 18 غالبًا (750) وأحيانًا عيار 14 (585). والاسم يدل على مصدر القطعة لا على نقائها، فالدمغة هي الفيصل: القطعة المدموغة ${mark} هي من ${k}`,
                }) +
                (amount
                  ? pick(locale, {
                      en: `, worth about ${amount} per gram today for the gold itself.`,
                      ar: `، وقيمة ذهبها الخام اليوم نحو ${amount} للجرام.`,
                    })
                  : "."),
            }
          : null,
    ],
    market: [
      (locale) => ({
        q: pick(locale, {
          en: `How do pawnshops in the Philippines value gold?`,
          ar: `كيف تقيّم محلات الرهن في الفلبين الذهب؟`,
        }),
        a: pick(locale, {
          en: `By karat and weight: the pawnshop appraises the piece, then tells you its appraised value and the most it will lend. Under Presidential Decree 114 the loan cannot be less than 30% of the appraised value unless you ask in writing for less. After the due date you still have 90 days to redeem the piece, and unredeemed pieces can only be sold at public auction.`,
          ar: `بالعيار والوزن: يقيّم محل الرهن القطعة ثم يخبرك بقيمتها التقديرية وبأقصى مبلغ يقرضه. وبموجب المرسوم الرئاسي رقم 114 لا يجوز أن يقل القرض عن 30% من القيمة التقديرية إلا إذا طلبت مبلغًا أقل كتابةً. وبعد موعد الاستحقاق تبقى أمامك 90 يومًا لاسترداد القطعة، ولا تُباع القطع غير المستردة إلا في مزاد علني.`,
        }),
      }),
      (locale) => ({
        q: pick(locale, {
          en: `Can I sell gold jewellery to the Bangko Sentral ng Pilipinas?`,
          ar: `هل يمكن بيع الحلي الذهبية للبنك المركزي الفلبيني؟`,
        }),
        a: pick(locale, {
          en: `No. The BSP buys gold only as bars or discs at its gold buying stations, not as jewellery or powder. It pays in pesos at the London (LBMA) gold price and its own peso-dollar rate.`,
          ar: `لا. يشتري البنك المركزي الفلبيني (Bangko Sentral ng Pilipinas) الذهب سبائك أو أقراصًا فقط في محطات شراء الذهب التابعة له، ولا يقبل الحلي ولا المسحوق، ويدفع بالبيزو وفق سعر الذهب في لندن (LBMA) وسعر صرفه للبيزو مقابل الدولار.`,
        }),
      }),
    ],
  },
};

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
        ? price.shop?.estimate
          ? pick(locale, {
              en: `Our estimate of the market price is ${currency} ${n(price.shop.gram)} per gram, before the making charge. How we estimate it is written at the top of the page.`,
              ar: `تقديرنا لسعر السوق ${n(price.shop.gram)} ${curAr} للجرام قبل المصنعية. وطريقة التقدير مذكورة في أعلى الصفحة.`,
              tr: `Piyasa fiyatı tahminimiz işçilik hariç gram başına ${n(price.shop.gram)} ${currency}. Nasıl tahmin ettiğimiz sayfanın başında yazılıdır.`,
              hi: `बाज़ार भाव का हमारा अनुमान बनवाई से पहले ${n(price.shop.gram)} ${currency} प्रति ग्राम है। अनुमान का तरीका पेज के ऊपर लिखा है।`,
            })
          : price.shop
            ? pick(locale, {
                en: `Shops sell it at ${currency} ${n(price.shop.gram)} per gram (${price.shop.day}), before the making charge. The gold itself is worth about ${currency} ${p1} at the world price (${price.day}).`,
                ar: `تبيعه المحلات بـ${n(price.shop.gram)} ${curAr} للجرام (${price.shop.day})، قبل المصنعية. وقيمة الذهب نفسه نحو ${p1} ${curAr} بالسعر العالمي (${price.day}).`,
                tr: `Kuyumcular gramını işçilik hariç ${n(price.shop.gram)} ${currency} fiyatla satıyor (${price.shop.day}). Altının kendi değeri dünya fiyatıyla yaklaşık ${p1} ${currency} (${price.day}).`,
                hi: `दुकानें इसे बनवाई से पहले ${n(price.shop.gram)} ${currency} प्रति ग्राम पर बेचती हैं (${price.shop.day})। विश्व भाव पर सोने का अपना मूल्य लगभग ${p1} ${currency} है (${price.day})।`,
              })
            : pick(locale, {
                en: `About ${currency} ${p1} per gram. That is the value of the gold itself at the world price (${price.day}), before making charges and VAT.`,
                ar: `نحو ${p1} ${curAr} للجرام. هذه قيمة الذهب نفسه بالسعر العالمي (${price.day})، قبل المصنعية والضريبة.`,
                tr: `Gram başına yaklaşık ${p1} ${currency}. Bu, işçilik ve KDV hariç, altının dünya fiyatıyla kendi değeridir (${price.day}).`,
                hi: `लगभग ${p1} ${currency} प्रति ग्राम। यह विश्व भाव पर सिर्फ़ सोने का मूल्य है (${price.day}), मेकिंग चार्ज और टैक्स से पहले।`,
              }) +
              (price.shopElsewhere
                ? pick(locale, {
                    en: " The shop prices in local money are at the top of the page.",
                    ar: " وأسعار المحلات بالعملة المحلية في أعلى الصفحة.",
                    tr: " Yerel para birimindeki kuyumcu fiyatları sayfanın başındadır.",
                    hi: " स्थानीय मुद्रा में दुकानों के भाव पेज के ऊपर हैं।",
                  })
                : "")
        : pick(locale, {
            en: `The table above shows it per gram in ${currency}, before making charges and VAT. It follows the international spot price and is updated every minute while the world market is open.`,
            ar: `يعرضه الجدول أعلاه للجرام بـ${currency} قبل المصنعية والضريبة، ويتبع السعر الفوري العالمي، ويتحدث كل دقيقة ما دام السوق العالمي مفتوحًا.`,
            tr: `Yukarıdaki tablo bunu gram başına ${currency} cinsinden, işçilik ve KDV hariç gösterir; fiyat uluslararası spotu izler ve dünya piyasası açıkken dakikada bir güncellenir.`,
            hi: `ऊपर की तालिका इसे प्रति ग्राम ${currency} में, मेकिंग चार्ज और टैक्स से पहले दिखाती है; यह अंतरराष्ट्रीय स्पॉट भाव के साथ चलता है और विश्व बाज़ार खुला रहने तक हर मिनट अपडेट होता है।`,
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
      a: price?.shop && !price.shop.estimate
        ? pick(locale, {
            en: `No. The shop price includes the shop's margin and the world price does not; neither includes the making charge. ${vat}Ask the shop for it before you buy.`,
            ar: `لا. سعر المحل يشمل هامشه والسعر العالمي لا يشمله، ولا يشمل أيٌّ منهما المصنعية. ${vat}اسأل المحل عنها قبل الشراء.`,
            tr: `Hayır. Kuyumcu fiyatı kuyumcunun payını içerir, dünya fiyatı içermez; ikisi de işçiliği içermez. ${vat}Almadan önce işçiliği sorun.`,
            hi: `नहीं। दुकान के भाव में उसका मार्जिन शामिल है, विश्व भाव में नहीं; बनवाई दोनों में शामिल नहीं है। ${vat}ख़रीदने से पहले बनवाई पूछ लें।`,
          })
        : pick(locale, {
            en: `No, only the value of the gold itself. ${vat}Each shop adds its own making charge and margin.`,
            ar: `لا، هو سعر الذهب نفسه فقط. ${vat}ثم يضيف كل محل مصنعيته وهامش ربحه.`,
            tr: `Hayır, yalnızca altının kendi değeridir. ${vat}Her kuyumcu kendi işçilik ücretini ve marjını ekler.`,
            hi: `नहीं, यह सिर्फ़ सोने का अपना मूल्य है। ${vat}हर दुकान अपना मेकिंग चार्ज और मार्जिन जोड़ती है।`,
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
        en: `At the world price 5 grams of ${k} gold are worth about ${currency} ${p5}, and 10 grams about ${currency} ${p10}. ${k} is ${def.pct} gold, so 10 grams hold ${fine10} grams of pure gold. A jeweller adds the making charge on top.`,
        ar: `بالسعر العالمي تساوي 5 جرامات من الذهب ${k} نحو ${p5} ${curAr}، و10 جرامات نحو ${p10} ${curAr}. ونقاء الذهب ${k} هو ${def.pct}، أي أن في كل 10 جرامات منه ${fine10} جرام من الذهب الخالص. ويضيف الصائغ المصنعية فوق ذلك.`,
        tr: `Dünya fiyatıyla 5 gram ${k} altın yaklaşık ${p5} ${currency}, 10 gram yaklaşık ${p10} ${currency} eder. ${k} altın ${pctTr} saflıktadır; 10 gramında ${fine10} gram saf altın bulunur. Kuyumcu buna işçilik ekler.`,
        hi: `विश्व भाव पर 5 ग्राम ${k} सोना लगभग ${p5} ${currency} का और 10 ग्राम लगभग ${p10} ${currency} का है। ${k} सोना ${def.pct} शुद्ध होता है, यानी 10 ग्राम में ${fine10} ग्राम शुद्ध सोना। जौहरी इसके ऊपर मेकिंग चार्ज जोड़ता है।`,
      }),
    });
  }
  // Questions of this country alone (see COUNTRY_FAQS): English and Arabic only.
  const own = locale === "en" || locale === "ar" ? COUNTRY_FAQS[slug] : undefined;
  if (own) {
    const key = karat.toLowerCase();
    const main = key === COUNTRY_HUB_KARAT || key === COUNTRY_FACTS[slug]?.karat?.toLowerCase();
    const c = {
      k,
      karat: key,
      mark: KARAT_GUIDE[key]?.hallmark ?? "",
      amount: price ? pick(locale, { en: `${currency} ${p1}`, ar: `${p1} ${curAr}` }) : "",
    };
    for (const f of main ? [...own.labels, ...own.market] : own.labels) {
      const item = f(locale, c);
      if (item) faqs.push(item);
    }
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

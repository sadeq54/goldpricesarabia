import { pick } from "@/lib/i18n-text";
import { karatLabel } from "@/lib/karat-label";

export type CountryPageCtx = {
  /** "21k" / "21K". */
  karat: string;
  /** Localized country name. */
  country: string;
  /** ISO currency code. */
  currency: string;
};

/**
 * H1, intro and currency chip for the country×karat page. Kept inline (not in
 * `messages/*.json`) so the sync, cache-friendly header can render every
 * locale without awaiting request config. `ar` and `en` reproduce the
 * `CountryPage` messages byte-for-byte.
 */
export function countryPageText(locale: string, { karat, country, currency }: CountryPageCtx) {
  const k = karatLabel(locale, karat);
  return {
    h1: pick(locale, {
      en: `Gold Price Today in ${country} (${k})`,
      ar: `سعر الذهب اليوم في ${country} ${k}`,
      fr: `Cours de l'or aujourd'hui – ${country} (${k})`,
      tr: `Bugün ${country} altın fiyatı (${k})`,
      ur: `آج ${country} میں سونے کی قیمت (${k})`,
      hi: `आज ${country} में सोने का भाव (${k})`,
    }),
    methodHeading: pick(locale, {
      en: "How this price is calculated",
      ar: "كيف نحسب هذا السعر",
      tr: "Bu fiyat nasıl hesaplanır",
      hi: "यह भाव कैसे निकाला जाता है",
    }),
    intro: pick(locale, {
      en: `Today's ${k} price in ${country} is the spot ounce in ${currency}, divided by 31.1035 g and scaled by purity. The ounce comes from Swissquote XAU/USD, then live PAXG/USD quotes on Binance, Coinbase and Kraken while the page is open.`,
      ar: `سعر الذهب ${k} اليوم في ${country} هو سعر الأونصة الفوري بـ${currency}، مقسومًا على 31.1035 جرامًا ومضروبًا بنسبة النقاء. ويأتي سعر الأونصة من Swissquote (XAU/USD)، ثم من أسعار PAXG/USD اللحظية في Binance وCoinbase وKraken ما دامت الصفحة مفتوحة.`,
      fr: `Prix de l'or ${k} aujourd'hui – ${country}, en ${currency} : l'once spot mondiale (médiane en direct de Binance, Coinbase et Kraken via PAXG/USD) convertie en ${currency} au taux de change horaire, divisée par 31,1035 g et pondérée par la pureté.`,
      tr: `Bugün ${country} için ${k} altın fiyatı, ${currency} cinsinden spot onsun 31,1035 grama bölünüp saflık oranıyla çarpılmasıdır. Ons fiyatı Swissquote XAU/USD'den gelir; sayfa açıkken Binance, Coinbase ve Kraken'deki canlı PAXG/USD kotasyonlarını izler.`,
      ur: `${country} میں آج ${k} سونے کی قیمت ${currency} میں: عالمی اسپاٹ اونس (Binance، Coinbase اور Kraken کا PAXG/USD کے ذریعے لائیو میڈین) گھنٹہ وار شرحِ مبادلہ پر ${currency} میں تبدیل، پھر 31.1035 گرام پر تقسیم اور خلوص کے تناسب سے ضرب۔`,
      hi: `आज ${country} में ${k} सोने का भाव ${currency} में स्पॉट औंस को 31.1035 ग्राम से भाग देकर शुद्धता से गुणा करके निकलता है। औंस भाव Swissquote XAU/USD से आता है, फिर पेज खुला रहने तक Binance, Coinbase और Kraken के लाइव PAXG/USD भावों के साथ चलता है।`,
    }),
    currencyNote: pick(locale, {
      en: `All prices are in ${currency} at the day's mid-market rate from open data, before making charges and tax.`,
      ar: `كل الأسعار بـ${currency} بسعر الصرف المتوسط لليوم من بيانات مفتوحة، قبل المصنعية والضريبة.`,
      fr: `Tous les prix sont en ${currency}. Le taux de change est actualisé toutes les heures à partir de données ouvertes ; le montant affiché est le prix spot, hors façon et taxes.`,
      tr: `Tüm fiyatlar, açık verilerden alınan günün orta piyasa kuruyla ${currency} cinsindendir; işçilik ve vergi hariçtir.`,
      ur: `تمام قیمتیں ${currency} میں۔ شرحِ مبادلہ اوپن ڈیٹا سے ہر گھنٹے اپ ڈیٹ ہوتی ہے؛ دکھائی گئی قیمت بناوائی اور ٹیکس سے پہلے کی اسپاٹ قیمت ہے۔`,
      hi: `सभी भाव ${currency} में, ओपन डेटा की उस दिन की मध्य-बाज़ार दर पर, मेकिंग चार्ज और टैक्स से पहले।`,
    }),
  };
}

/** Market-note section labels. */
export function marketNoteText(locale: string, country: string) {
  return {
    aria: pick(locale, {
      en: "Local market notes",
      ar: "ملاحظات السوق المحلي",
      fr: "Notes sur le marché local",
      tr: "Yerel piyasa notları",
      ur: "مقامی مارکیٹ نوٹس",
      hi: "स्थानीय बाज़ार नोट्स",
    }),
    heading: pick(locale, {
      en: `${country} gold market`,
      ar: `سوق الذهب في ${country}`,
      fr: `Marché de l'or – ${country}`,
      tr: `${country} altın piyasası`,
      ur: `${country} کی سونے کی مارکیٹ`,
      hi: `${country} का सोना बाज़ार`,
    }),
  };
}

/** Static FAQ block rendered inline on every country×karat page. */
export function headerFaq(locale: string, { karat, country, currency }: CountryPageCtx) {
  const k = karatLabel(locale, karat);
  return {
    heading: pick(locale, {
      en: `Common questions about ${k} gold in ${country}`,
      ar: `أسئلة شائعة عن سعر الذهب ${k} في ${country}`,
      fr: `Questions fréquentes sur l'or ${k} – ${country}`,
      tr: `${country} ${k} altın hakkında sık sorulan sorular`,
      ur: `${country} میں ${k} سونے کے بارے میں عام سوالات`,
      hi: `${country} में ${k} सोने से जुड़े आम सवाल`,
    }),
    items: [
      {
        q: pick(locale, {
          en: `How is the ${k} gold price in ${country} calculated?`,
          ar: `كيف يُحسب سعر الذهب ${k} في ${country}؟`,
          fr: `Comment le prix de l'or ${k} est-il calculé pour ${country} ?`,
          tr: `${country} ${k} altın fiyatı nasıl hesaplanır?`,
          ur: `${country} میں ${k} سونے کی قیمت کیسے نکالی جاتی ہے؟`,
          hi: `${country} में ${k} सोने का भाव कैसे निकाला जाता है?`,
        }),
        a: pick(locale, {
          en: `Spot ounce (XAU/USD) ÷ 31.1035 g × purity × ${currency}/USD rate. The spot price comes from Swissquote, refreshed at least every five minutes, then follows live PAXG/USD quotes on Binance, Coinbase and Kraken while the page is open.`,
          ar: `سعر الأونصة الفوري (XAU/USD) ÷ 31.1035 جرام × نسبة النقاء × سعر صرف ${currency}/USD. يأتي السعر الفوري من Swissquote ويُحدَّث كل خمس دقائق على الأقل، ثم يتبع أسعار PAXG/USD اللحظية في Binance وCoinbase وKraken ما دامت الصفحة مفتوحة.`,
          fr: `Le prix au gramme de l'or ${k} pour ${country} se calcule ainsi : prix spot de l'once (XAU/USD) ÷ 31,1035 g × taux de pureté × taux de change ${currency}/USD. Le prix spot provient de Binance, Coinbase et Kraken via PAXG/USD et est actualisé chaque seconde.`,
          tr: `Spot ons fiyatı (XAU/USD) ÷ 31,1035 g × saflık oranı × ${currency}/USD kuru. Spot fiyat Swissquote'tan gelir ve en az beş dakikada bir yenilenir; sayfa açıkken Binance, Coinbase ve Kraken'deki canlı PAXG/USD kotasyonlarını izler.`,
          ur: `${country} میں ${k} فی گرام قیمت یوں نکلتی ہے: اسپاٹ اونس قیمت (XAU/USD) ÷ 31.1035 گرام × خلوص کا تناسب × ${currency}/USD شرحِ مبادلہ۔ اسپاٹ قیمت Binance، Coinbase اور Kraken سے PAXG/USD کے ذریعے لی جاتی ہے اور ہر سیکنڈ تازہ ہوتی ہے۔`,
          hi: `स्पॉट औंस भाव (XAU/USD) ÷ 31.1035 ग्राम × शुद्धता अनुपात × ${currency}/USD दर। स्पॉट भाव Swissquote से आता है और कम से कम हर पाँच मिनट में ताज़ा होता है, फिर पेज खुला रहने तक Binance, Coinbase और Kraken के लाइव PAXG/USD भावों के साथ चलता है।`,
        }),
      },
      {
        q: pick(locale, {
          en: `Why does the gold price differ between shops in ${country}?`,
          ar: `لماذا يختلف سعر الذهب بين محلات ${country}؟`,
          fr: `Pourquoi le prix de l'or varie-t-il d'une bijouterie à l'autre (${country}) ?`,
          tr: `${country} içinde altın fiyatı kuyumcudan kuyumcuya neden değişir?`,
          ur: `${country} میں دکانوں کے درمیان سونے کی قیمت مختلف کیوں ہوتی ہے؟`,
          hi: `${country} में दुकानों के बीच सोने का भाव अलग क्यों होता है?`,
        }),
        a: pick(locale, {
          en: `Spot gold costs the same in every shop. Prices differ on making charges (5-30 local units per gram), margin (3-10%) and local tax where it applies; the price here is the floor before those add-ons.`,
          ar: `السعر الفوري واحد في كل المحلات. ويأتي الفرق من المصنعية (5-30 وحدة عملة محلية للجرام) وهامش البائع (3-10%) والضريبة المحلية إن وجدت؛ والسعر هنا هو الحد الأدنى قبل هذه الإضافات.`,
          fr: `Le prix spot brut est identique pour toutes les bijouteries. L'écart vient de trois facteurs : (1) la façon (5 à 30 unités monétaires locales par gramme), (2) la marge du détaillant (3 à 10 %), (3) la taxe locale le cas échéant. Le prix affiché ici est la référence plancher avant tout supplément.`,
          tr: `Spot fiyat her kuyumcuda aynıdır. Fark işçilikten (gram başına 5-30 yerel para birimi), perakendeci marjından (%3-10) ve varsa yerel vergiden doğar; buradaki fiyat bu eklemeler öncesi tabandır.`,
          ur: `خام اسپاٹ قیمت تمام دکانوں پر یکساں ہے۔ فرق تین وجوہات سے آتا ہے: (1) بناوائی (فی گرام 5-30 مقامی کرنسی یونٹ)، (2) خوردہ فروش کا منافع (3-10%)، (3) اگر لاگو ہو تو مقامی ٹیکس۔ یہاں دکھائی گئی قیمت کسی بھی اضافے سے پہلے کی بنیادی حوالہ قیمت ہے۔`,
          hi: `स्पॉट भाव हर दुकान पर एक जैसा है। फ़र्क़ मेकिंग चार्ज (5-30 स्थानीय मुद्रा इकाई प्रति ग्राम), खुदरा मार्जिन (3-10%) और लागू हो तो स्थानीय टैक्स से आता है; यहाँ का भाव इन जोड़ों से पहले का न्यूनतम स्तर है।`,
        }),
      },
      {
        q: pick(locale, {
          en: `How often is the ${country} gold price updated?`,
          ar: `كم مرة يُحدّث سعر الذهب لـ${country}؟`,
          fr: `À quelle fréquence le prix de l'or (${country}) est-il mis à jour ?`,
          tr: `${country} altın fiyatı ne sıklıkla güncellenir?`,
          ur: `${country} کے سونے کی قیمت کتنی بار اپ ڈیٹ ہوتی ہے؟`,
          hi: `${country} का सोने का भाव कितनी बार अपडेट होता है?`,
        }),
        a: pick(locale, {
          en: `At least every five minutes from Swissquote, and several times a second from live PAXG/USD quotes while the page is open. The ${currency}/USD rate is the day's mid-market rate from the open-source currency-api feed.`,
          ar: `كل خمس دقائق على الأقل من Swissquote، وعدة مرات في الثانية من أسعار PAXG/USD اللحظية ما دامت الصفحة مفتوحة. وسعر صرف ${currency}/USD هو السعر المتوسط لليوم من مصدر currency-api المفتوح المصدر.`,
          fr: `Le prix spot de l'once est actualisé en temps réel via WebSocket (plusieurs fois par seconde). Le taux ${currency}/USD est actualisé toutes les heures à partir des données ouvertes des banques centrales. Le tableau ci-dessus reflète le dernier prix disponible.`,
          tr: `Swissquote'tan en az beş dakikada bir; sayfa açıkken canlı PAXG/USD kotasyonlarıyla saniyede birkaç kez. ${currency}/USD kuru, açık kaynaklı currency-api akışından günün orta piyasa kurudur.`,
          ur: `اسپاٹ اونس قیمت WebSocket کے ذریعے حقیقی وقت میں (سیکنڈ میں کئی بار) تازہ ہوتی ہے۔ ${currency}/USD شرحِ مبادلہ مرکزی بینکوں کے اوپن ڈیٹا سے ہر گھنٹے اپ ڈیٹ ہوتی ہے۔ اوپر کا جدول تازہ ترین دستیاب قیمت دکھاتا ہے۔`,
          hi: `Swissquote से कम से कम हर पाँच मिनट में, और पेज खुला रहने तक लाइव PAXG/USD भावों से सेकंड में कई बार। ${currency}/USD दर ओपन-सोर्स currency-api फ़ीड से दिन की मध्य-बाज़ार दर है।`,
        }),
      },
    ],
  };
}

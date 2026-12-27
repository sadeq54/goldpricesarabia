import type { Article } from "@/content/news/articles";

/**
 * Our own measurements, first published 2026-12-27. Every figure was computed
 * from the sources listed under each article: the shop table from the boards
 * read on that day, the holding table from 6,606 daily COMEX closes (the series
 * behind /historical-gold-prices).
 */

const AUTHOR = {
  name: "Sadeq Sayed Ahmad",
  url: "/about/sadeq",
  image: "/author/sadeq.jpeg",
};

export const RESEARCH_ARTICLES: Article[] = [
  {
    slug: "gold-shop-price-vs-world-price-seven-markets",
    publishedAt: "2026-12-27T05:30:00Z",
    title_en: "How Much Do Gold Shops Add to the World Price? Seven Markets Measured",
    title_ar: "كم تزيد محلات الذهب على السعر العالمي؟ قياس سبعة أسواق",
    description_en:
      "On 27 December 2026 we compared shop prices in Jordan, Egypt, Syria, the UAE, Turkey, Iraq and Yemen with the world price. Five markets sat 1.7% to 3.6% above it. The gap between selling and buying prices ranged from 0.5% to 11.9%.",
    description_ar:
      "في 27 ديسمبر 2026 قارنّا أسعار محلات الذهب في الأردن ومصر وسوريا والإمارات وتركيا والعراق واليمن بالسعر العالمي. خمسة أسواق كانت أعلى منه بين 1.7% و3.6%، والفرق بين سعر البيع وسعر الشراء تراوح بين 0.5% و11.9%.",
    tags: ["research", "shop-price", "spread", "jordan", "egypt"],
    author: AUTHOR,
    sources: [
      { title: "رؤيا الإخباري — أسعار الذهب (نقابة أصحاب محلات الحلي والمجوهرات، الأردن)", url: "https://royanews.tv/goldprice" },
      { title: "الهيئة العامة لإدارة المعادن الثمينة — نشرة الأسعار (سوريا)", url: "https://pma.gov.sy/prices" },
      { title: "iSagha — أسعار السوق (مصر)", url: "https://market.isagha.com/prices" },
      { title: "Dubai City of Gold — Today's gold rate (Dubai Jewellery Group)", url: "https://dubaicityofgold.com/" },
      { title: "Truncgil Finans — Altın fiyatları (Türkiye)", url: "https://finans.truncgil.com/" },
      { title: "iraqsm — سعر مثقال الذهب (العراق)", url: "https://iraqsm.com/gold" },
      { title: "ye-rial — أسعار الصرف والذهب (اليمن)", url: "https://ye-rial.com/" },
    ],
    body_en: `In five of the seven markets we measured, a gram of gold cost between 1.7% and 3.6% more in the shop than its world value. Iraq's wholesale market added almost nothing. Yemen added more than 10%.

We read each market's own published prices on 27 December 2026 and set them against one world price: $3,636.40 an ounce, the last quote before the weekend. At that price a gram of 21K gold is worth $102.30.

## What did each market charge?

| Market | Shops sell | Shops buy | Above world value |
|---|---|---|---|
| Jordan (dinar) | 74.60 | 71.30 | 2.8% |
| Egypt (pound) | 5,630 | 5,580 | 2.1% |
| Syria (US dollar) | 104 | 102 | 1.7% |
| UAE (dirham) | 389.25 | not published | 3.6% |
| Turkey (lira, 22K bracelet) | 5,701 | 5,504 | 3.1% |
| Iraq (dinar, per mithqal) | 863,000 | 859,000 | 0.0% |
| Yemen, Sanaa (rial) | 60,500 | 56,400 | 11.0% |
| Yemen, Aden (rial) | 185,000 | 163,000 | 14.5% |

Prices are for one gram of 21K gold. Two rows differ: Turkey's is a 22K bracelet, and Iraq sells by the mithqal of five grams.

None of these prices includes the making charge. A jeweller adds that on top, and it depends on the piece.

## Why does the gap between selling and buying matter more?

The premium over the world price is what you pay to get in. The gap between the shop's selling and buying price is what you lose if you turn round and sell the same day.

| Market | Gap between selling and buying price |
|---|---|
| Iraq (wholesale) | 0.5% |
| Egypt | 0.9% |
| Syria | 1.9% |
| Turkey, 22K bracelet | 3.5% |
| Jordan | 4.4% |
| Yemen, Sanaa | 6.8% |
| Yemen, Aden | 11.9% |

Take ten grams of 21K. In Amman you would pay 746 dinars and get 713 back, so 33 dinars are gone before any making charge. In Cairo you would pay 56,300 pounds and get 55,800 back, a loss of 500 pounds.

Two markets can look equally expensive on the board and still treat you very differently on the way out. Jordan and Egypt are both 2% to 3% above the world value, but a Jordanian seller gives up almost five times as much.

## Why does Iraq look so cheap?

The Iraqi figure is Baghdad's wholesale quote, not a shop window. The same page puts shops at 865,000 to 875,000 dinars a mithqal, which is 0.2% to 1.4% above the world value.

The dollar rate matters here too. Baghdad exchange shops sold 100 dollars for 168,750 dinars on 23 December. At that market rate the wholesale price matches the world price. At the lower rate in international currency feeds, gold in Baghdad would seem about 11% overpriced, and that would be wrong.

## Why is Yemen so far above?

Yemen has two rials. Old notes in Sanaa trade near 533 to the dollar and new notes in Aden near 1,579, so we used each city's own rate. The premium that remains is large, and so is the disagreement between sources: other Yemeni price trackers publish lower figures. Read those two rows as one tracker's numbers, not as the settled market price.

## How we measured

- Dates: we read the boards on 27 December. The prices in Jordan, Egypt and Syria had last changed on 26 December.
- World price: Swissquote's last spot quote before the weekend, $3,636.40, stamped Friday 25 December 2026.
- World value of a gram: the ounce price ÷ 31.1035 × the karat's gold content (21K is 87.5%, 22K is 91.7%).
- Currency: the dollar rate each market really uses. That is the bank rate for Jordan, Egypt and the UAE, the feed's own rate for Turkey, the city rate for Yemen and the exchange-shop rate for Iraq. Syria's authority publishes a dollar price, so no conversion was needed.
- Shop prices: Jordan's jewellers' syndicate as Roya News publishes it, Syria's precious-metals authority, the iSagha market table in Egypt, the Dubai Jewellery Group's suggested retail rate, Truncgil's feed for Turkey, iraqsm for Iraq and ye-rial for Yemen.

The dollar rate and the world value we compared each price with:

| Market | One US dollar | World value |
|---|---|---|
| Jordan | 0.709 | 72.53 |
| Egypt | 53.88 | 5,512 |
| Syria | priced in dollars | 102.30 |
| UAE | 3.6725 | 375.69 |
| Turkey | 51.62 | 5,533 |
| Iraq | 1,687.5 | 863,100 |
| Yemen, Sanaa | 533 | 54,525 |
| Yemen, Aden | 1,579 | 161,530 |

This is one weekend's reading. Shop margins widen when the price moves fast, so the percentages will not stay exactly here.

## What to do with this before you buy

1. Open your country's page, for example [Jordan](/jordan/gold-price/21k) or [Egypt](/egypt/gold-price/21k), and note the selling and buying price.
2. Ask the shop for both numbers, not only the selling price.
3. Subtract one from the other. That is what a change of mind costs per gram.
4. Ask for the making charge separately. Our [guide to making charges](/news/making-charges-explained) explains what is normal.`,
    body_ar: `في خمسة من الأسواق السبعة التي قسناها كان جرام الذهب في المحل أغلى من قيمته العالمية بين 1.7% و3.6%. سوق الجملة في العراق لم يزد شيئًا يُذكر، أما اليمن فزاد أكثر من 10%.

قرأنا الأسعار التي تنشرها كل سوق بنفسها في 27 ديسمبر 2026 وقارنّاها بسعر عالمي واحد: 3,636.40 دولار للأونصة، وهو آخر سعر قبل عطلة نهاية الأسبوع. وعند هذا السعر تبلغ قيمة جرام عيار 21 نحو 102.30 دولار.

## كم كان السعر في كل سوق؟

| السوق | المحل يبيع | المحل يشتري | الزيادة على العالمي |
|---|---|---|---|
| الأردن (دينار) | 74.60 | 71.30 | 2.8% |
| مصر (جنيه) | 5,630 | 5,580 | 2.1% |
| سوريا (دولار) | 104 | 102 | 1.7% |
| الإمارات (درهم) | 389.25 | غير منشور | 3.6% |
| تركيا (ليرة، سوار عيار 22) | 5,701 | 5,504 | 3.1% |
| العراق (دينار، للمثقال) | 863,000 | 859,000 | 0.0% |
| اليمن، صنعاء (ريال) | 60,500 | 56,400 | 11.0% |
| اليمن، عدن (ريال) | 185,000 | 163,000 | 14.5% |

الأسعار لجرام واحد من عيار 21. ويختلف سطران: سعر تركيا لسوار عيار 22، والعراق يبيع بالمثقال، وهو خمسة جرامات.

لا يشمل أي من هذه الأسعار المصنعية. يضيفها الصائغ فوق السعر، وتختلف من قطعة إلى أخرى.

## لماذا الفرق بين البيع والشراء أهم؟

الزيادة على السعر العالمي هي ما تدفعه عند الدخول. أما الفرق بين سعر البيع وسعر الشراء فهو ما تخسره لو عدت وبعت القطعة في اليوم نفسه.

| السوق | الفرق بين سعر البيع وسعر الشراء |
|---|---|
| العراق (جملة) | 0.5% |
| مصر | 0.9% |
| سوريا | 1.9% |
| تركيا، سوار عيار 22 | 3.5% |
| الأردن | 4.4% |
| اليمن، صنعاء | 6.8% |
| اليمن، عدن | 11.9% |

خذ عشرة جرامات من عيار 21. في عمّان تدفع 746 دينارًا وتسترد 713، أي تخسر 33 دينارًا قبل حساب المصنعية. وفي القاهرة تدفع 56,300 جنيه وتسترد 55,800، أي تخسر 500 جنيه.

قد يبدو سوقان متساويين في الغلاء على لوحة الأسعار ثم يختلفان كثيرًا عند البيع. الأردن ومصر كلاهما أعلى من القيمة العالمية بنحو 2% إلى 3%، لكن البائع في الأردن يتنازل عن نحو خمسة أضعاف ما يتنازل عنه البائع في مصر.

## لماذا يبدو العراق رخيصًا؟

الرقم العراقي هو سعر الجملة في بغداد، لا سعر واجهة المحل. والصفحة نفسها تضع سعر المحلات بين 865,000 و875,000 دينار للمثقال، أي أعلى من القيمة العالمية بين 0.2% و1.4%.

وسعر الدولار مهم هنا أيضًا. باعت محال الصيرفة في بغداد كل 100 دولار بـ168,750 دينارًا في 23 ديسمبر. وبسعر السوق هذا يتطابق سعر الجملة مع السعر العالمي. أما بالسعر الأقل الذي تعرضه خدمات العملات الدولية فسيبدو الذهب في بغداد أغلى بنحو 11%، وهذا غير صحيح.

## لماذا يرتفع اليمن إلى هذا الحد؟

في اليمن ريالان. الطبعة القديمة في صنعاء تُتداول قرب 533 ريالًا للدولار، والطبعة الجديدة في عدن قرب 1,579، لذلك استخدمنا سعر كل مدينة. والزيادة المتبقية كبيرة، وكذلك الاختلاف بين المصادر: فمواقع يمنية أخرى تنشر أرقامًا أقل. اقرأ هذين السطرين على أنهما أرقام موقع واحد لا سعر السوق النهائي.

## كيف قسنا

- التواريخ: قرأنا الأسعار في 27 ديسمبر، وكان آخر تغيير في أسعار الأردن ومصر وسوريا في 26 ديسمبر.
- السعر العالمي: آخر سعر فوري من Swissquote قبل العطلة، 3,636.40 دولار، بتاريخ الجمعة 25 ديسمبر 2026.
- القيمة العالمية للجرام: سعر الأونصة ÷ 31.1035 × نسبة الذهب في العيار (عيار 21 هو 87.5%، وعيار 22 هو 91.7%).
- العملة: سعر الدولار الذي تستخدمه كل سوق فعلًا. وهو سعر البنوك في الأردن ومصر والإمارات، وسعر المصدر نفسه في تركيا، وسعر المدينة في اليمن، وسعر محال الصيرفة في العراق. أما الهيئة السورية فتنشر سعرًا بالدولار، فلم نحتج إلى تحويل.
- أسعار المحلات: نقابة أصحاب محلات الحلي والمجوهرات في الأردن كما تنشرها رؤيا، والهيئة العامة لإدارة المعادن الثمينة في سوريا، وجدول سوق آي صاغة في مصر، والسعر الاسترشادي لمجموعة دبي للذهب والمجوهرات، وتغذية Truncgil في تركيا، وموقع iraqsm في العراق، وموقع ye-rial في اليمن.

سعر الدولار والقيمة العالمية اللذان قارنّا بهما كل سعر:

| السوق | الدولار الواحد | القيمة العالمية |
|---|---|---|
| الأردن | 0.709 | 72.53 |
| مصر | 53.88 | 5,512 |
| سوريا | مسعّر بالدولار | 102.30 |
| الإمارات | 3.6725 | 375.69 |
| تركيا | 51.62 | 5,533 |
| العراق | 1,687.5 | 863,100 |
| اليمن، صنعاء | 533 | 54,525 |
| اليمن، عدن | 1,579 | 161,530 |

هذه قراءة عطلة نهاية أسبوع واحدة. وتتسع هوامش المحلات حين يتحرك السعر بسرعة، فلن تبقى النسب كما هي تمامًا.

## ماذا تفعل بهذه الأرقام قبل الشراء؟

1. افتح صفحة بلدك، مثل [الأردن](/jordan/gold-price/21k) أو [مصر](/egypt/gold-price/21k)، وسجّل سعر البيع وسعر الشراء.
2. اسأل المحل عن الرقمين معًا، لا عن سعر البيع فقط.
3. اطرح أحدهما من الآخر. هذه هي كلفة تغيير رأيك لكل جرام.
4. اطلب المصنعية منفصلة عن سعر الذهب. ويشرح [دليل المصنعية](/news/making-charges-explained) ما هو معتاد.`,
  },
  {
    slug: "how-often-gold-buyers-lose-money-26-years",
    publishedAt: "2026-12-27T05:00:00Z",
    title_en: "How Often Do Gold Buyers Lose Money? 26 Years of Daily Prices, Counted",
    title_ar: "كم مرة يخسر من يشتري الذهب؟ 26 سنة من الأسعار اليومية",
    description_en:
      "We checked every trading day since August 2000. One purchase in four was worth less a year later, and only 1.6% were worth less after ten years. Buyers of August 2011 waited almost nine years to get their price back.",
    description_ar:
      "فحصنا كل يوم تداول منذ أغسطس 2000. واحدة من كل أربع عمليات شراء كانت قيمتها أقل بعد سنة، و1.6% فقط كانت أقل بعد عشر سنوات. ومن اشترى في أغسطس 2011 انتظر نحو تسع سنوات ليستعيد سعره.",
    tags: ["research", "history", "holding-period", "savings"],
    author: AUTHOR,
    sources: [
      { title: "Yahoo Finance — GC=F, COMEX gold futures, daily closes", url: "https://finance.yahoo.com/quote/GC=F/history/" },
      { title: "CME Group — Gold futures", url: "https://www.cmegroup.com/markets/metals/precious/gold.html" },
    ],
    body_en: `One purchase in four was worth less a year later. After ten years, only 1.6% were.

We took 6,606 daily closing prices of COMEX gold, from 30 August 2000 to 24 December 2026, treated every one of those days as a purchase, and looked up the price one month to ten years later.

## How often was gold lower later on?

| Time held | Days counted | Worth less than on the day of purchase | Middle result | Worst result |
|---|---|---|---|---|
| 1 month | 6,585 | 43.5% | +0.8% | −19.6% |
| 6 months | 6,478 | 30.2% | +5.7% | −27.1% |
| 1 year | 6,355 | 24.9% | +11.2% | −29.1% |
| 3 years | 5,851 | 16.5% | +44.8% | −39.6% |
| 5 years | 5,348 | 17.7% | +68.1% | −32.9% |
| 10 years | 4,091 | 1.6% | +106.5% | −8.0% |

Over a month, gold is close to a coin toss. Time helped, but not in a straight line: five years was no safer than three, because gold needed almost nine years to get back to its August 2011 price.

## Which years were bad years to buy?

The losses came in clusters. Of the days in 2012, 94% were followed by a lower price a year later. For 2013 it was 90%, and for 2014 it was 95%. Two milder stretches came later: 40% to 47% of the days from 2016 to 2018, then 49% in 2020 and 60% in 2021.

In nine other years, not one day was followed by a lower price a year later: 2001, 2002, 2003, 2005, 2009, 2010, 2019, 2023 and 2024.

All 67 days that were still lower after ten years fell between 9 August 2011 and 27 November 2012, around the peak.

## What was the longest wait?

Gold closed at $1,888.70 on 22 August 2011. It did not close higher until 23 July 2020, at $1,890.00. That is eight years and eleven months. On the way, on 17 December 2015, the price was down 44.4%.

A new wait is running now. The highest close so far was $5,318.40 on 29 January 2026. On 24 December 2026 gold closed at $3,646.70, which is 31.4% lower. The [2026 page](/historical-gold-prices/2026) has the year month by month.

## What does the shop's margin change?

The table above compares market prices. A real buyer pays the shop's selling price and gets its lower buying price back. In our [comparison of seven markets](/news/gold-shop-price-vs-world-price-seven-markets) that gap was 4.4% in Jordan and 0.9% in Egypt. Counting it changes the picture, most of all for short periods:

| Time held | No margin | 0.9% gap | 4.4% gap |
|---|---|---|---|
| 1 month | 43.5% | 50.8% | 78.1% |
| 1 year | 24.9% | 26.7% | 34.7% |
| 3 years | 16.5% | 17.0% | 20.0% |
| 5 years | 17.7% | 18.2% | 19.7% |
| 10 years | 1.6% | 1.9% | 3.1% |

With a 4.4% gap, nearly four in five purchases were behind after a month. The making charge on jewellery comes on top, and shops rarely pay it back.

## What these numbers do not tell you

- They are in US dollars. If your currency lost value, as the Egyptian pound did, the result in your own money was different.
- They are futures closing prices, not shop prices, and they ignore storage and insurance.
- They are not adjusted for inflation. A dollar in 2026 buys less than a dollar in 2000.
- The periods overlap, so neighbouring days tell almost the same story. The count describes what happened. It is not a forecast.

This is history, not advice to buy or sell.

## Check it yourself

Every year since 2000 has its own page with monthly prices in our [gold price history](/historical-gold-prices), built from the same daily closes. For each day we took the first close on or after the same calendar date one, six, twelve, 36, 60 and 120 months later.`,
    body_ar: `واحدة من كل أربع عمليات شراء كانت قيمتها أقل بعد سنة. وبعد عشر سنوات انخفضت النسبة إلى 1.6% فقط.

أخذنا 6,606 أسعار إغلاق يومية للذهب في COMEX، من 30 أغسطس 2000 إلى 24 ديسمبر 2026، واعتبرنا كل يوم منها عملية شراء، ثم نظرنا إلى السعر بعد مدة من شهر إلى عشر سنوات.

## كم مرة كان الذهب أقل لاحقًا؟

| مدة الاحتفاظ | الأيام المحسوبة | أقل من سعر يوم الشراء | النتيجة الوسطى | أسوأ نتيجة |
|---|---|---|---|---|
| شهر | 6,585 | 43.5% | +0.8% | −19.6% |
| 6 أشهر | 6,478 | 30.2% | +5.7% | −27.1% |
| سنة | 6,355 | 24.9% | +11.2% | −29.1% |
| 3 سنوات | 5,851 | 16.5% | +44.8% | −39.6% |
| 5 سنوات | 5,348 | 17.7% | +68.1% | −32.9% |
| 10 سنوات | 4,091 | 1.6% | +106.5% | −8.0% |

خلال شهر واحد يقترب الأمر من رمي عملة معدنية. وساعد الوقت المشتري، لكن ليس بخط مستقيم: خمس سنوات لم تكن أكثر أمانًا من ثلاث، لأن الذهب احتاج نحو تسع سنوات ليعود إلى سعر أغسطس 2011.

## ما أسوأ السنوات للشراء؟

جاءت الخسائر متجمّعة. 94% من أيام 2012 تبعها سعر أقل بعد سنة، و90% من أيام 2013، و95% من أيام 2014. وجاءت بعدها فترتان أخف: بين 40% و47% من الأيام في السنوات 2016 إلى 2018، ثم 49% في 2020 و60% في 2021.

وفي تسع سنوات أخرى لم يتبع أي يوم سعر أقل بعد سنة: 2001 و2002 و2003 و2005 و2009 و2010 و2019 و2023 و2024.

أما الأيام الـ67 التي ظل السعر بعدها أقل حتى بعد عشر سنوات فتقع كلها بين 9 أغسطس 2011 و27 نوفمبر 2012، أي حول القمة.

## ما أطول انتظار؟

أغلق الذهب عند 1,888.70 دولار في 22 أغسطس 2011، ولم يغلق أعلى من ذلك إلا في 23 يوليو 2020 عند 1,890.00 دولار. أي بعد ثماني سنوات وأحد عشر شهرًا. وفي الطريق، في 17 ديسمبر 2015، كان السعر أقل بنسبة 44.4%.

وهناك انتظار جديد الآن. أعلى إغلاق حتى اليوم كان 5,318.40 دولار في 29 يناير 2026. وفي 24 ديسمبر 2026 أغلق الذهب عند 3,646.70 دولار، أي أقل بنسبة 31.4%. وتجد السنة شهرًا بشهر في [صفحة 2026](/historical-gold-prices/2026).

## ماذا يغيّر هامش المحل؟

يقارن الجدول أعلاه أسعار السوق. أما المشتري الحقيقي فيدفع سعر البيع في المحل ويسترد سعر الشراء الأقل. وفي [مقارنتنا لسبعة أسواق](/news/gold-shop-price-vs-world-price-seven-markets) كان هذا الفرق 4.4% في الأردن و0.9% في مصر. وإضافته تغيّر الصورة، خاصة في المدد القصيرة:

| مدة الاحتفاظ | بلا هامش | فرق 0.9% | فرق 4.4% |
|---|---|---|---|
| شهر | 43.5% | 50.8% | 78.1% |
| سنة | 24.9% | 26.7% | 34.7% |
| 3 سنوات | 16.5% | 17.0% | 20.0% |
| 5 سنوات | 17.7% | 18.2% | 19.7% |
| 10 سنوات | 1.6% | 1.9% | 3.1% |

مع فرق 4.4% كانت نحو أربع من كل خمس عمليات شراء خاسرة بعد شهر. وتأتي مصنعية المشغولات فوق ذلك، ونادرًا ما يعيدها المحل عند البيع.

## ما الذي لا تقوله هذه الأرقام؟

- الأرقام بالدولار الأمريكي. إذا فقدت عملتك جزءًا من قيمتها، كما حدث للجنيه المصري، فالنتيجة بعملتك مختلفة.
- هي أسعار إغلاق عقود آجلة لا أسعار محلات، ولا تشمل كلفة الحفظ والتأمين.
- لم تُعدَّل حسب التضخم. دولار 2026 يشتري أقل مما كان يشتريه دولار 2000.
- المدد متداخلة، فالأيام المتجاورة تروي القصة نفسها تقريبًا. هذا العدّ يصف ما حدث، ولا يتوقع ما سيحدث.

هذا تاريخ، وليس نصيحة بالشراء أو البيع.

## تحقق بنفسك

لكل سنة منذ 2000 صفحة بأسعارها الشهرية في [تاريخ أسعار الذهب](/historical-gold-prices)، مبنية على أسعار الإغلاق اليومية نفسها. ولكل يوم أخذنا أول إغلاق في التاريخ نفسه أو بعده، بعد شهر و6 أشهر و12 و36 و60 و120 شهرًا.`,
  },
];

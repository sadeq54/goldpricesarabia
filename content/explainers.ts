/**
 * Short explainers for the tool pages that were numbers-only (2026-10-19, AdSense
 * review: "complete sentences and paragraphs, not only headlines").
 * Facts are stable, well-documented ones; no forecasts, no advice. tr/hi added
 * 2026-11-04: without them those pages had 54-87 words of body text.
 */
export type Explainer = { heading: string; paragraphs: string[] };
export type ExplainerSet = Record<"en" | "ar" | "tr" | "hi", Explainer>;

export const SGE_EXPLAINER: ExplainerSet = {
  en: {
    heading: "What the Shanghai Gold Exchange is",
    paragraphs: [
      "The Shanghai Gold Exchange (SGE), opened in 2002, is China's national market for physical gold. Its main contract, Au99.99, is quoted in yuan per gram, and since 2016 the exchange has also set the Shanghai Gold Benchmark Price, the yuan reference for one kilogram of gold, twice each trading day.",
      "China is the world's largest gold producer and one of its two largest consumers, and gold imports need permission from the central bank. Because metal cannot flow freely in and out, Shanghai prices can sit above or below the London price converted to yuan; that gap is called the Shanghai premium and widens when Chinese demand is strong.",
      "The figures on this page are international spot gold converted to yuan at the day's exchange rate, so they show where Shanghai would trade with no premium at all. Compare them with the SGE's own published price to see the premium on any day.",
    ],
  },
  ar: {
    heading: "ما هي بورصة شنغهاي للذهب",
    paragraphs: [
      "بورصة شنغهاي للذهب (SGE)، التي افتُتحت عام 2002، هي السوق الوطنية الصينية للذهب الفعلي. يُسعَّر عقدها الرئيسي Au99.99 باليوان للجرام، ومنذ 2016 تحدد البورصة أيضًا «سعر شنغهاي المرجعي للذهب»، وهو المرجع باليوان لكيلوجرام الذهب، مرتين في كل يوم تداول.",
      "الصين أكبر منتج للذهب في العالم وأحد أكبر مستهلكَين له، ويحتاج استيراد الذهب إليها إلى إذن من البنك المركزي. ولأن المعدن لا يتدفق بحرية إلى داخل الصين وخارجها، قد يكون سعر شنغهاي أعلى أو أقل من سعر لندن بعد تحويله إلى اليوان، ويُسمى هذا الفرق «علاوة شنغهاي» ويتسع عندما يقوى الطلب الصيني.",
      "الأرقام في هذه الصفحة هي السعر الفوري العالمي محوّلًا إلى اليوان بسعر صرف اليوم، أي أنها تبيّن أين سيتداول ذهب شنغهاي من دون أي علاوة. قارنها بالسعر الذي تنشره البورصة نفسها لترى العلاوة في أي يوم.",
    ],
  },
  tr: {
    heading: "Şanghay Altın Borsası nedir",
    paragraphs: [
      "2002'de açılan Şanghay Altın Borsası (SGE), Çin'in fiziki altın için kurulmuş ulusal piyasasıdır. Ana sözleşmesi Au99.99, gram başına yuan olarak fiyatlanır; borsa 2016'dan beri her işlem gününde iki kez, bir kilogram altın için yuan cinsinden referans olan Şanghay Altın Referans Fiyatı'nı da belirler.",
      "Çin dünyanın en büyük altın üreticisi ve en büyük iki tüketicisinden biridir; altın ithalatı merkez bankasının iznine bağlıdır. Metal ülkeye serbestçe girip çıkamadığı için Şanghay fiyatı, yuana çevrilmiş Londra fiyatının üzerinde veya altında olabilir. Bu farka Şanghay primi denir ve Çin'de talep güçlüyken açılır.",
      "Bu sayfadaki rakamlar, günün kuruyla yuana çevrilmiş uluslararası spot altın fiyatıdır; yani hiç prim olmasaydı Şanghay'ın nerede işlem göreceğini gösterir. Herhangi bir gündeki primi görmek için bunları SGE'nin kendi yayımladığı fiyatla karşılaştırın.",
    ],
  },
  hi: {
    heading: "शंघाई गोल्ड एक्सचेंज क्या है",
    paragraphs: [
      "2002 में शुरू हुआ शंघाई गोल्ड एक्सचेंज (SGE) भौतिक सोने का चीन का राष्ट्रीय बाज़ार है। इसका मुख्य अनुबंध Au99.99 युआन प्रति ग्राम में कोट होता है, और 2016 से यह एक्सचेंज हर कारोबारी दिन दो बार शंघाई गोल्ड बेंचमार्क प्राइस भी तय करता है, जो एक किलोग्राम सोने का युआन में संदर्भ भाव है।",
      "चीन दुनिया का सबसे बड़ा सोना उत्पादक और दो सबसे बड़े उपभोक्ताओं में से एक है, और सोने के आयात के लिए केंद्रीय बैंक की अनुमति ज़रूरी है। धातु चीन में बेरोकटोक आ-जा नहीं सकती, इसलिए शंघाई का भाव युआन में बदले गए लंदन भाव से ऊपर या नीचे रह सकता है। इस अंतर को शंघाई प्रीमियम कहते हैं, और चीन में मांग मज़बूत होने पर यह बढ़ जाता है।",
      "इस पेज के आँकड़े दिन की विनिमय दर पर युआन में बदला गया अंतरराष्ट्रीय स्पॉट भाव हैं, यानी वे दिखाते हैं कि बिना किसी प्रीमियम के शंघाई का भाव कहाँ होता। किसी भी दिन का प्रीमियम देखने के लिए इन्हें SGE के अपने प्रकाशित भाव से मिलाएं।",
    ],
  },
};

export const RATIO_EXPLAINER: ExplainerSet = {
  en: {
    heading: "How to read the gold/silver ratio",
    paragraphs: [
      "The ratio is the gold price divided by the silver price: how many ounces of silver one ounce of gold buys. A ratio of 80 means an ounce of gold costs as much as 80 ounces of silver.",
      "It moves a lot. It fell to about 31 in 2011, when silver spiked near $50 an ounce, and rose above 120 in March 2020, when silver collapsed in the first weeks of the pandemic. Under the bimetallic money standards of the nineteenth century, governments fixed it at about 15 or 16.",
      "A high ratio means silver is cheap compared with gold; a low ratio means it is expensive. Silver depends more on industrial demand than gold does, which is why the ratio tends to rise in recessions and fall in booms. The ratio describes the two prices; it does not predict which metal will rise next.",
    ],
  },
  ar: {
    heading: "كيف تقرأ نسبة الذهب إلى الفضة",
    paragraphs: [
      "النسبة هي سعر الذهب مقسومًا على سعر الفضة، أي عدد أونصات الفضة التي تشتريها أونصة ذهب واحدة. فالنسبة 80 تعني أن أونصة الذهب تساوي ثمن 80 أونصة فضة.",
      "وهي تتحرك كثيرًا: هبطت إلى نحو 31 عام 2011 حين قفزت الفضة قرب 50 دولارًا للأونصة، وارتفعت فوق 120 في مارس 2020 حين انهارت الفضة في الأسابيع الأولى من الجائحة. وفي أنظمة المعدنين النقدية في القرن التاسع عشر ثبّتتها الحكومات عند نحو 15 أو 16.",
      "النسبة المرتفعة تعني أن الفضة رخيصة مقارنةً بالذهب، والمنخفضة تعني أنها غالية. والفضة أكثر اعتمادًا على الطلب الصناعي من الذهب، لذلك تميل النسبة إلى الارتفاع في فترات الركود والانخفاض في فترات الازدهار. والنسبة تصف السعرين ولا تتنبأ بأي المعدنين سيرتفع بعد ذلك.",
    ],
  },
  tr: {
    heading: "Altın/gümüş oranı nasıl okunur",
    paragraphs: [
      "Oran, altın fiyatının gümüş fiyatına bölünmesidir: bir ons altının kaç ons gümüş aldığını gösterir. 80'lik bir oran, bir ons altının 80 ons gümüş kadar ettiği anlamına gelir.",
      "Oran çok hareket eder. Gümüşün onsu 50 dolara yaklaştığı 2011'de yaklaşık 31'e düştü; gümüşün pandeminin ilk haftalarında sert düştüğü Mart 2020'de ise 120'nin üzerine çıktı. On dokuzuncu yüzyılın çift metalli para sistemlerinde hükümetler oranı yaklaşık 15 veya 16'da sabitlemişti.",
      "Yüksek oran gümüşün altına göre ucuz, düşük oran ise pahalı olduğu anlamına gelir. Gümüş, altına kıyasla sanayi talebine daha bağımlıdır; bu yüzden oran durgunluklarda yükselme, canlı dönemlerde düşme eğilimindedir. Oran iki fiyatı anlatır; sıradaki yükselişin hangi metalde olacağını öngörmez.",
    ],
  },
  hi: {
    heading: "गोल्ड-सिल्वर रेशियो कैसे पढ़ें",
    paragraphs: [
      "यह रेशियो सोने के भाव को चांदी के भाव से भाग देने पर मिलता है: एक औंस सोने से कितने औंस चांदी खरीदी जा सकती है। 80 के रेशियो का मतलब है कि एक औंस सोने की कीमत 80 औंस चांदी के बराबर है।",
      "यह काफ़ी बदलता रहता है। 2011 में, जब चांदी लगभग 50 डॉलर प्रति औंस तक उछली, यह क़रीब 31 तक गिरा, और मार्च 2020 में, जब महामारी के शुरुआती हफ़्तों में चांदी तेज़ी से गिरी, यह 120 से ऊपर चला गया। उन्नीसवीं सदी की द्विधातु मुद्रा प्रणालियों में सरकारें इसे लगभग 15 या 16 पर तय रखती थीं।",
      "ऊँचे रेशियो का मतलब है कि चांदी सोने के मुक़ाबले सस्ती है, और कम रेशियो का मतलब महंगी। चांदी सोने से ज़्यादा औद्योगिक मांग पर निर्भर है, इसलिए यह रेशियो मंदी में बढ़ने और तेज़ी के दौर में घटने की प्रवृत्ति रखता है। रेशियो दोनों भावों का हाल बताता है; यह नहीं बताता कि आगे कौन-सी धातु चढ़ेगी।",
    ],
  },
};

export const METALS_EXPLAINER: ExplainerSet = {
  en: {
    heading: "Four precious metals, four different markets",
    paragraphs: [
      "All four are quoted in US dollars per troy ounce (31.1035 g), and the prices here are Swissquote spot quotes, re-read at least every five minutes. Gold is bought mainly as jewellery, bars and coins, and by central banks as a reserve asset.",
      "Silver is cheaper and far more volatile, and more than half of its demand comes from industry: electronics, solar panels and brazing alloys. Palladium goes mostly into the catalytic converters that clean car exhaust, and those converters are also platinum's largest single use, so both prices follow car production and emission rules more than inflation or interest rates.",
      "Supply of the last two is concentrated: South Africa mines most of the world's platinum, and Russia and South Africa together produce most of its palladium. A mine strike or a sanction can therefore move these prices sharply in a way it rarely moves gold.",
    ],
  },
  ar: {
    heading: "أربعة معادن ثمينة وأربعة أسواق مختلفة",
    paragraphs: [
      "تُسعَّر المعادن الأربعة بالدولار الأمريكي للأونصة الترويسية (31.1035 جرامًا)، والأسعار هنا أسعار Swissquote الفورية التي يُعاد قراءتها كل خمس دقائق على الأقل. ويُشترى الذهب أساسًا حليًّا وسبائك وعملات، وتحتفظ به البنوك المركزية أصلًا احتياطيًا.",
      "الفضة أرخص وأكثر تقلبًا بكثير، وأكثر من نصف الطلب عليها صناعي: الإلكترونيات والألواح الشمسية وسبائك اللحام. أما البلاديوم فيذهب معظمه إلى المحوّلات الحفّازة التي تنقّي عوادم السيارات، وهي أيضًا أكبر استخدام منفرد للبلاتين، لذا تتبع أسعارهما إنتاج السيارات وقواعد الانبعاثات أكثر مما تتبع التضخم أو الفائدة.",
      "ومعروض هذين المعدنين مركّز: فجنوب أفريقيا تستخرج معظم بلاتين العالم، وتنتج روسيا وجنوب أفريقيا معًا معظم البلاديوم. لذلك قد يحرّك إضراب في منجم أو عقوبةٌ أسعارَهما بحدة، على نحو نادرًا ما يحدث مع الذهب.",
    ],
  },
  tr: {
    heading: "Dört değerli metal, dört farklı piyasa",
    paragraphs: [
      "Dördü de troy ons (31,1035 g) başına ABD doları olarak fiyatlanır; buradaki fiyatlar en az beş dakikada bir yeniden okunan Swissquote spot kotasyonlarıdır. Altın çoğunlukla takı, külçe ve sikke olarak alınır, merkez bankaları da onu rezerv varlığı olarak tutar.",
      "Gümüş daha ucuz ve çok daha oynaktır; talebinin yarısından fazlası sanayiden gelir: elektronik, güneş panelleri ve sert lehim alaşımları. Paladyumun büyük kısmı araç egzozunu temizleyen katalitik konvertörlere gider; bu konvertörler platinin de en büyük tek kullanım alanıdır. Bu yüzden iki metalin fiyatı enflasyon veya faizden çok araç üretimini ve emisyon kurallarını izler.",
      "Bu iki metalin arzı birkaç ülkede toplanmıştır: dünya platininin çoğunu Güney Afrika çıkarır, paladyumun çoğunu ise Rusya ve Güney Afrika birlikte üretir. Bu nedenle bir maden grevi veya yaptırım, bu fiyatları altında nadiren görülen ölçüde sert hareket ettirebilir.",
    ],
  },
  hi: {
    heading: "चार कीमती धातुएं, चार अलग बाज़ार",
    paragraphs: [
      "चारों का भाव अमेरिकी डॉलर प्रति ट्रॉय औंस (31.1035 ग्राम) में होता है, और यहाँ के भाव Swissquote के स्पॉट कोट हैं, जिन्हें कम से कम हर पाँच मिनट में दोबारा पढ़ा जाता है। सोना मुख्य रूप से गहनों, बार और सिक्कों के रूप में खरीदा जाता है, और केंद्रीय बैंक इसे आरक्षित संपत्ति के रूप में रखते हैं।",
      "चांदी सस्ती है और कहीं ज़्यादा उतार-चढ़ाव वाली, और इसकी आधी से ज़्यादा मांग उद्योग से आती है: इलेक्ट्रॉनिक्स, सोलर पैनल और ब्रेज़िंग मिश्रधातुएं। पैलेडियम का ज़्यादातर हिस्सा कारों का धुआं साफ़ करने वाले कैटेलिटिक कन्वर्टर में जाता है, और यही कन्वर्टर प्लैटिनम का भी सबसे बड़ा एकल उपयोग हैं, इसलिए दोनों के भाव महंगाई या ब्याज दरों से ज़्यादा कार उत्पादन और उत्सर्जन नियमों के पीछे चलते हैं।",
      "इन दोनों की आपूर्ति कुछ ही देशों में सिमटी है: दुनिया का ज़्यादातर प्लैटिनम दक्षिण अफ़्रीका निकालता है, और ज़्यादातर पैलेडियम रूस और दक्षिण अफ़्रीका मिलकर बनाते हैं। इसलिए किसी खदान की हड़ताल या प्रतिबंध से इनके भाव तेज़ी से हिल सकते हैं, जैसा सोने में कम ही होता है।",
    ],
  },
};

export const CHART_EXPLAINER: ExplainerSet = {
  en: {
    heading: "About this chart",
    paragraphs: [
      "The chart plots daily closing prices of the COMEX gold future, the most traded gold contract, which usually trades a little above spot. Use the period menu to switch between time ranges and the currency menu to see the same history in riyals, dirhams, pounds or any other currency the site covers.",
      "Converted lines use the current exchange rate for the whole period, so they show how the gold price moved, not what it cost in that currency on each past date. For a year's monthly open, high, low and close, see the historical gold prices pages.",
    ],
  },
  ar: {
    heading: "عن هذا الرسم البياني",
    paragraphs: [
      "يعرض الرسم أسعار الإغلاق اليومية لعقد الذهب الآجل في COMEX، وهو أكثر عقود الذهب تداولًا، ويتداول عادةً أعلى قليلًا من السعر الفوري. استخدم قائمة الفترة للتنقل بين المدد، وقائمة العملات لرؤية التاريخ نفسه بالريال أو الدرهم أو الجنيه أو أي عملة يغطيها الموقع.",
      "تستخدم الخطوط المحوَّلة سعر الصرف الحالي للفترة كلها، فهي تبيّن كيف تحرك سعر الذهب، لا ما كانت تكلفته بتلك العملة في كل تاريخ سابق. وللافتتاح والأعلى والأدنى والإغلاق الشهري لأي عام، راجع صفحات أسعار الذهب التاريخية.",
    ],
  },
  tr: {
    heading: "Bu grafik hakkında",
    paragraphs: [
      "Grafik, en çok işlem gören altın sözleşmesi olan COMEX altın vadeli kontratının günlük kapanış fiyatlarını gösterir; bu kontrat genellikle spot fiyatın biraz üzerinde işlem görür. Dönemler arasında geçmek için dönem menüsünü, aynı geçmişi riyal, dirhem, sterlin veya sitenin kapsadığı başka bir para biriminde görmek için para birimi menüsünü kullanın.",
      "Çevrilmiş çizgiler dönemin tamamı için güncel döviz kurunu kullanır; yani altın fiyatının nasıl hareket ettiğini gösterir, o para birimiyle geçmişteki her tarihte kaça mal olduğunu değil. Bir yılın aylık açılış, en yüksek, en düşük ve kapanış değerleri için tarihsel altın fiyatları sayfalarına bakın.",
    ],
  },
  hi: {
    heading: "इस चार्ट के बारे में",
    paragraphs: [
      "यह चार्ट COMEX गोल्ड फ़्यूचर के दैनिक बंद भाव दिखाता है, जो सोने का सबसे ज़्यादा कारोबार वाला अनुबंध है और आमतौर पर स्पॉट से थोड़ा ऊपर चलता है। अवधि बदलने के लिए अवधि मेन्यू और यही इतिहास रियाल, दिरहम, पाउंड या साइट की किसी और मुद्रा में देखने के लिए मुद्रा मेन्यू का इस्तेमाल करें।",
      "बदली गई रेखाएं पूरी अवधि के लिए मौजूदा विनिमय दर का उपयोग करती हैं, इसलिए वे दिखाती हैं कि सोने का भाव कैसे बदला, न कि हर पुरानी तारीख़ पर उस मुद्रा में उसकी क्या कीमत थी। किसी साल के मासिक शुरुआती, उच्चतम, न्यूनतम और बंद भाव के लिए ऐतिहासिक सोने के भाव वाले पेज देखें।",
    ],
  },
};

export const CALC_EXPLAINER: ExplainerSet = {
  en: {
    heading: "How the calculator works",
    paragraphs: [
      "The calculator multiplies three numbers: the weight in grams, the price of one gram of pure gold, and the karat's gold content. One troy ounce is 31.1035 grams, so the gram price is the live ounce price divided by 31.1035. The karat then scales it: 24K counts as pure gold, 22K as 91.67%, 21K as 87.5%, 18K as 75% and 14K as 58.3%. Finally the dollar value is converted at the day's mid-market exchange rate.",
      "A worked example: at an ounce price of $3,500, a gram of pure gold is $112.53. Ten grams of 21K is 10 × 112.53 × 0.875 = $984.62. In Saudi riyals, which are pegged at 3.75 to the dollar, that is about 3,692 riyals.",
      "The result is the value of the gold metal only. A jeweller's price also includes the making charge, the shop's margin and any VAT, which differ by country and by piece, and a shop buying gold back will usually pay less than this figure. Use the result to check whether a quote is reasonable, not as the price you will pay.",
    ],
  },
  ar: {
    heading: "كيف تعمل الحاسبة",
    paragraphs: [
      "تضرب الحاسبة ثلاثة أرقام: الوزن بالجرام، وسعر جرام الذهب الخالص، ونسبة الذهب في العيار. الأونصة الترويسية تساوي 31.1035 جرامًا، لذا فسعر الجرام هو سعر الأونصة الحالي مقسومًا على 31.1035. ثم يعدّل العيار هذا السعر: يُحسب عيار 24 ذهبًا خالصًا، وعيار 22 بنسبة 91.67%، وعيار 21 بنسبة 87.5%، وعيار 18 بنسبة 75%، وعيار 14 بنسبة 58.3%. وأخيرًا تُحوَّل القيمة بالدولار بسعر الصرف الوسطي لليوم.",
      "مثال محسوب: إذا كان سعر الأونصة 3,500 دولار، فسعر جرام الذهب الخالص 112.53 دولارًا. وعشرة جرامات من عيار 21 تساوي 10 × 112.53 × 0.875 = 984.62 دولارًا. وبالريال السعودي، المربوط بالدولار عند 3.75، تساوي نحو 3,692 ريالًا.",
      "النتيجة هي قيمة المعدن وحده. فسعر الصائغ يشمل أيضًا المصنعية وهامش المحل وضريبة القيمة المضافة إن وُجدت، وتختلف هذه من بلد لآخر ومن قطعة لأخرى، والمحل الذي يشتري منك الذهب يدفع عادة أقل من هذا الرقم. استخدم النتيجة لتعرف إن كان السعر المعروض عليك معقولًا، لا على أنها السعر الذي ستدفعه.",
    ],
  },
  tr: {
    heading: "Hesaplayıcı nasıl çalışır",
    paragraphs: [
      "Hesaplayıcı üç sayıyı çarpar: gram cinsinden ağırlık, bir gram saf altının fiyatı ve ayarın altın oranı. Bir troy ons 31,1035 gramdır; bu yüzden gram fiyatı, canlı ons fiyatının 31,1035'e bölünmesiyle bulunur. Ardından ayar bu fiyatı ölçekler: 24 ayar saf altın, 22 ayar %91,67, 21 ayar %87,5, 18 ayar %75 ve 14 ayar %58,3 olarak hesaplanır. Son olarak dolar değeri günün orta piyasa kuruyla çevrilir.",
      "Örnek hesap: ons fiyatı 3.500 dolarken bir gram saf altın 112,53 dolardır. 10 gram 21 ayar altın 10 × 112,53 × 0,875 = 984,62 dolar eder. Dolara 3,75'ten sabitlenmiş Suudi riyaliyle bu yaklaşık 3.692 riyaldir.",
      "Sonuç yalnızca metalin değeridir. Kuyumcu fiyatına işçilik, dükkânın kârı ve varsa KDV de eklenir; bunlar ülkeden ülkeye ve parçadan parçaya değişir. Altını geri alan bir dükkân da genellikle bu rakamdan daha az öder. Sonucu size söylenen fiyatın makul olup olmadığını anlamak için kullanın, ödeyeceğiniz fiyat olarak değil.",
    ],
  },
  hi: {
    heading: "कैलकुलेटर कैसे काम करता है",
    paragraphs: [
      "कैलकुलेटर तीन संख्याओं को गुणा करता है: ग्राम में वज़न, एक ग्राम शुद्ध सोने का भाव, और कैरेट में सोने का अनुपात। एक ट्रॉय औंस 31.1035 ग्राम का होता है, इसलिए ग्राम का भाव लाइव औंस भाव को 31.1035 से भाग देकर निकलता है। फिर कैरेट इसे घटाता है: 24 कैरेट को शुद्ध सोना, 22 कैरेट को 91.67%, 21 कैरेट को 87.5%, 18 कैरेट को 75% और 14 कैरेट को 58.3% माना जाता है। आखिर में डॉलर का मूल्य दिन की मध्य-बाज़ार विनिमय दर पर बदला जाता है।",
      "एक उदाहरण: औंस का भाव 3,500 डॉलर हो तो एक ग्राम शुद्ध सोना 112.53 डॉलर का है। 21 कैरेट के दस ग्राम 10 × 112.53 × 0.875 = 984.62 डॉलर के होंगे। डॉलर से 3.75 पर बंधे सऊदी रियाल में यह करीब 3,692 रियाल है।",
      "नतीजा केवल धातु का मूल्य है। ज्वैलर के भाव में मेकिंग चार्ज, दुकान का मार्जिन और लागू हो तो टैक्स भी जुड़ता है, जो देश और गहने के हिसाब से बदलता है, और सोना वापस खरीदने वाली दुकान आमतौर पर इससे कम देती है। नतीजे से यह जांचें कि आपको बताया गया भाव ठीक है या नहीं, इसे चुकाई जाने वाली कीमत न समझें।",
    ],
  },
};

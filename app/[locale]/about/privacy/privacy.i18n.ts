import { pick, type LocaleText } from "@/lib/i18n-text";

export const PRIVACY_UPDATED = "2026-12-30";
export const SUPPORT_EMAIL = "support@goldpricesarabia.com";

export const TITLE: LocaleText = {
  en: "Privacy Policy",
  ar: "سياسة الخصوصية",
  fr: "Politique de confidentialité",
  tr: "Gizlilik Politikası",
  ur: "رازداری کی پالیسی",
  hi: "गोपनीयता नीति",
};

export const DESCRIPTION: LocaleText = {
  en: "How Gold Prices Arabia collects and uses data: analytics cookies, Google AdSense advertising, your choices and how to contact us.",
  ar: "كيف يجمع موقع أسعار الذهب العربية البيانات ويستخدمها: ملفات تعريف الارتباط التحليلية، إعلانات Google AdSense، خياراتك وطريقة التواصل معنا.",
  fr: "Comment Gold Prices Arabia collecte et utilise les données : cookies d'analyse, publicité Google AdSense, vos choix et contact.",
  tr: "Gold Prices Arabia verileri nasıl toplar ve kullanır: analitik çerezler, Google AdSense reklamları, seçenekleriniz ve iletişim.",
  ur: "گولڈ پرائسز عربیہ ڈیٹا کیسے جمع اور استعمال کرتا ہے: تجزیاتی کوکیز، Google AdSense اشتہارات، آپ کے اختیارات اور رابطہ۔",
  hi: "Gold Prices Arabia डेटा कैसे एकत्र और उपयोग करता है: एनालिटिक्स कुकीज़, Google AdSense विज्ञापन, आपके विकल्प और संपर्क।",
};

type Section = { h: LocaleText; body: LocaleText };

export const SECTIONS: Section[] = [
  {
    h: { en: "What this policy covers", ar: "نطاق هذه السياسة", fr: "Champ d'application", tr: "Bu politikanın kapsamı", ur: "اس پالیسی کا دائرہ", hi: "यह नीति किस पर लागू है" },
    body: {
      en: "This policy explains what information goldpricesarabia.com collects when you visit, why, and the choices you have. The site is an information service about gold prices; it does not sell gold, hold accounts, or process payments, so we never ask for financial details.",
      ar: "توضح هذه السياسة المعلومات التي يجمعها موقع goldpricesarabia.com عند زيارتك، وسبب جمعها، والخيارات المتاحة لك. الموقع خدمة معلومات عن أسعار الذهب؛ لا يبيع الذهب ولا يحتفظ بحسابات ولا يعالج مدفوعات، لذلك لا نطلب أي بيانات مالية.",
      fr: "Cette politique explique quelles informations goldpricesarabia.com collecte lors de votre visite, pourquoi, et vos choix. Le site est un service d'information sur le cours de l'or ; il ne vend pas d'or, ne tient aucun compte et ne traite aucun paiement.",
      tr: "Bu politika, goldpricesarabia.com'u ziyaret ettiğinizde hangi bilgilerin neden toplandığını ve seçeneklerinizi açıklar. Site altın fiyatları hakkında bir bilgi hizmetidir; altın satmaz, hesap tutmaz, ödeme işlemez.",
      ur: "یہ پالیسی بتاتی ہے کہ goldpricesarabia.com آپ کے دورے پر کون سی معلومات کیوں جمع کرتا ہے اور آپ کے پاس کیا اختیارات ہیں۔ سائٹ سونے کی قیمتوں کی معلوماتی سروس ہے؛ نہ سونا بیچتی ہے، نہ اکاؤنٹ رکھتی ہے، نہ ادائیگی پراسیس کرتی ہے۔",
      hi: "यह नीति बताती है कि goldpricesarabia.com आपकी विज़िट पर कौन सी जानकारी क्यों एकत्र करता है और आपके पास क्या विकल्प हैं। साइट सोने के भाव की सूचना सेवा है; यह सोना नहीं बेचती, खाते नहीं रखती, भुगतान प्रोसेस नहीं करती।",
    },
  },
  {
    h: { en: "Data we collect automatically", ar: "البيانات التي تُجمع تلقائياً", fr: "Données collectées automatiquement", tr: "Otomatik toplanan veriler", ur: "خودکار طور پر جمع ہونے والا ڈیٹا", hi: "स्वतः एकत्र डेटा" },
    body: {
      en: "Like most websites we receive standard technical data: IP address, browser and device type, language, pages viewed, referring site and timestamps. We use Google Analytics 4 with IP anonymisation to understand which pages are useful, and Microsoft Clarity to see how pages are used (clicks, scrolling and anonymised session replays; text you type is masked). For visitors in the EEA, the UK and Switzerland both run without storing cookies, because the site does not ask for consent. Elsewhere they set their own cookies, and Clarity also sets Microsoft's Bing cookies. Microsoft describes its use of this data at privacy.microsoft.com/privacystatement. To suggest a currency we use your browser's time zone, not your IP address. A language cookie (NEXT_LOCALE) remembers the language you chose, and the currency you pick may be stored in your browser. Your browser also keeps a copy of some pages so they open without a connection. The TradingView chart is served by TradingView, which receives your IP address when the chart loads. None of this identifies you by name.",
      ar: "كمعظم المواقع، نستقبل بيانات تقنية قياسية: عنوان IP، نوع المتصفح والجهاز، اللغة، الصفحات المعروضة، الموقع المُحيل وتوقيت الزيارة. نستخدم Google Analytics 4 مع إخفاء عنوان IP لفهم الصفحات المفيدة، وMicrosoft Clarity لفهم طريقة استخدام الصفحات (النقرات والتمرير وتسجيلات جلسات مجهولة الهوية، مع إخفاء أي نص تكتبه). لزوار المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا يعمل كلاهما دون حفظ ملفات تعريف ارتباط، لأن الموقع لا يطلب الموافقة. وفي غيرها يضع كل منهما ملفاته، ويضع Clarity أيضًا ملفات Bing التابعة لمايكروسوفت. توضّح Microsoft استخدامها لهذه البيانات على privacy.microsoft.com/privacystatement. لاقتراح العملة نستخدم المنطقة الزمنية لمتصفحك، لا عنوان IP. ويحفظ ملف تعريف ارتباط للغة (NEXT_LOCALE) اللغة التي اخترتها، وقد تُحفظ العملة التي تختارها في متصفحك. ويحتفظ متصفحك أيضًا بنسخة من بعض الصفحات لتُفتح دون اتصال. والرسم البياني من TradingView تقدّمه خوادم TradingView، وهي تستقبل عنوان IP الخاص بك عند تحميله. لا يحدد أي من ذلك هويتك بالاسم.",
      fr: "Comme la plupart des sites, nous recevons des données techniques standard : adresse IP, navigateur et appareil, langue, pages vues, site référent et horodatage. Nous utilisons Google Analytics 4 avec anonymisation de l'IP. Un cookie de pays (gpa-country) mémorise la page de marché vers laquelle vous avez été dirigé ; une préférence de thème peut être stockée dans votre navigateur.",
      tr: "Çoğu site gibi standart teknik veriler alırız: IP adresi, tarayıcı ve cihaz türü, dil, görüntülenen sayfalar, yönlendiren site ve zaman damgaları. Hangi sayfaların faydalı olduğunu anlamak için IP anonimleştirmeli Google Analytics 4, sayfaların nasıl kullanıldığını görmek için Microsoft Clarity (tıklamalar, kaydırma ve anonim oturum kayıtları; yazdığınız metin gizlenir) kullanırız. AEA, Birleşik Krallık ve İsviçre'deki ziyaretçiler için ikisi de çerez saklamadan çalışır, çünkü site onay istemez. Diğer ülkelerde kendi çerezlerini ayarlarlar; Clarity ayrıca Microsoft'un Bing çerezlerini ayarlar. Microsoft bu verileri nasıl kullandığını privacy.microsoft.com/privacystatement adresinde açıklar. Para birimi önermek için IP adresinizi değil, tarayıcınızın saat dilimini kullanırız. Dil çerezi (NEXT_LOCALE) seçtiğiniz dili hatırlar; seçtiğiniz para birimi tarayıcınızda saklanabilir. Tarayıcınız bazı sayfaların bir kopyasını da bağlantısız açılmaları için saklar. TradingView grafiği TradingView tarafından sunulur ve grafik yüklendiğinde IP adresinizi alır.",
      ur: "زیادہ تر ویب سائٹس کی طرح ہمیں معیاری تکنیکی ڈیٹا ملتا ہے: IP ایڈریس، براؤزر اور ڈیوائس کی قسم، زبان، دیکھے گئے صفحات، حوالہ دینے والی سائٹ اور وقت۔ ہم IP گمنامی کے ساتھ Google Analytics 4 استعمال کرتے ہیں۔ ایک ملکی کوکی (gpa-country) آپ کا مارکیٹ صفحہ یاد رکھتی ہے؛ تھیم کی ترجیح آپ کے براؤزر میں محفوظ ہو سکتی ہے۔",
      hi: "अधिकांश साइटों की तरह हमें मानक तकनीकी डेटा मिलता है: IP पता, ब्राउज़र और डिवाइस, भाषा, देखे गए पेज, रेफ़रिंग साइट और समय। उपयोगी पेज समझने के लिए हम IP गुमनामी के साथ Google Analytics 4 और पेजों का उपयोग समझने के लिए Microsoft Clarity (क्लिक, स्क्रॉल और गुमनाम सेशन रिकॉर्डिंग; आपका टाइप किया टेक्स्ट छिपा रहता है) का उपयोग करते हैं। EEA, UK और स्विट्ज़रलैंड के विज़िटर के लिए दोनों बिना कुकी रखे चलते हैं, क्योंकि साइट सहमति नहीं मांगती। बाक़ी जगह वे अपनी कुकी रखते हैं, और Clarity Microsoft की Bing कुकी भी रखता है। Microsoft इस डेटा का उपयोग कैसे करता है, यह privacy.microsoft.com/privacystatement पर बताया गया है। मुद्रा सुझाने के लिए हम आपके IP पते का नहीं, आपके ब्राउज़र के समय क्षेत्र का उपयोग करते हैं। भाषा कुकी (NEXT_LOCALE) आपकी चुनी हुई भाषा याद रखती है, और आपकी चुनी हुई मुद्रा आपके ब्राउज़र में सहेजी जा सकती है। ब्राउज़र कुछ पेजों की प्रति भी रखता है ताकि वे बिना इंटरनेट के खुलें। TradingView का चार्ट TradingView के सर्वर से आता है, जिसे चार्ट लोड होने पर आपका IP पता मिलता है।",
    },
  },
  {
    h: { en: "Advertising (Google AdSense)", ar: "الإعلانات (Google AdSense)", fr: "Publicité (Google AdSense)", tr: "Reklamlar (Google AdSense)", ur: "اشتہارات (Google AdSense)", hi: "विज्ञापन (Google AdSense)" },
    body: {
      en: "The site has no income today. If ads appear, they will come only from Google AdSense. Third-party vendors, including Google, place and read cookies on your browser, and use web beacons and IP addresses to collect information, as a result of ad serving on this site. They use these identifiers to serve ads based on your prior visits to this and other websites, to limit how often you see an ad and to measure it. Google's own use of this data is described at policies.google.com/technologies/partner-sites. You can opt out of personalised advertising at adssettings.google.com, and of many third-party vendors at www.aboutads.info/choices. For visitors in the EEA, the UK and Switzerland, advertising and analytics storage is denied by default and it stays denied, because the site does not ask for consent.",
      ar: "لا يحقق الموقع أي دخل حاليًا. وإذا ظهرت إعلانات فلن تأتي إلا من Google AdSense. تضع أطراف ثالثة، من بينها Google، ملفات تعريف الارتباط وتقرأها في متصفحك، وتستخدم منارات الويب وعناوين IP لجمع معلومات نتيجة عرض الإعلانات على هذا الموقع. وتستخدم هذه المعرّفات لعرض إعلانات بناءً على زياراتك السابقة لهذا الموقع ومواقع أخرى، وللحد من تكرار الإعلان وقياسه. وطريقة استخدام Google لهذه البيانات موضحة في policies.google.com/technologies/partner-sites. يمكنك إيقاف الإعلانات المخصصة عبر adssettings.google.com، وإيقاف كثير من الموردين الخارجيين عبر www.aboutads.info/choices. أما زوار المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا فتُرفض لديهم افتراضياً مساحة تخزين الإعلانات والتحليلات، وتبقى مرفوضة لأن الموقع لا يطلب الموافقة.",
      fr: "Nous affichons des publicités diffusées par Google AdSense pour garder le site gratuit. Des fournisseurs tiers, dont Google, déposent et lisent des cookies dans votre navigateur et utilisent des balises web et des adresses IP pour collecter des informations du fait de la diffusion d'annonces sur ce site. Ces identifiants servent à diffuser des annonces basées sur vos visites précédentes, à limiter leur fréquence et à les mesurer. L'usage que Google fait de ces données est décrit sur policies.google.com/technologies/partner-sites. Vous pouvez refuser la publicité personnalisée sur adssettings.google.com et sur www.aboutads.info/choices. Pour les visiteurs de l'EEE, du Royaume-Uni et de la Suisse, le stockage publicitaire est refusé par défaut et aucun cookie publicitaire n'est déposé sans votre consentement.",
      tr: "Sitenin bugün hiçbir geliri yok. Reklam görünürse yalnızca Google AdSense'ten gelecektir. Google dahil üçüncü taraf sağlayıcılar, bu sitede reklam sunulması sonucunda tarayıcınıza çerez yerleştirir ve okur, ayrıca bilgi toplamak için web işaretçileri ve IP adresleri kullanır. Bu tanımlayıcılar, önceki ziyaretlerinize göre reklam sunmak, sıklığını sınırlamak ve ölçmek için kullanılır. Google'ın bu verileri nasıl kullandığı policies.google.com/technologies/partner-sites adresinde açıklanmıştır. Kişiselleştirilmiş reklamları adssettings.google.com ve www.aboutads.info/choices adreslerinden kapatabilirsiniz. AEA, Birleşik Krallık ve İsviçre'deki ziyaretçiler için reklam depolaması varsayılan olarak reddedilir ve site onay istemediği için reddedilmiş kalır.",
      ur: "سائٹ کو مفت رکھنے کے لیے ہم Google AdSense کے اشتہارات دکھاتے ہیں۔ Google سمیت فریقِ ثالث فراہم کنندگان اس سائٹ پر اشتہار دکھانے کے نتیجے میں آپ کے براؤزر میں کوکیز رکھتے اور پڑھتے ہیں، اور معلومات جمع کرنے کے لیے ویب بیکنز اور IP پتے استعمال کرتے ہیں۔ یہ شناخت کنندگان آپ کے پچھلے دوروں کی بنیاد پر اشتہار دکھانے، ان کی تعداد محدود کرنے اور پیمائش کے لیے استعمال ہوتے ہیں۔ Google کا اس ڈیٹا کا استعمال policies.google.com/technologies/partner-sites پر بیان ہے۔ آپ ذاتی نوعیت کے اشتہارات adssettings.google.com اور www.aboutads.info/choices پر بند کر سکتے ہیں۔ EEA، برطانیہ اور سوئٹزرلینڈ کے زائرین کے لیے اشتہاری اسٹوریج بطورِ ڈیفالٹ مسترد ہے اور آپ کی رضامندی کے بغیر کوئی اشتہاری کوکی نہیں رکھی جاتی۔",
      hi: "साइट की आज कोई आय नहीं है। अगर विज्ञापन दिखें, तो वे केवल Google AdSense से होंगे। Google सहित तृतीय-पक्ष विक्रेता इस साइट पर विज्ञापन दिखाए जाने के परिणामस्वरूप आपके ब्राउज़र में कुकीज़ रखते और पढ़ते हैं, और जानकारी एकत्र करने के लिए वेब बीकन तथा IP पतों का उपयोग करते हैं। इन पहचानकर्ताओं का उपयोग आपकी पिछली विज़िट के आधार पर विज्ञापन दिखाने, उनकी आवृत्ति सीमित करने और मापने के लिए होता है। इस डेटा का Google द्वारा उपयोग policies.google.com/technologies/partner-sites पर वर्णित है। आप adssettings.google.com और www.aboutads.info/choices पर वैयक्तिकृत विज्ञापन बंद कर सकते हैं। EEA, UK और स्विट्ज़रलैंड के विज़िटर के लिए विज्ञापन स्टोरेज डिफ़ॉल्ट रूप से अस्वीकृत है और वैसा ही रहता है, क्योंकि साइट सहमति नहीं मांगती।",
    },
  },
  {
    h: { en: "Your choices and rights", ar: "خياراتك وحقوقك", fr: "Vos choix et vos droits", tr: "Seçenekleriniz ve haklarınız", ur: "آپ کے اختیارات اور حقوق", hi: "आपके विकल्प और अधिकार" },
    body: {
      en: "You can block or delete cookies in your browser at any time; the site keeps working. Under GDPR, the Saudi PDPL and similar laws you may ask what data we hold about you and request its deletion. Email us and we will answer within 30 days. Google Analytics keeps its data for 14 months at most, and server logs are kept only to find errors and abuse.",
      ar: "يمكنك حظر ملفات تعريف الارتباط أو حذفها من متصفحك في أي وقت، وسيبقى الموقع يعمل. بموجب اللائحة الأوروبية GDPR ونظام حماية البيانات الشخصية السعودي PDPL والقوانين المماثلة، يحق لك معرفة البيانات التي نحتفظ بها عنك وطلب حذفها. راسلنا وسنرد خلال 30 يوماً. تحتفظ Google Analytics ببياناتها 14 شهراً على الأكثر، ولا تُستخدم سجلات الخادم إلا لكشف الأعطال وإساءة الاستخدام.",
      fr: "Vous pouvez bloquer ou supprimer les cookies dans votre navigateur à tout moment. En vertu du RGPD et de lois similaires, vous pouvez demander quelles données nous détenons à votre sujet et leur suppression. Écrivez-nous ; réponse sous 30 jours. Données d'analyse conservées 14 mois ; journaux serveur 30 jours.",
      tr: "Çerezleri tarayıcınızdan istediğiniz zaman engelleyebilir veya silebilirsiniz. GDPR, Suudi PDPL ve benzeri yasalar kapsamında hakkınızda tuttuğumuz verileri sorabilir ve silinmesini isteyebilirsiniz. Bize e-posta gönderin; 30 gün içinde yanıtlarız. Google Analytics verilerini en fazla 14 ay saklar; sunucu günlükleri yalnızca hata ve kötüye kullanımı bulmak için tutulur.",
      ur: "آپ کسی بھی وقت اپنے براؤزر میں کوکیز بلاک یا حذف کر سکتے ہیں۔ GDPR، سعودی PDPL اور اسی طرح کے قوانین کے تحت آپ پوچھ سکتے ہیں کہ ہمارے پاس آپ کا کیا ڈیٹا ہے اور اسے حذف کرنے کی درخواست کر سکتے ہیں۔ ہمیں ای میل کریں؛ 30 دن میں جواب دیں گے۔ تجزیاتی ڈیٹا 14 ماہ، سرور لاگز 30 دن رکھے جاتے ہیں۔",
      hi: "आप कभी भी अपने ब्राउज़र में कुकीज़ ब्लॉक या हटा सकते हैं। GDPR, सऊदी PDPL और समान क़ानूनों के तहत आप पूछ सकते हैं कि हमारे पास आपका क्या डेटा है और उसे हटाने का अनुरोध कर सकते हैं। हमें ईमेल करें; 30 दिनों में उत्तर देंगे। Google Analytics अपना डेटा अधिकतम 14 महीने रखता है; सर्वर लॉग केवल त्रुटि और दुरुपयोग पहचानने के लिए रखे जाते हैं।",
    },
  },
  {
    h: { en: "Contact", ar: "التواصل", fr: "Contact", tr: "İletişim", ur: "رابطہ", hi: "संपर्क" },
    body: {
      en: `Questions about this policy or a data request: ${SUPPORT_EMAIL}. Messages sent through the contact form reach that inbox through FormSubmit (formsubmit.co), which receives your name, email address and message only to pass them on to us; we keep them for as long as it takes to answer. This page is reviewed whenever our tools change; the date above is the last revision.`,
      ar: `للاستفسار عن هذه السياسة أو لطلب يخص بياناتك: ${SUPPORT_EMAIL}. تصل الرسائل المرسلة عبر نموذج التواصل إلى هذا البريد عن طريق خدمة FormSubmit (formsubmit.co)، التي تستلم اسمك وبريدك ورسالتك لنقلها إلينا فقط، ونحتفظ بها بالقدر اللازم للرد عليك. تُراجع هذه الصفحة كلما تغيرت أدواتنا، والتاريخ أعلاه هو آخر تحديث.`,
      fr: `Questions sur cette politique ou demande concernant vos données : ${SUPPORT_EMAIL}. Cette page est révisée à chaque changement d'outil ; la date ci-dessus est celle de la dernière révision.`,
      tr: `Bu politika veya veri talepleri için: ${SUPPORT_EMAIL}. İletişim formundan gönderilen mesajlar bu kutuya FormSubmit (formsubmit.co) aracılığıyla ulaşır; FormSubmit adınızı, e-posta adresinizi ve mesajınızı yalnızca bize iletmek için alır, biz de yanıtlamak için gerektiği sürece saklarız. Araçlarımız değiştikçe bu sayfa gözden geçirilir; yukarıdaki tarih son revizyondur.`,
      ur: `اس پالیسی کے بارے میں سوال یا ڈیٹا کی درخواست: ${SUPPORT_EMAIL}۔ ہمارے ٹولز بدلنے پر یہ صفحہ نظرِ ثانی کیا جاتا ہے؛ اوپر دی گئی تاریخ آخری ترمیم ہے۔`,
      hi: `इस नीति के बारे में प्रश्न या डेटा अनुरोध: ${SUPPORT_EMAIL}। संपर्क फ़ॉर्म से भेजे गए संदेश FormSubmit (formsubmit.co) के ज़रिए इसी इनबॉक्स में पहुँचते हैं, जो आपका नाम, ईमेल और संदेश केवल हम तक पहुँचाने के लिए प्राप्त करता है; हम उन्हें उत्तर देने तक ही रखते हैं। हमारे टूल बदलने पर यह पेज समीक्षा किया जाता है; ऊपर की तारीख अंतिम संशोधन है।`,
    },
  },
];

export const privacyText = (locale: string) => ({
  title: pick(locale, TITLE),
  description: pick(locale, DESCRIPTION),
  sections: SECTIONS.map((s) => ({ h: pick(locale, s.h), body: pick(locale, s.body) })),
});

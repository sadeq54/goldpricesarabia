import type { FaqQA } from "@/lib/schemas";

type Vars = {
  country: string;
  /** Formatted values with the currency's name: "10,700 درهم مغربي". */
  v1: string;
  v10: string;
  /** v10 with a 5% premium, for the worked example. */
  v10Asked: string;
  v100: string;
  v1000: string;
  /** One gram of 18K, the karat Moroccan jewellers sell. */
  k18: string;
  day: string;
  vatAnswer: string;
};

/**
 * Arabic only: Morocco's is the one bars page that searchers use ("ثمن سبيكة
 * الذهب في المغرب", 31 clicks in the 90 days to 2026-12-26). It had 62 words
 * and an ounce price; it now answers by weight.
 */
export function barsText(v: Vars) {
  return {
    title: `ثمن سبيكة الذهب في ${v.country} اليوم: 10 غرام بـ${v.v10}`,
    description: `ثمن سبائك الذهب في ${v.country} اليوم: 1 غرام ${v.v1}، 100 غرام ${v.v100}، والكيلو ${v.v1000}. قيمة الذهب الخالص، وكيف تحسب علاوة البائع قبل الشراء.`,
    tableHeading: `ثمن سبائك الذهب في ${v.country} حسب الوزن`,
    tableNote: `القيمة هي وزن الذهب الخالص بالسعر العالمي (${v.day}) وسعر الصرف اليومي. ثمن البيع في المحل أعلى منها بمقدار علاوة البائع.`,
    fair: {
      heading: "هل الثمن المعروض عليك عادل؟",
      paragraphs: [
        `اطرح قيمة السبيكة في الجدول من الثمن الذي يطلبه البائع، وما يبقى هو العلاوة. مثال: سبيكة 10 غرام قيمتها ${v.v10}، فإذا طلب البائع ${v.v10Asked} تكون العلاوة 5%.`,
        "السبيكة الصغيرة أغلى لكل غرام، لأن كلفة السك والتغليف تكاد لا تتغير مع الوزن. لذلك تكلّف عشر سبائك من 1 غرام أكثر من سبيكة واحدة من 10 غرامات.",
      ],
    },
    checks: {
      heading: "ما الذي تتحقق منه قبل الدفع؟",
      items: [
        "النقاء مطبوع على السبيكة: 999.9 أو 999.",
        "الوزن واسم المصفاة والرقم التسلسلي مطبوعة عليها، والرقم يطابق بطاقة الفحص المرافقة.",
        "المصفاة معروفة. تنشر جمعية سوق لندن للسبائك (LBMA) أسماء المصافي المعتمدة لديها.",
        "الفاتورة تحمل اسم البائع وعنوانه، وتبيّن الوزن والنقاء والثمن.",
      ],
      link: { href: "https://www.lbma.org.uk/good-delivery/gold-current-list", label: "قائمة المصافي المعتمدة لدى LBMA" },
    },
    jewellery: {
      heading: "سبيكة أم حلي للادخار؟",
      paragraph: `يتعامل الصاغة في المغرب بعيار 18، أي 75% ذهبًا. غرام عيار 18 يساوي ${v.k18}، وغرام السبيكة الخالصة ${v.v1}. المصنعية التي تدفعها في الحلي لا تسترجعها عادةً عند البيع، أما في السبيكة فتخسر العلاوة والفرق بين ثمن البيع وثمن الشراء.`,
      link: { href: "/news/gold-coins-bars-or-jewellery-for-saving", label: "عملات أم سبائك أم مشغولات: بأي صورة تدّخر الذهب؟" },
    },
    faqHeading: `أسئلة عن ثمن السبائك في ${v.country}`,
    faqs: [
      {
        q: `كم ثمن سبيكة ذهب 10 غرام في ${v.country} اليوم؟`,
        a: `${v.v10}، وهي قيمة الذهب الخالص بالسعر العالمي (${v.day}) قبل علاوة البائع.`,
      },
      {
        q: `كم ثمن كيلو الذهب في ${v.country}؟`,
        a: `${v.v1000}، أي ${v.v1} لكل غرام من الذهب الخالص.`,
      },
      {
        q: "هل ثمن المحل هو نفسه ثمن هذه الصفحة؟",
        a: "لا. يضيف البائع علاوة تغطي السك والتوزيع وربحه، وتكون أعلى لكل غرام في الأوزان الصغيرة. قارن عرضين أو ثلاثة بقيمة الجدول.",
      },
      { q: `هل توجد ضريبة على شراء السبائك في ${v.country}؟`, a: v.vatAnswer },
    ] satisfies FaqQA[],
    relatedHeading: "صفحات مرتبطة",
    guideLabel: `كيف تشتري الذهب في ${v.country}`,
    priceLabel: `سعر الذهب اليوم في ${v.country}`,
    calculatorLabel: "احسب أي وزن وعيار",
  };
}

export const BAR_ROWS = [
  { label: "1 غرام", grams: 1 },
  { label: "2.5 غرام", grams: 2.5 },
  { label: "5 غرام", grams: 5 },
  { label: "10 غرام", grams: 10 },
  { label: "20 غرام", grams: 20 },
  { label: "1 أونصة (31.1 غرام)", grams: 31.1034768 },
  { label: "50 غرام", grams: 50 },
  { label: "100 غرام", grams: 100 },
  { label: "250 غرام", grams: 250 },
  { label: "500 غرام", grams: 500 },
  { label: "1 كيلو", grams: 1000 },
];

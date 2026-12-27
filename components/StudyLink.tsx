import { Link } from "@/i18n/navigation";
import { pick, type LocaleText } from "@/lib/i18n-text";

const STUDIES: Record<"shops" | "holding", { slug: string; label: LocaleText }> = {
  shops: {
    slug: "gold-shop-price-vs-world-price-seven-markets",
    label: {
      en: "How much do shops add to the world price? We measured seven markets",
      ar: "كم تزيد المحلات على السعر العالمي؟ قسنا سبعة أسواق",
    },
  },
  holding: {
    slug: "how-often-gold-buyers-lose-money-26-years",
    label: {
      en: "How often did gold buyers lose money? 26 years of daily prices, counted",
      ar: "كم مرة خسر من اشترى الذهب؟ أحصينا 26 سنة من الأسعار اليومية",
    },
  },
};

/** One line to a study of ours. The studies exist in Arabic and English only. */
export function StudyLink({ locale, study }: { locale: string; study: keyof typeof STUDIES }) {
  if (locale !== "ar" && locale !== "en") return null;
  const { slug, label } = STUDIES[study];
  return (
    <p className="text-sm">
      <Link href={`/news/${slug}`} className="inline-flex min-h-6 items-center text-[var(--color-gold)] hover:underline">
        {pick(locale, label)}
      </Link>
    </p>
  );
}

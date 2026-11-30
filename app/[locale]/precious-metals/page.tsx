import { getTranslations, setRequestLocale } from "next-intl/server";

import { ExplainerSection } from "@/components/ExplainerSection";
import { MetalsStrip } from "@/components/MetalsStrip";
import { PageShell } from "@/components/PageShell";
import { METALS_EXPLAINER } from "@/content/explainers";
import { Link } from "@/i18n/navigation";
import { getCachedMetals } from "@/lib/cached-fetchers";
import { pick, type LocaleText } from "@/lib/i18n-text";
import { withSocial, buildAlternates, buildOpenGraph } from "@/lib/metadata";

const METALS: Array<{ slug: string; id: "XAU" | "XAG" | "XPT" | "XPD"; name: LocaleText }> = [
  { slug: "gold", id: "XAU", name: { en: "Gold", ar: "ذهب", fr: "Or", tr: "Altın", ur: "سونا", hi: "सोना" } },
  { slug: "silver", id: "XAG", name: { en: "Silver", ar: "فضة", fr: "Argent", tr: "Gümüş", ur: "چاندی", hi: "चांदी" } },
  { slug: "platinum", id: "XPT", name: { en: "Platinum", ar: "بلاتين", fr: "Platine", tr: "Platin", ur: "پلاٹینم", hi: "प्लैटिनम" } },
  { slug: "palladium", id: "XPD", name: { en: "Palladium", ar: "بالاديوم", fr: "Palladium", tr: "Paladyum", ur: "پیلیڈیم", hi: "पैलेडियम" } },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Footer" });
  return withSocial({
    title: t("metalsHeading"),
    description: pick(locale, {
      en: "Live spot prices for gold, silver, platinum and palladium per ounce, with daily change, from Swissquote.",
      ar: "أسعار الذهب والفضة والبلاتين والبلاديوم الفورية للأونصة مع تغيّر اليوم، من Swissquote.",
      tr: "Altın, gümüş, platin ve paladyumun ons başına canlı spot fiyatları ve günlük değişim, Swissquote verisiyle.",
      hi: "सोना, चांदी, प्लैटिनम और पैलेडियम के प्रति औंस लाइव स्पॉट भाव और आज का बदलाव, Swissquote से।",
    }),
    alternates: buildAlternates(locale, "/precious-metals"),
    openGraph: buildOpenGraph(locale, "/precious-metals"),
  });
}

export default async function PreciousMetalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const metalsPromise = getCachedMetals();

  return (
    <PageShell
      locale={locale}
      namespace="Footer"
      titleKey="metalsHeading"
      showFaq={false}
    >
      {/* Inline, not in Suspense: an inner boundary streamed this after the footer,
          outside <main>. Data is "use cache". */}
      {(async () => <MetalsStrip metals={await metalsPromise} />)()}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {METALS.map((m) => (
          <li key={m.slug}>
            <Link
              href={m.slug === "gold" ? "/spot-gold" : `/precious-metals/${m.slug}`}
              className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 transition hover:border-[var(--color-gold)]/40"
            >
              <div className="text-sm font-semibold text-[var(--color-gold)]">
                {pick(locale, m.name)}
              </div>
              <div className="mt-1 text-[10px] text-[var(--color-text-dim)]">
                {m.id}/USD
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <ExplainerSection id="metals-explainer" locale={locale} text={METALS_EXPLAINER} />
    </PageShell>
  );
}

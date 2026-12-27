import { getTranslations, setRequestLocale } from "next-intl/server";

import { ExplainerSection } from "@/components/ExplainerSection";
import { MetalsStrip } from "@/components/MetalsStrip";
import { PageShell } from "@/components/PageShell";
import { TradingViewChart } from "@/components/TradingViewChart";
import { METALS_EXPLAINER } from "@/content/explainers";
import { getCachedAllHistory, getCachedMetals } from "@/lib/cached-fetchers";
import { pick } from "@/lib/i18n-text";
import { withSocial, buildAlternates, buildOpenGraph } from "@/lib/metadata";

import { MetalsCompared } from "./metals-compared";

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
      showChart={false}
    >
      {/* Inline, not in Suspense: an inner boundary streamed this after the footer,
          outside <main>. Data is "use cache". */}
      {(async () => <MetalsStrip metals={await metalsPromise} />)()}
      {(async () => (
        <MetalsCompared locale={locale} metals={await metalsPromise} history={await getCachedAllHistory("1y")} />
      ))()}
      <TradingViewChart />
      <ExplainerSection id="metals-explainer" locale={locale} text={METALS_EXPLAINER} />
    </PageShell>
  );
}

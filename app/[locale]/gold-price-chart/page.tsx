import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageShell } from "@/components/PageShell";
import { ExplainerSection } from "@/components/ExplainerSection";
import { CHART_EXPLAINER } from "@/content/explainers";
import { PriceChart } from "@/components/PriceChart";
import { getCachedAllHistory, getCachedFxRates } from "@/lib/cached-fetchers";
import { chartHistory } from "@/lib/history";
import { withSocial, buildAlternates, buildOpenGraph } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SubPage" });
  return withSocial({
    title: t("priceChartH1"), description: t("priceChartIntro"),
    alternates: buildAlternates(locale, "/gold-price-chart"),
    openGraph: buildOpenGraph(locale, "/gold-price-chart"),
  });
}

export default async function GoldPriceChartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const fxPromise = getCachedFxRates();
  const historyPromise = getCachedAllHistory("1y");

  return (
    <PageShell
      locale={locale}
      namespace="SubPage"
      titleKey="priceChartH1"
      introKey="priceChartIntro"
    >
      {(async () => {
        const [h, fx] = await Promise.all([historyPromise, fxPromise]);
        return <PriceChart histories={chartHistory(h)} fx={fx} />;
      })()}
      <ExplainerSection id="chart-explainer" locale={locale} text={CHART_EXPLAINER} />
    </PageShell>
  );
}

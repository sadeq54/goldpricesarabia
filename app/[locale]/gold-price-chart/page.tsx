import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageShell } from "@/components/PageShell";
import { MovesTable } from "@/components/MovesTable";
import { ExplainerSection } from "@/components/ExplainerSection";
import { CHART_EXPLAINER } from "@/content/explainers";
import { PriceChart } from "@/components/PriceChart";
import { TradingViewChart } from "@/components/TradingViewChart";
import { getCachedAllHistory, getCachedFxRates, getCachedGoldHistory, getCachedSpot } from "@/lib/cached-fetchers";
import { chartHistory } from "@/lib/history";
import { pick } from "@/lib/i18n-text";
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
      showChart={false}
    >
      <TradingViewChart />
      {(async () => {
        const [h, fx] = await Promise.all([historyPromise, fxPromise]);
        return <PriceChart histories={chartHistory(h)} fx={fx} />;
      })()}
      {(async () => {
        const [points, spot] = await Promise.all([getCachedGoldHistory(), getCachedSpot("XAU")]);
        return (
        <MovesTable
          id="gold-moves"
          locale={locale}
          heading={pick(locale, {
            en: "How the gold price has moved",
            ar: "كيف تحرّك سعر الذهب",
            tr: "Altın fiyatı nasıl değişti",
            hi: "सोने का भाव कैसे बदला",
          })}
          points={points}
          openDay={spot ? new Date(spot.timestamp * 1000).toISOString().slice(0, 10) : undefined}
          periods={["1w", "1m", "3m", "6m", "1y", "5y", "10y"]}
          days={5}
        />
        );
      })()}
      <ExplainerSection id="chart-explainer" locale={locale} text={CHART_EXPLAINER} />
    </PageShell>
  );
}

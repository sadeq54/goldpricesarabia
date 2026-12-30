import { withLocales } from "@/lib/static-params";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { HeroSpot } from "@/components/HeroSpot";
import { MovesTable } from "@/components/MovesTable";
import { PageFaq } from "@/components/PageFaq";
import { PageShell } from "@/components/PageShell";
import { PriceChart } from "@/components/PriceChart";
import { TradingViewChart } from "@/components/TradingViewChart";
import {
  getCachedAllHistory,
  getCachedFxRates,
  getCachedSpot,
} from "@/lib/cached-fetchers";
import { chartHistory } from "@/lib/history";
import { pick } from "@/lib/i18n-text";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schemas";

import { METAL_SLUGS, metalFaqs, metalMeta, metalName, type MetalSlug } from "./faq.i18n";
import { isOtherMetal, metalHeadings, MetalPrices } from "./metal-prices";

/** The traders' chart of the page's own metal: the silver page used to open on gold. */
const TV_SYMBOL: Record<MetalSlug, string> = {
  gold: "TVC:GOLD",
  silver: "TVC:SILVER",
  platinum: "TVC:PLATINUM",
  palladium: "TVC:PALLADIUM",
};

const METAL_ID: Record<MetalSlug, "XAU" | "XAG" | "XPT" | "XPD"> = {
  gold: "XAU",
  silver: "XAG",
  platinum: "XPT",
  palladium: "XPD",
};

const isMetal = (s: string): s is MetalSlug => (METAL_SLUGS as readonly string[]).includes(s);

export function generateStaticParams() {
  // gold is served by /spot-gold (proxy 308).
  return withLocales(METAL_SLUGS.filter((m) => m !== "gold").map((metal) => ({ metal })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; metal: string }>;
}) {
  const { locale, metal } = await params;
  if (!isMetal(metal)) return {};
  const t = await getTranslations({ locale, namespace: "SubPage" });
  const name = metalName(metal, locale);
  const spot = await getCachedSpot(METAL_ID[metal]);
  const meta = spot && spot.price > 0 ? metalMeta(metal, locale, spot.price) : null;
  return withSocial({
    title: meta ? { absolute: meta.title } : t("metalH1", { metal: name }),
    description: meta?.description ?? t("metalIntro", { metal: name }),
    alternates: buildAlternates(locale, `/precious-metals/${metal}`),
    openGraph: buildOpenGraph(locale, `/precious-metals/${metal}`),
  });
}

export default async function MetalPage({
  params,
}: {
  params: Promise<{ locale: string; metal: string }>;
}) {
  const { locale, metal } = await params;
  if (!isMetal(metal)) notFound();
  setRequestLocale(locale);
  const id = METAL_ID[metal];
  const name = metalName(metal, locale);

  const spotPromise = getCachedSpot(id);
  const goldPromise = getCachedSpot("XAU");
  const fxPromise = getCachedFxRates();
  const historyPromise = getCachedAllHistory("1y");

  const pageUrl = canonicalPath(locale, `/precious-metals/${metal}`);
  const faqItems = metalFaqs(metal, id, locale);
  const metalFaqSchema = faqPageSchema(pageUrl, faqItems, locale);

  return (
    <PageShell
      locale={locale}
      namespace="SubPage"
      titleKey="metalH1"
      introKey="metalIntro"
      titleVars={{ metal: name }}
      introVars={{ metal: name }}
      showChart={false}
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(metalFaqSchema).replace(/</g, "\\u003c") }}
      />
      {/* Inline, not in Suspense: an inner boundary streamed this after the footer,
          outside <main>. Data is "use cache". */}
      {(async () => <HeroSpot spot={await spotPromise} />)()}
      {isOtherMetal(metal)
        ? (async () => {
            const [spot, gold, fx, h] = await Promise.all([spotPromise, goldPromise, fxPromise, historyPromise]);
            return (
              <>
                <MetalPrices metal={metal} locale={locale} spot={spot} gold={gold} fx={fx} />
                <MovesTable
                  id="metal-moves"
                  locale={locale}
                  heading={metalHeadings(metal, locale).moves}
                  points={h[id]}
                  periods={["1w", "1m", "3m", "6m", "1y"]}
                  openDay={spot ? new Date(spot.timestamp * 1000).toISOString().slice(0, 10) : undefined}
                />
              </>
            );
          })()
        : null}
      {(async () => {
        const [h, fx] = await Promise.all([historyPromise, fxPromise]);
        return <PriceChart histories={chartHistory(h)} fx={fx} initialMetal={id} />;
      })()}
      <TradingViewChart symbol={TV_SYMBOL[metal]} />
      <PageFaq
        id="metal-faq"
        heading={pick(locale, { en: "Frequently asked questions", ar: "أسئلة شائعة", tr: "Sık sorulan sorular", hi: "अक्सर पूछे जाने वाले प्रश्न" })}
        items={faqItems}
      />
    </PageShell>
  );
}

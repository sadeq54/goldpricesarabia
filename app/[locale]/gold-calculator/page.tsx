import { getTranslations, setRequestLocale } from "next-intl/server";

import { Calculator } from "@/components/Calculator";
import { PageFaq } from "@/components/PageFaq";
import { calculatorQuote } from "@/lib/calculator-quote";
import { pick } from "@/lib/i18n-text";
import { PageShell } from "@/components/PageShell";
import { getCachedFxRates, getCachedSpot } from "@/lib/cached-fetchers";
import { ExplainerSection } from "@/components/ExplainerSection";
import { CALC_EXPLAINER } from "@/content/explainers";
import { withSocial, buildAlternates, buildOpenGraph, canonicalPath } from "@/lib/metadata";
import { bundleSchemas, faqPageSchema, webApplicationSchema } from "@/lib/schemas";
import { calcFaqs, calcWebAppText } from "./calculator.i18n";
import { calcSeoText, WeightPrices } from "./weight-prices";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SubPage" });
  // Arabic and English carry today's 10 g 21K price, like the price pages do;
  // the plain title stays when the feed is down and on the other locales.
  const [spot, fx] = await Promise.all([getCachedSpot("XAU"), getCachedFxRates()]).catch(() => [null, null] as const);
  const live = calcSeoText(locale, spot, fx);
  return withSocial({
    title: live ? { absolute: live.title } : t("calcH1"),
    description: live?.description ?? t("calcIntro"),
    alternates: buildAlternates(locale, "/gold-calculator"),
    openGraph: buildOpenGraph(locale, "/gold-calculator"),
  });
}

export default async function GoldCalculatorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const spotPromise = getCachedSpot("XAU");
  const fxPromise = getCachedFxRates();

  const pageUrl = canonicalPath(locale, "/gold-calculator");

  const faqs = calcFaqs(locale);
  const webAppText = calcWebAppText(locale);

  // `webApplicationSchema` / `faqPageSchema` still type `language` as
  // "ar" | "en"; the value is only forwarded to `inLanguage`, so the page
  // locale is the right thing to pass.
  const schemaLang = locale as "ar" | "en";

  const calcWebApp = webApplicationSchema({
    pageUrl,
    name: webAppText.name,
    description: webAppText.description,
    language: schemaLang,
    features: webAppText.features,
  });

  const calcFaqSchema = faqPageSchema(pageUrl, faqs, schemaLang);

  // No HowTo schema (2026-11-23): Google retired HowTo rich results, and its steps
  // were never printed on the page. The visible explainer below replaces it.
  const schemaPayload = bundleSchemas(calcWebApp, calcFaqSchema);

  return (
    <PageShell
      locale={locale}
      namespace="SubPage"
      titleKey="calcH1"
      introKey="calcIntro"
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaPayload).replace(/</g, "\\u003c") }}
      />
      {(async () => {
        const [s, fx] = await Promise.all([spotPromise, fxPromise]);
        const calcSpot = calculatorQuote(s);
        return <Calculator spot={calcSpot} fx={fx} />;
      })()}
      {(async () => {
        const [s, fx] = await Promise.all([spotPromise, fxPromise]);
        return <WeightPrices locale={locale} spot={s} fx={fx} />;
      })()}
      <ExplainerSection id="calc-explainer" locale={locale} text={CALC_EXPLAINER} />
      <PageFaq
        id="calculator-faq"
        heading={pick(locale, { en: "Frequently asked questions", ar: "أسئلة شائعة", tr: "Sık sorulan sorular", hi: "अक्सर पूछे जाने वाले प्रश्न" })}
        items={faqs}
      />
    </PageShell>
  );
}

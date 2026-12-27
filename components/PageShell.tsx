import { createTranslator } from "next-intl";

import { staticMessages } from "@/lib/static-messages";

import { AdSensePlacement } from "@/components/AdSensePlacement";
import { Faq } from "@/components/Faq";
import { Header } from "@/components/Header";
import { TradingViewChart } from "@/components/TradingViewChart";

type PageShellBase = {
  badge?: React.ReactNode;
  children: React.ReactNode;
  showFaq?: boolean;
  showChart?: boolean;
  chartCurrency?: string;
};

/**
 * Legacy callers: pass pre-resolved `title` (string) + optional `intro` node.
 * The H1 renders inline in the dynamic page body — visible to JS-rendering
 * crawlers (Googlebot) but NOT to the static PPR shell (Seobility, Bing
 * fallback, AI bots, Lighthouse SEO).
 */
type PageShellLegacy = PageShellBase & {
  title: string;
  intro?: React.ReactNode;
  locale?: undefined;
  namespace?: undefined;
};

/**
 * Static-cached callers: pass `locale` + `namespace` + `titleKey` (+ optional
 * `introKey`, vars). PageShell renders the H1/intro via a `"use cache"` server
 * sub-component → lands in the static prerender that every crawler reads
 * first. Use this on every SEO-targeted page.
 */
type PageShellCached = PageShellBase & {
  locale: string;
  namespace: string;
  titleKey: string;
  introKey?: string;
  titleVars?: Record<string, string | number | Date>;
  introVars?: Record<string, string | number | Date>;
  title?: undefined;
  intro?: undefined;
};

type PageShellProps = PageShellLegacy | PageShellCached;

export function PageShell(props: PageShellProps) {
  const {
    badge,
    children,
    showFaq = false,
    // TradingView for traders (loads only when tapped). Removed in the Nov 30
    // redesign by mistake; Sadeq asked for it back on 2026-12-05.
    showChart = true,
    chartCurrency,
  } = props;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <section className="min-w-0 space-y-8">
          {props.locale && props.namespace && props.titleKey ? (
            <CachedPageHero
              locale={props.locale}
              namespace={props.namespace}
              titleKey={props.titleKey}
              introKey={props.introKey}
              titleVars={props.titleVars}
              introVars={props.introVars}
              badge={badge}
            />
          ) : (
            <PageHero title={props.title ?? ""} intro={props.intro} badge={badge} />
          )}
          {children}
          {/* After the content: at the top it was a blank 560 px box while it loaded,
              above the articles, the calculator and the prices (2026-12-27). */}
          {showChart ? <TradingViewChart currency={chartCurrency} /> : null}
          <AdSensePlacement name="inContent" />
          {showFaq ? <Faq /> : null}
        </section>
      </main>
    </>
  );
}

/**
 * Static-cached H1 + intro + optional badge. Calls `getTranslations` inside
 * a `"use cache"` boundary so the rendered HTML lands in the PPR static shell
 * — non-JS crawlers see real H1 text instead of an empty <main>.
 */
function CachedPageHero({
  locale,
  namespace,
  titleKey,
  introKey,
  titleVars,
  introVars,
  badge,
}: {
  locale: string;
  namespace: string;
  titleKey: string;
  introKey?: string;
  titleVars?: Record<string, string | number | Date>;
  introVars?: Record<string, string | number | Date>;
  badge?: React.ReactNode;
}) {
  // SYNCHRONOUS. Async components get wrapped in implicit Suspense and stream
  // as hidden reveal payloads AFTER </main>, which non-JS crawlers (Seobility,
  // Bing fallback, AI bots) skip → "0 words / 0 H1". Sync server component =
  // inlined directly into the static prerender. Messages are static imports,
  // createTranslator is sync → zero perf cost.
  const t = createTranslator({ locale, namespace, messages: staticMessages(locale) });
  return <PageHero title={t(titleKey, titleVars)} intro={introKey ? t(introKey, introVars) : undefined} badge={badge} />;
}

/** Plain page heading: optional eyebrow line, H1, one intro paragraph. No pills. */
function PageHero({ title, intro, badge }: { title: string; intro?: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <header>
      {badge ? <p className="mb-1 text-[13px] text-[var(--color-text-dim)]">{badge}</p> : null}
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-[28px]">{title}</h1>
      {intro ? (
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[var(--color-text-muted)]">{intro}</p>
      ) : null}
    </header>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";

import { Header } from "@/components/Header";
import { Link } from "@/i18n/navigation";
import { pick, type LocaleText } from "@/lib/i18n-text";
import { withSocial, buildAlternates, buildOpenGraph } from "@/lib/metadata";

import { isoDayLabel } from "@/lib/seo";
/** Every provider the method text names, in the order it names them. */
const SOURCES: Array<{ label: LocaleText; href: string }> = [
  {
    label: { en: "Swissquote (spot gold, silver, platinum, palladium)", ar: "Swissquote (السعر الفوري للذهب والفضة والبلاتين والبلاديوم)", tr: "Swissquote (altın, gümüş, platin, paladyum spot fiyatı)", hi: "Swissquote (सोना, चांदी, प्लैटिनम, पैलेडियम का स्पॉट भाव)" },
    href: "https://www.swissquote.com/",
  },
  {
    label: { en: "Paxos — PAX Gold (PAXG)", ar: "Paxos — رمز الذهب PAXG", tr: "Paxos — PAX Gold (PAXG)", hi: "Paxos — PAX Gold (PAXG)" },
    href: "https://www.paxos.com/assets/paxg",
  },
  {
    label: { en: "fawazahmed0/exchange-api (daily exchange rates)", ar: "fawazahmed0/exchange-api (أسعار الصرف اليومية)", tr: "fawazahmed0/exchange-api (günlük döviz kurları)", hi: "fawazahmed0/exchange-api (रोज़ाना विनिमय दरें)" },
    href: "https://github.com/fawazahmed0/exchange-api",
  },
  {
    label: { en: "Yahoo Finance — GC=F (COMEX gold future)", ar: "Yahoo Finance — GC=F (عقد الذهب الآجل في COMEX)", tr: "Yahoo Finance — GC=F (COMEX altın vadeli)", hi: "Yahoo Finance — GC=F (COMEX सोना वायदा)" },
    href: "https://finance.yahoo.com/quote/GC=F/",
  },
  {
    label: { en: "CME Group — COMEX gold futures", ar: "CME Group — عقود الذهب الآجلة في COMEX", tr: "CME Group — COMEX altın vadeli işlemleri", hi: "CME Group — COMEX सोना वायदा" },
    href: "https://www.cmegroup.com/markets/metals/precious/gold.html",
  },
  {
    label: { en: "LBMA — precious metal prices", ar: "LBMA — أسعار المعادن النفيسة", tr: "LBMA — değerli metal fiyatları", hi: "LBMA — कीमती धातुओं के भाव" },
    href: "https://www.lbma.org.uk/prices-and-data/lbma-precious-metal-prices",
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "InfoPage" });
  return withSocial({
    title: t("methodologyH1"),
    description: t("methodologyIntro"),
    alternates: buildAlternates(locale, "/methodology"),
    openGraph: buildOpenGraph(locale, "/methodology"),
  });
}

export default async function MethodologyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "InfoPage" });
  const now = "2026-10-20";

  const sections: Array<{ h2: string; body: string }> = [
    { h2: t("methodologySpotH2"), body: t("methodologySpot") },
    { h2: t("methodologyKaratH2"), body: t("methodologyKarat") },
    { h2: t("methodologyFxH2"), body: t("methodologyFx") },
    { h2: t("methodologyLocalH2"), body: t("methodologyLocal") },
    { h2: t("methodologyOtherH2"), body: t("methodologyOther") },
    { h2: t("methodologyHistoryH2"), body: t("methodologyHistory") },
    { h2: t("methodologyLimitsH2"), body: t("methodologyLimits") },
  ];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <article>
          <header className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-[var(--color-gold)]">
              {t("methodologyH1")}
            </h1>
            <p className="mt-2 text-xs text-[var(--color-text-dim)]">
              {t("lastUpdated")}: <time dateTime={now}>{isoDayLabel(locale, now)}</time>
            </p>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-text)]">
              {t("methodologyIntro")}
            </p>
          </header>
          {sections.map((s) => (
            <section key={s.h2} className="mt-8">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">{s.h2}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                {s.body}
              </p>
            </section>
          ))}
          {/* The providers named above, linked (2026-11-23: the page named its
              sources without linking any of them). */}
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">{t("methodologySourcesH2")}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {SOURCES.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-6 items-center text-[var(--color-gold)] hover:underline"
                  >
                    {pick(locale, s.label)} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <nav className="mt-12 flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-6 text-sm">
            <Link href="/about" className="text-[var(--color-gold)] underline hover:no-underline">
              {t("aboutH1")} →
            </Link>
            <Link
              href="/editorial-standards"
              className="text-[var(--color-gold)] underline hover:no-underline"
            >
              {t("editorialH1")} →
            </Link>
          </nav>
        </article>
      </main>
    </>
  );
}

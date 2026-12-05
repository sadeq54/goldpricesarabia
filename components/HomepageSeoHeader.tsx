import { createTranslator } from "next-intl";

import { Flag } from "@/components/Flag";
import { pick } from "@/lib/i18n-text";
import { hasCountryPage } from "@/lib/karat-pages";
import { canonicalPath } from "@/lib/metadata";
import { staticMessages } from "@/lib/static-messages";

import { MENA_COUNTRIES, QUICK_LINKS, seoHeaderText } from "./HomepageSeoHeader.i18n";

/**
 * Homepage hero + content-rich static SEO block.
 *
 * Rendered with `"use cache"` so the full block — H1, intro, quick-link nav,
 * 2 H2 sections, body copy and the MENA country grid —
 * lands in the PPR prerender. This is what Seobility, Bing's JS-fallback,
 * AI bots and Lighthouse SEO actually parse.
 *
 * `createTranslator` (not `getTranslations`) is request-free → safe in cache.
 * Plain `<a>` (not next-intl `<Link>`) for the same reason — Link reads
 * request config to resolve the locale prefix, which is forbidden in cache.
 */
export function HomepageSeoHeader({
  locale,
  part = "all",
}: {
  locale: string;
  /**
   * "intro" = H1 + intro + quick links; "title" = the H1 alone (above the price);
   * "lead" = intro + quick links (below the price); "content" = the SEO sections.
   */
  part?: "intro" | "title" | "lead" | "content" | "all";
}) {
  // SYNCHRONOUS. Async components stream as hidden Suspense reveals AFTER
  // </main>, which non-JS crawlers (Seobility, Bing fallback, AI bots) skip
  // → "0 words, 0 H1, 0 links". Sync = inlined directly in static prerender.
  const t = createTranslator({ locale, namespace: "Page", messages: staticMessages(locale) });
  const s = seoHeaderText(locale);

  const showTitle = part === "all" || part === "intro" || part === "title";
  const showLead = part === "all" || part === "intro" || part === "lead";
  const showContent = part === "all" || part === "content";

  return (
    <>
      {showTitle ? (
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-[28px]">
            {t("h1")}
          </h1>
        </header>
      ) : null}
      {showLead ? (
      <div>
        <p className="max-w-3xl text-[15px] leading-relaxed text-[var(--color-text-muted)]">
          {t.rich("intro", {
            // The <ar> tag wraps the *other* language: English inside the
            // Arabic intro, Arabic inside every other locale's intro.
            ar: (chunks) => (
              <span
                lang={locale === "ar" ? "en" : "ar"}
                className="text-[var(--color-text)]"
              >
                {chunks}
              </span>
            ),
          })}
        </p>
        <nav
          aria-label={s.quickLinks}
          className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px]"
        >
          {QUICK_LINKS.map((item) => (
            <a
              key={item.href}
              href={canonicalPath(locale, item.href)}
              className="inline-flex min-h-8 items-center text-[var(--color-gold)] hover:underline"
            >
              {pick(locale, item.label)}
            </a>
          ))}
        </nav>
      </div>
      ) : null}

      {showContent ? (
        <>
      {/* Static SEO content — ensures Seobility, Bing's JS-fallback, AI bots
          and Lighthouse parse a content-rich homepage instead of an empty
          dynamic shell. Word count and structured headings here are the
          biggest lever on Page Quality + Page Structure scores. */}
      <section
        aria-labelledby="why-heading"
        className="mt-10 max-w-3xl"
      >
        <h2
          id="why-heading"
          className="text-[18px] font-semibold text-[var(--color-text)]"
        >
          {s.deliversH2}
        </h2>
        <p className="mt-3 text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
          {s.delivers.map((seg, i) =>
            typeof seg === "string" ? seg : <strong key={i}>{seg.b}</strong>,
          )}
        </p>
      </section>

      <section
        aria-labelledby="coverage-heading"
        className="mt-10 max-w-3xl"
      >
        <h2
          id="coverage-heading"
          className="text-[18px] font-semibold text-[var(--color-text)]"
        >
          {s.coverageH2}
        </h2>
        <p className="mt-3 text-[15px] leading-[1.85] text-[var(--color-text-muted)]">
          {s.coverageP}
        </p>
        <ul className="mt-3 columns-2 gap-6 text-[14px] sm:columns-3 md:columns-5">
          {MENA_COUNTRIES.filter((c) => hasCountryPage(locale, c.slug)).map((c) => (
            <li key={c.slug}>
              <a
                href={canonicalPath(locale, `/${c.slug}/gold-price/21k`)}
                className="flex min-h-8 items-center gap-2 text-[var(--color-gold)] hover:underline"
              >
                <Flag cc={c.cc} name={pick(locale, c.name)} locale={locale} size={14} />
                <span>{pick(locale, c.name)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

        </>
      ) : null}
    </>
  );
}

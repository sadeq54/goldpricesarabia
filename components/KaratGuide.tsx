import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/i18n-text";
import { karatGuideText } from "@/lib/karat-guide";

/**
 * The "what this karat actually is" section.
 *
 * `full` (the karat hub, `/gold-price/[karat]`): the whole guide.
 * `summary` (every `/[country]/gold-price/[karat]` page): heading, spec, the
 * country sentence and a link to the full guide. The guide used to be printed in
 * full on all ~190 country pages, word for word, which is the "long segments of
 * text repeated across pages" Google's AdSense guidance asks publishers to avoid
 * (2026-11-23); the copy now lives once, on the karat hub.
 *
 * SYNCHRONOUS server component on purpose, matching `CountryGoldPriceHeader`:
 * an async child would be wrapped in Suspense and stream after `</main>`, so
 * crawlers that do not run JS would miss it. Sync means it is inlined into the
 * static PPR shell and is present in the raw HTML.
 */
export function KaratGuide({
  locale,
  karat,
  slug = "",
  countryName = "",
  variant = "full",
}: {
  locale: string;
  karat: string;
  slug?: string;
  countryName?: string;
  variant?: "full" | "summary";
}) {
  const guide = karatGuideText(locale, karat, countryName, slug);
  if (guide.paragraphs.length === 0) return null;
  const id = `karat-guide-${slug || "hub"}-${karat}`;
  const k = karat.replace(/k$/i, "");

  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={id} className="text-lg font-semibold text-[var(--color-text)]">
          {guide.heading}
        </h2>
        {guide.spec ? (
          <span className="text-xs text-[var(--color-gold)]">{guide.spec}</span>
        ) : null}
      </div>

      <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
        {variant === "full"
          ? guide.paragraphs.map((p) => <p key={p.slice(0, 32)}>{p}</p>)
          : null}
        {variant === "summary" && guide.local ? (
          <p className="text-[var(--color-text)]">{guide.local}</p>
        ) : null}
        {variant === "summary" ? (
          <p>
            <Link
              href={`/gold-price/${karat}` as never}
              className="font-medium text-[var(--color-gold)] hover:underline"
            >
              {pick(locale, {
                en: `Full guide to ${k}K gold: purity, uses, resale →`,
                ar: `الدليل الكامل لذهب عيار ${k}: النقاء والاستخدام وإعادة البيع ←`,
                tr: `${k} ayar altın rehberinin tamamı: saflık, kullanım, yeniden satış →`,
                hi: `${k} कैरेट सोने की पूरी गाइड: शुद्धता, इस्तेमाल, दोबारा बिक्री →`,
              })}
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}

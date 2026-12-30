import { Arrow } from "@/components/Arrow";
import { ARTICLES } from "@/content/news/articles";
import { Link } from "@/i18n/navigation";
import { localeMeta } from "@/i18n/routing";
import { pick, type LocaleText } from "@/lib/i18n-text";

type Tile = { href: string; label: LocaleText; anchor?: boolean };

const YESTERDAY: LocaleText = { en: "Yesterday's price", ar: "سعر الأمس", tr: "Dünkü fiyat", hi: "कल का भाव" };
const HISTORY: LocaleText = { en: "Price history", ar: "سجل الأسعار", tr: "Fiyat geçmişi", hi: "भाव का इतिहास" };
const CALCULATOR: LocaleText = { en: "Calculator", ar: "الحاسبة", tr: "Hesaplayıcı", hi: "कैलकुलेटर" };
const COUNTRIES: LocaleText = { en: "All countries", ar: "كل الدول", tr: "Tüm ülkeler", hi: "सभी देश" };

/**
 * Short next steps right under the price, goldprice.org style: four large
 * links and the three newest articles, no prose. After the redesign visitors
 * got their price and left (1.60 to 1.27 pages per visit on phones).
 *
 * `home` swaps the calculator (it is further down the homepage) for
 * yesterday's price, which only the karat pages show. `part` splits the
 * links (right under the price) from the articles (after the charts).
 */
export function NextSteps({
  locale,
  year,
  home = false,
  part,
}: {
  locale: string;
  year?: number;
  home?: boolean;
  part: "links" | "articles";
}) {
  const tiles: Tile[] = [
    home ? { href: "/gold-price/24k#recent-prices-heading", label: YESTERDAY } : { href: "/gold-calculator", label: CALCULATOR },
    { href: "/historical-gold-prices", label: HISTORY },
    ...(year
      ? [{ href: `/historical-gold-prices/${year}`, label: { en: `Gold in ${year}`, ar: `الذهب في ${year}`, tr: `${year}'da altın`, hi: `${year} में सोना` } }]
      : []),
    { href: "/gold-price", label: COUNTRIES },
  ];

  // Articles exist in Arabic and English only; Turkish and Hindi pages skip them
  // rather than show English titles.
  const articles =
    part === "articles" && (locale === "ar" || locale === "en")
      ? [...ARTICLES]
          .map((a, i) => ({ a, i, d: a.updatedAt ?? a.publishedAt }))
          .sort((x, y) => y.d.localeCompare(x.d) || x.i - y.i)
          .slice(0, 3)
      : [];
  const date = new Intl.DateTimeFormat(localeMeta(locale).intl, { day: "numeric", month: "short", timeZone: "UTC" });

  if (part === "articles" && !articles.length) return null;
  return (
    <section
      aria-label={
        part === "links"
          ? pick(locale, { en: "Related pages", ar: "صفحات مرتبطة", tr: "İlgili sayfalar", hi: "संबंधित पेज" })
          : pick(locale, { en: "Guides", ar: "أدلة", tr: "Rehberler", hi: "गाइड" })
      }
    >
      {part === "links" ? (
      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.href}
            href={t.href as never}
            className="flex min-h-12 items-center justify-between gap-2 border lg:min-h-10 border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-2 text-[15px] font-medium text-[var(--color-text)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
          >
            <span>{pick(locale, t.label)}</span>
            <Arrow locale={locale} className="text-[var(--color-gold)]" />
          </Link>
        ))}
      </nav>
      ) : null}

      {articles.length ? (
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--color-text)]">
            {pick(locale, { en: "Latest articles", ar: "أحدث المقالات", tr: "Son yazılar", hi: "नए लेख" })}
          </h2>
          <ul className="mt-2 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {articles.map(({ a, d }) => (
              <li key={a.slug}>
                <Link
                  href={`/news/${a.slug}` as never}
                  className="flex min-h-12 items-center justify-between gap-4 py-2 text-[14px] text-[var(--color-text)] hover:text-[var(--color-gold)]"
                >
                  <span>{pick(locale, { en: a.title_en, ar: a.title_ar })}</span>
                  <time dateTime={d} className="shrink-0 text-[12px] text-[var(--color-text-dim)]">
                    {date.format(new Date(d))}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

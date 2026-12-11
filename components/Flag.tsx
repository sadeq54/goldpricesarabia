/**
 * Self-hosted SVG flag (3x2 aspect) from country-flag-icons, copied at
 * setup time into /public/flags/{cc}.svg (lowercase). Replaces emoji flags
 * which don't render on Windows Chrome (no native regional-indicator glyphs).
 *
 *   <Flag cc="SA" /> — 24×16 default
 *   <Flag cc="SA" size={12} alt="Saudi Arabia flag" />
 */
const FLAG_OF = {
  en: (n: string) => `${n} flag`,
  ar: (n: string) => `علم ${n}`,
  tr: (n: string) => `${n} bayrağı`,
  hi: (n: string) => `${n} का झंडा`,
} as const;

/** "Flag of {name}" in the page's language: says more than the name beside it
 * (Lighthouse flags an alt that repeats the adjacent text) and is never empty
 * (Seobility counts empty alts as missing). */
export function flagAlt(locale: string | undefined, name: string): string {
  return (FLAG_OF[(locale ?? "en") as keyof typeof FLAG_OF] ?? FLAG_OF.en)(name);
}

export function Flag({
  cc,
  className,
  alt,
  name,
  locale,
  size = 16,
}: {
  cc: string;
  className?: string;
  alt?: string;
  /** Country (or currency) name: the alt text becomes "flag of {name}". */
  name?: string;
  locale?: string;
  size?: number;
}) {
  const code = cc.toLowerCase();
  const w = Math.round(size * 1.5);
  // Default alt = "{CC} flag" so SF / Lighthouse stop flagging empty alts.
  // Callers can pass alt="" explicitly for genuinely decorative cases (next to
  // visible country-name text — most uses) and the screen reader will skip it.
  // Flags always sit next to the written country name, so they are decorative
  // by default (empty alt; screen readers skip them). Pass alt to describe one.
  // SEO checkers (Seobility) count empty alts as missing, and a page has up to
  // 80 flags, so every caller that knows the name passes it (2026-12-06).
  const resolvedAlt =
    alt ?? (name ? (FLAG_OF[(locale ?? "en") as keyof typeof FLAG_OF] ?? FLAG_OF.en)(name) : "");
  return (
    <img
      src={`/flags/${code}.svg`}
      alt={resolvedAlt}
      width={w}
      height={size}
      loading="lazy"
      decoding="async"
      className={`inline-block align-text-bottom ${className ?? ""}`}
      role={resolvedAlt === "" ? "presentation" : undefined}
    />
  );
}

import type { ExplainerSet } from "@/content/explainers";

/** Hand-written explainer (content/explainers.ts). Synchronous so it renders inside <main>. */
export function ExplainerSection({
  id,
  locale,
  text,
}: {
  id: string;
  locale: string;
  text: ExplainerSet;
}) {
  const t = text[locale as keyof ExplainerSet];
  if (!t) return null;
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-xl font-semibold text-[var(--color-text)]">
        {t.heading}
      </h2>
      {t.paragraphs.map((p) => (
        <p key={p.slice(0, 32)} className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)]">
          {p}
        </p>
      ))}
    </section>
  );
}

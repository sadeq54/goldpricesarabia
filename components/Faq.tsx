import { useTranslations } from "next-intl";

/** Site-wide FAQ: plain heading and a list of questions (`.qa` in globals.css). */
export function Faq() {
  const t = useTranslations("Faq");
  const items = t.raw("items") as Array<{ q: string; a: string }>;

  return (
    <section aria-labelledby="faq-heading" className="max-w-3xl">
      <h2 id="faq-heading" className="text-[19px] font-semibold text-[var(--color-text)]">
        {t("heading")}
      </h2>
      <div className="qa mt-2">
        {items.map((item, i) => (
          <details key={item.q} open={i === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

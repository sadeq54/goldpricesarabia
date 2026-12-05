import { isRtl } from "@/i18n/routing";

/**
 * "Go to" arrow pointing the reading direction. Inside an `dir="ltr"` box so
 * the browser draws the sign as written: left of Arabic text it would mirror
 * in some runs and not in others (seen 2026-12-06).
 */
export function Arrow({ locale, className }: { locale: string; className?: string }) {
  return (
    <span aria-hidden dir="ltr" className={className}>
      {isRtl(locale) ? "‹" : "›"}
    </span>
  );
}

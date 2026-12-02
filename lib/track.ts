/** Which choices people make (GTM dataLayer for GA4, Clarity custom event). Browser only. */
export function track(event: string, value: string) {
  try {
    const w = window as unknown as { dataLayer?: unknown[]; clarity?: (...a: unknown[]) => void };
    w.dataLayer?.push({ event, choice: value });
    w.clarity?.("event", event);
  } catch {
    /* analytics blocked: nothing to do */
  }
}

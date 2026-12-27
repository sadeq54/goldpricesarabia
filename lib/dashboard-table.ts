import { pick } from "@/lib/i18n-text";

/**
 * Shared by DashboardQuotes (client) and the homepage's first-paint preview
 * in PriceDashboard (server). Plain values must not come from the "use client"
 * module: on the server they arrive as client references, not strings.
 */
export function priceTableHeads(locale: string, withBuy: boolean): string[] {
  const karat = pick(locale, { en: "Per gram", ar: "الصنف (للغرام)", tr: "Gram", hi: "प्रति ग्राम" });
  return withBuy
    ? [karat, pick(locale, { en: "Selling price", ar: "سعر البيع", tr: "Satış", hi: "बिक्री भाव" }), pick(locale, { en: "Buying price", ar: "سعر الشراء", tr: "Alış", hi: "ख़रीद भाव" })]
    : [karat, pick(locale, { en: "Price", ar: "السعر", tr: "Fiyat", hi: "भाव" })];
}

export const PREVIEW_TABLE_CLASS = "mt-3 w-full max-w-md border-collapse text-[14px]";
export const SOURCE_LINE_CLASS = "mt-2 max-w-md text-[12px] leading-5 text-[var(--color-text-dim)]";

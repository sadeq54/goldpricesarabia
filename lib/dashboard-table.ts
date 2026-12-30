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
/**
 * The source line in pieces of a few words, each its own inline-block. As one
 * paragraph it was the largest text on a phone, and React painting it again
 * after the preview moved the homepage's Largest Contentful Paint from 2 s to
 * 6 s in every market with shop prices (2026-12-30).
 */
export function sourcePieces(line: string): string[] {
  const pieces: string[] = [];
  for (const word of line.split(" ").filter(Boolean)) {
    const last = pieces[pieces.length - 1];
    if (last && last.length + word.length < 22) pieces[pieces.length - 1] = `${last} ${word}`;
    else pieces.push(word);
  }
  return pieces;
}

export const SOURCE_LINE_CLASS = "mt-2 max-w-md text-[12px] leading-5 text-[var(--color-text-dim)]";

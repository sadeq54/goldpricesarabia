import { Geist, IBM_Plex_Sans_Arabic, Noto_Sans_Devanagari } from "next/font/google";

/**
 * Brand typography, self-hosted via next/font (zero layout shift, no
 * external <link> requests, automatic fallback metric adjustment).
 *
 * - Geist        → Latin UI + display (en, fr, tr). Modern grotesk, tight tracking.
 * - Prices use Geist too, with tabular figures (`.num` / `.font-mono` in
 *   globals.css); Geist Mono was dropped 2026-10-19 for readability.
 * - IBM Plex Sans Arabic → Arabic + Urdu UI + display. Same industrial DNA as
 *   Geist, excellent rendering at data sizes, covers the Urdu-specific letters
 *   (ٹ ڈ ڑ ں ے ہ). Latin glyphs never used (Geist sits first in the stack),
 *   so the two never clash.
 * - Noto Sans Devanagari → Hindi. Sits after Plex Arabic in `--font-sans`;
 *   only Devanagari code points ever reach it.
 *
 * Preloads (Lighthouse 2026-12-11): every page used to preload 14 files
 * (~430 KB): Plex Arabic in five weights twice (its Latin copy is never
 * shown, Geist comes first) and Noto Devanagari on non-Hindi pages. Now
 * Plex Arabic is the Arabic subset in the four weights the CSS uses (no 300),
 * and Devanagari is not preloaded (Hindi pages fetch it from the CSS).
 */
export const fontSans = Geist({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist",
  display: "swap",
});

export const fontArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const fontDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
  preload: false,
});

/** Class string carrying all font CSS variables — apply once on <html>. */
export const fontVariables = `${fontSans.variable} ${fontArabic.variable} ${fontDevanagari.variable}`;

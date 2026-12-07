import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/metadata";

/**
 * Robots policy:
 * 1. Allow standard search crawlers globally except /api/, /admin/ and the embeds.
 * 2. Explicitly allow AI / LLM training + retrieval crawlers (GPTBot,
 *    ClaudeBot, PerplexityBot, Google-Extended, etc.) so the site appears in
 *    AI Overviews, ChatGPT search, Perplexity, and Claude citations. Live
 *    gold prices are public data — there is no privacy reason to block them,
 *    and exclusion would hurt entity visibility in AI answers.
 * 3. Disallow the bad-citizen scraper bots that ignore Crawl-delay.
 */
/** Not for any crawler: JSON endpoints, admin, and the iframe widgets. */
const PRIVATE = ["/api/", "/admin/", "/widgets/embed/"];

/**
 * A crawler follows only the most specific group that names it. The named
 * groups below used to say just `Allow: /`, so Googlebot, Bingbot and the AI
 * crawlers never saw the `*` group's Disallow lines and were free to crawl
 * /api/ (found 2026-12-07). Every named group now repeats them.
 */
const open = (userAgent: string) => ({ userAgent, allow: "/", disallow: PRIVATE });

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // Search engines.
      ...["Googlebot", "Bingbot", "DuckDuckBot", "Yandex", "Baiduspider"].map(open),
      // AI / LLM crawlers — allowed for AI search visibility (AI Overviews,
      // ChatGPT, Perplexity, Claude, Mistral). Public price data; nothing
      // proprietary.
      ...[
        "GPTBot",
        "ChatGPT-User",
        "OAI-SearchBot",
        "ClaudeBot",
        "Claude-Web",
        "anthropic-ai",
        "PerplexityBot",
        "Perplexity-User",
        "Google-Extended",
        "Applebot",
        "Applebot-Extended",
        "Bytespider",
        "CCBot",
        "FacebookBot",
        "Meta-ExternalAgent",
        "Meta-ExternalFetcher",
        "Mistral-AI-User",
      ].map(open),
      // Scraper-bot deny-list. These ignore rate limits and rarely cite.
      { userAgent: "AhrefsBot", crawlDelay: 10, disallow: PRIVATE },
      { userAgent: "SemrushBot", crawlDelay: 10, disallow: PRIVATE },
      { userAgent: "MJ12bot", disallow: "/" },
      { userAgent: "DotBot", disallow: "/" },
      { userAgent: "PetalBot", disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

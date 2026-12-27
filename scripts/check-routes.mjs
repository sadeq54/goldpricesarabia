#!/usr/bin/env node
/**
 * Fail the build when a page or an article is missing from lib/valid-routes.ts.
 *
 * proxy.ts answers 404 for every address that file does not list, so a
 * forgotten line hides a page that works. Runs in `prebuild`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const listed = readFileSync(join(ROOT, "lib", "valid-routes.ts"), "utf-8");

/** Paths under app/[locale] that have a page.tsx, e.g. "about/privacy". */
function pagesIn(dir, path = []) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return pagesIn(join(dir, entry.name), [...path, entry.name]);
    return entry.name === "page.tsx" && path.length ? [path.join("/")] : [];
  });
}

// Routes with a parameter have their own rules in that file.
const pages = pagesIn(join(ROOT, "app", "[locale]")).filter((p) => !p.includes("["));
const news = join(ROOT, "content", "news");
const articles = readdirSync(news).flatMap((file) =>
  [...readFileSync(join(news, file), "utf-8").matchAll(/^\s+slug: "([^"]+)"/gm)].map((m) => m[1]),
);

const missing = [...pages, ...articles].filter((route) => !listed.includes(`"${route}"`));
if (missing.length) {
  console.error(`✗ lib/valid-routes.ts does not list: ${missing.join(", ")}. These would answer 404.`);
  process.exit(1);
}
console.log(`✓ lib/valid-routes.ts — ${pages.length} pages and ${articles.length} articles listed`);

/**
 * /api/indexnow — proxy endpoint for the IndexNow protocol (Bing + Yandex
 * push-indexing). Call POST /api/indexnow with `{ urls: ["https://..."] }`
 * after publishing or updating high-value content. Set INDEXNOW_KEY in env;
 * the matching key file is also exposed at /{INDEXNOW_KEY}.txt.
 *
 * IndexNow docs: https://www.indexnow.org/
 */
import { NextResponse } from "next/server";

import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/metadata";
import { isKnownDynamicRoute } from "@/lib/valid-routes";

const KEY = process.env.INDEXNOW_KEY ?? "";
const HOST = new URL(SITE_URL).hostname;

const MAX_URLS = 500;
const MAX_CALLS_PER_HOUR = 6;
let calls: number[] = [];

/** One of our own pages: anyone can call this route, so nothing else may be sent under our key. */
function isOurPage(raw: unknown): raw is string {
  if (typeof raw !== "string" || !raw.startsWith(`${SITE_URL}/`)) return false;
  const { pathname, search } = new URL(raw);
  const segments = pathname.split("/").filter(Boolean);
  if ((routing.locales as readonly string[]).includes(segments[0])) segments.shift();
  return !search && isKnownDynamicRoute(segments);
}

export async function POST(req: Request) {
  if (!KEY) {
    return NextResponse.json(
      { error: "INDEXNOW_KEY env var not set" },
      { status: 500 },
    );
  }
  let body: { urls?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON" }, { status: 400 });
  }
  const urls = Array.isArray(body?.urls) ? [...new Set(body.urls.filter(isOurPage))].slice(0, MAX_URLS) : [];
  if (urls.length === 0) {
    return NextResponse.json({ error: "Provide urls: string[] of pages on this site" }, { status: 400 });
  }
  const hourAgo = Date.now() - 3_600_000;
  calls = calls.filter((t) => t > hourAgo);
  if (calls.length >= MAX_CALLS_PER_HOUR) return NextResponse.json({ error: "Try again later" }, { status: 429 });
  calls.push(Date.now());
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `${SITE_URL}/${KEY}.txt`,
    urlList: urls,
  };
  let upstream: Response;
  try {
    upstream = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return NextResponse.json({ error: "IndexNow did not answer" }, { status: 502 });
  }
  return NextResponse.json(
    { submitted: urls.length, upstream_status: upstream.status },
    { status: upstream.ok ? 200 : 502 },
  );
}

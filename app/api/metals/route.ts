import { NextResponse } from "next/server";
import { cacheLife } from "next/cache";

import { fetchMetals } from "@/lib/goldapi";

async function getCachedMetals() {
  "use cache";
  // Polled once a minute by every open price page (lib/live-quote.ts).
  cacheLife({ stale: 20, revalidate: 30, expire: 120 });
  return await fetchMetals();
}

export async function GET() {
  const metals = await getCachedMetals();
  return NextResponse.json({ metals, fetched_at: new Date().toISOString() });
}

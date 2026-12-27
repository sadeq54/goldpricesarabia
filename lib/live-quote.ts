"use client";

import { useSyncExternalStore } from "react";

import type { MetalId } from "@/lib/dashboard";

/** One metal's newest quote (USD per ounce). `ts` is the quote's own time, in seconds. */
export type LiveQuote = {
  price: number;
  bid: number;
  ask: number;
  ch: number;
  chp: number;
  low: number;
  high: number;
  ts: number;
  dir: -1 | 0 | 1;
};
export type LiveSnapshot = {
  quotes: Partial<Record<MetalId, LiveQuote>>;
  /** The newest gold quote is old: the market is closed (weekend, daily break). */
  closed: boolean;
} | null;

const EVERY_MS = 60_000;
const FIRST_MS = 2_000;
const CLOSED_AFTER_S = 45 * 60;
const METALS: MetalId[] = ["XAU", "XAG", "XPT", "XPD"];

let snap: LiveSnapshot = null;
let last = 0;
let inFlight = false;
let interval: number | undefined;
let first: number | undefined;
const listeners = new Set<() => void>();

type ApiQuote = {
  price?: number;
  bid?: number;
  ask?: number;
  ch?: number;
  chp?: number;
  low_price?: number;
  high_price?: number;
  timestamp?: number;
  exchange?: string;
};

async function pull() {
  if (inFlight || document.visibilityState === "hidden") return;
  inFlight = true;
  last = Date.now();
  try {
    const r = await fetch("/api/metals", { cache: "no-store" });
    if (!r.ok) return;
    const data = (await r.json()) as { metals?: Partial<Record<MetalId, ApiQuote | null>> };
    const quotes: Partial<Record<MetalId, LiveQuote>> = { ...snap?.quotes };
    for (const m of METALS) {
      const q = data.metals?.[m];
      // "REFERENCE" is the server's stale constant (both sources down): never shown as live.
      if (!q || q.exchange === "REFERENCE" || !(Number(q.price) > 0) || !q.timestamp) continue;
      const old = quotes[m];
      if (old && q.timestamp <= old.ts) continue;
      const price = Number(q.price);
      quotes[m] = {
        price,
        bid: Number(q.bid) || price,
        ask: Number(q.ask) || price,
        ch: Number(q.ch) || 0,
        chp: Number(q.chp) || 0,
        low: Number(q.low_price) || price,
        high: Number(q.high_price) || price,
        ts: q.timestamp,
        dir: old ? (Math.sign(price - old.price) as -1 | 0 | 1) : 0,
      };
    }
    const closed = !!quotes.XAU && Date.now() / 1000 - quotes.XAU.ts > CLOSED_AFTER_S;
    snap = { quotes, closed };
    listeners.forEach((l) => l());
  } catch {
    /* offline or blocked: the page keeps the price it has */
  } finally {
    inFlight = false;
  }
}

const onVisible = () => {
  if (document.visibilityState === "visible" && Date.now() - last > 20_000) void pull();
};

function subscribe(l: () => void) {
  listeners.add(l);
  if (listeners.size === 1) {
    first = window.setTimeout(onVisible, FIRST_MS);
    interval = window.setInterval(() => void pull(), EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
  }
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) {
      window.clearTimeout(first);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

const serverSnapshot = () => null;

/**
 * The site's own quote (Swissquote, the same source the server renders), asked
 * for once a minute while the page is open and visible. One request feeds every
 * number on the page, so the price box, tables and calculator always agree.
 * Null until the first answer: the server-rendered price shows meanwhile.
 */
export function useLiveSnapshot(): LiveSnapshot {
  return useSyncExternalStore(subscribe, () => snap, serverSnapshot);
}

/** The live quote, only if it is newer than the one the page was rendered with. */
export function useNewerQuote(metal: MetalId, sinceTs: number | undefined): LiveQuote | null {
  const q = useLiveSnapshot()?.quotes[metal];
  return q && q.ts > (sinceTs ?? 0) ? q : null;
}

export type LivePrice = {
  xau: number | null;
  bid: number | null;
  ask: number | null;
  high24: number | null;
  low24: number | null;
  change24: number | null;
  changePct24: number | null;
  /** A quote arrived and the market is open. */
  isLive: boolean;
};

const NO_LIVE_PRICE: LivePrice = {
  xau: null,
  bid: null,
  ask: null,
  high24: null,
  low24: null,
  change24: null,
  changePct24: null,
  isLive: false,
};

/**
 * Gold's newest quote for the spot, per-ounce, per-gram, per-kilo and metals
 * pages. Until 2026-12-27 these followed PAXG, a gold-backed crypto token, on
 * three exchanges. It trades when the gold market is closed, so on a Sunday
 * they showed $3,613 while every other page showed Friday's $3,636. All pages
 * now read the one Swissquote quote.
 */
export function useLivePrice(): LivePrice {
  const snap = useLiveSnapshot();
  const q = snap?.quotes.XAU;
  if (!q) return NO_LIVE_PRICE;
  return {
    xau: q.price,
    bid: q.bid,
    ask: q.ask,
    high24: q.high,
    low24: q.low,
    change24: q.ch,
    changePct24: q.chp,
    isLive: !snap.closed,
  };
}

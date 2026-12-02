"use client";

import { createContext, useContext } from "react";

import { signed, trendClass } from "@/lib/dashboard";
import { useNewerQuote } from "@/lib/live-quote";

/** The gold quote a block was rendered with (USD per ounce, and its time). */
const Base = createContext<{ price: number; ts: number } | null>(null);

/** Wrap server-rendered prices so the `LiveNum`s inside know what they were computed from. */
export function LiveScope({ price, ts, children }: { price: number; ts: number; children: React.ReactNode }) {
  return <Base.Provider value={{ price, ts }}>{children}</Base.Provider>;
}

const fmt = (n: number, d: number) =>
  Number.isFinite(n) && n > 0 ? n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";

/**
 * A price computed from the gold quote (`v`, as rendered by the server). When a
 * newer quote arrives it moves by the same ratio, so every cell of a table
 * follows the price box. `f` picks the day's low or high instead.
 */
export function LiveNum({ v, d = 2, f }: { v: number; d?: number; f?: "low" | "high" }) {
  const base = useContext(Base);
  const q = useNewerQuote("XAU", base?.ts);
  if (f) return <>{fmt(q ? q[f] : v, d)}</>;
  return <>{fmt(q && base && base.price > 0 ? (v * q.price) / base.price : v, d)}</>;
}

/** Change of the gold price against an older close (`from`), or today's change when `from` is absent. */
export function LiveChange({
  from,
  amount,
  pct,
  show,
}: {
  from?: number;
  amount: number;
  pct: number;
  show: "amount" | "pct";
}) {
  const base = useContext(Base);
  const q = useNewerQuote("XAU", base?.ts);
  const a = q ? (from ? q.price - from : q.ch) : amount;
  const p = q ? (from ? ((q.price - from) / from) * 100 : q.chp) : pct;
  return <span className={trendClass(a)}>{show === "pct" ? `${signed(p)}%` : signed(a)}</span>;
}

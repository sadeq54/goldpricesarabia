"use client";

import { useLivePrice } from "@/components/LivePriceProvider";

/**
 * Glanceable live XAU/USD chip for the site header.
 * Renders a shimmer placeholder until the first WebSocket tick lands,
 * so there is no hydration flash and no layout shift.
 */
export function HeaderTicker() {
  const live = useLivePrice();
  const xau = live.xau;
  const chp = live.changePct24;

  if (xau === null) {
    return <span aria-hidden className="skeleton h-4 w-24 rounded" />;
  }

  const up = (chp ?? 0) >= 0;

  return (
    <span dir="ltr" className="num inline-flex items-baseline gap-2 text-[13px]" title="XAU/USD live">
      <span className="hidden text-[var(--color-text-dim)] sm:inline">XAU</span>
      <span className="font-semibold text-[var(--color-text)]">
        {xau.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
      <span className={up ? "text-[var(--color-up)]" : "text-[var(--color-down)]"}>
        {up ? "+" : ""}
        {(chp ?? 0).toFixed(2)}%
      </span>
    </span>
  );
}

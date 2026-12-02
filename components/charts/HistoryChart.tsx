"use client";

import { useState } from "react";

import { ChartTouch, pointLabel, type ChartClock, type ChartStep } from "@/components/charts/ChartTouch";
import { chartScale } from "@/lib/chart-scale";
import { useNewerQuote } from "@/lib/live-quote";
import { track } from "@/lib/track";

/** The last point is always today's spot price (step "month": closes before it). */
export type ChartSeries = { t: number[]; v: number[]; step: ChartStep };
export type ChartRangeView = {
  id: string;
  label: string;
  /** Which series it is cut from, and from which point. */
  src: string;
  from: number;
  /** Dates under the chart and of its last point, printed by the server. */
  x: string[];
  lastLabel: string;
};

const fmt = (v: number, d: number) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/**
 * The price-history chart: one tap changes the period, and touching the line
 * shows that day's price and its change since the start of the period. It
 * replaced a static picture whose period links opened another picture in a new
 * tab; a third of all taps on the history page landed on that picture.
 */
export function HistoryChart({
  series,
  ranges,
  initial,
  unitText,
  sinceText,
  periodLabel,
  clock,
  rtl,
  decimals,
  label,
  quote,
}: {
  series: Record<string, ChartSeries>;
  ranges: ChartRangeView[];
  initial: string;
  /** "dollars per ounce", beside the price. */
  unitText: string;
  /** "since {date}" with the date left as "|". */
  sinceText: string;
  periodLabel: string;
  clock: ChartClock;
  rtl: boolean;
  decimals: number;
  label: string;
  /** The last point is spot (USD per ounce) times mul, quoted at ts; a newer quote moves it. */
  quote: { mul: number; ts: number };
}) {
  const [id, setId] = useState(initial);
  const [at, setAt] = useState<number | null>(null);
  const r = ranges.find((x) => x.id === id) ?? ranges[0];
  const s = series[r.src];
  const live = useNewerQuote("XAU", quote.ts);
  const values = s.v.slice(r.from);
  if (live) values[values.length - 1] = +(live.price * quote.mul).toFixed(decimals);
  const times = s.t.slice(r.from);
  const { lo, hi, ticks, line, area, y } = chartScale(values, 5);
  const n = values.length;
  const i = at === null ? n - 1 : Math.min(at, n - 1);
  const change = values[i] - values[0];
  const pctChange = (change / values[0]) * 100;
  const pct = (v: number) => `${((y(v) / 300) * 100).toFixed(2)}%`;
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";

  return (
    <div className="px-3 pb-3 pt-3 sm:px-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <p className="text-[13px] text-[var(--color-text-dim)]">
            <bdi>{i === n - 1 ? r.lastLabel : pointLabel(times[i], s.step, clock)}</bdi>
          </p>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <bdi dir="ltr" className="num text-[26px] font-semibold leading-tight text-[var(--color-text)]">
              {fmt(values[i], decimals)}
            </bdi>
            <span className="text-[13px] text-[var(--color-text-dim)]">{unitText}</span>
          </p>
          <p className="text-[13px] text-[var(--color-text-dim)]">
            <bdi
              dir="ltr"
              className={`num font-medium ${change >= 0 ? "text-[var(--color-up)]" : "text-[var(--color-down)]"}`}
            >
              {sign}
              {fmt(Math.abs(change), decimals)} ({sign}
              {fmt(Math.abs(pctChange), 1)}%)
            </bdi>{" "}
            {sinceText.split("|")[0]}
            <bdi>{r.x[0]}</bdi>
            {sinceText.split("|")[1]}
          </p>
        </div>
        <div role="radiogroup" aria-label={periodLabel} className="flex flex-wrap gap-x-4">
          {ranges.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={x.id === r.id}
              onClick={() => {
                setId(x.id);
                setAt(null);
                track("chart_range", x.id);
              }}
              className={`min-h-10 min-w-10 border-b-2 text-[14px] transition-colors ${
                x.id === r.id
                  ? "border-[var(--color-gold)] font-semibold text-[var(--color-text)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-3 h-[240px] sm:h-[320px]" dir="ltr">
        <div className="absolute inset-y-0 bottom-6 left-0 right-14">
          {ticks.map((t) => (
            <div key={t} aria-hidden>
              <div className="absolute inset-x-0 border-t border-dashed border-[var(--color-border)]" style={{ top: pct(t) }} />
              <span
                className="num absolute -right-14 w-[52px] -translate-y-1/2 text-right text-[11px] text-[var(--color-text-dim)]"
                style={{ top: pct(t) }}
              >
                {t >= 1e6 ? `${+(t / 1e6).toFixed(2)}M` : fmt(t, hi - lo < 4 ? 2 : hi - lo < 20 ? 1 : 0)}
              </span>
            </div>
          ))}
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path d={area} fill="var(--color-gold)" fillOpacity="0.08" />
            <path d={line} fill="none" stroke="var(--color-gold)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          <ChartTouch
            key={r.id}
            values={values}
            times={times}
            step={s.step}
            clock={clock}
            rtl={rtl}
            lo={lo}
            hi={hi}
            decimals={decimals}
            label={label}
            onPick={setAt}
            tip={false}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 right-14 flex justify-between text-[11px] text-[var(--color-text-dim)]">
          {r.x.map((l, k) => (
            <span key={k} dir="auto">
              {l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

import type React from "react";
import { ChartTouch, type ChartClock, type ChartStep } from "@/components/charts/ChartTouch";
import { chartScale } from "@/lib/chart-scale";
import { fmtNum } from "@/lib/dashboard";

/**
 * Small server-drawn line chart for the dashboard. Time runs left to right in
 * every locale, price axis on the right, like goldprice.org. `ChartTouch` on
 * top shows the price and time of the point under the finger or mouse.
 */
export function Sparkline({
  values,
  times,
  step,
  clock,
  rtl,
  xLabels,
  height = 150,
  lgHeight,
  label,
}: {
  values: number[];
  /** One per value: minutes or days since 1970 (see `step`). */
  times: number[];
  step: ChartStep;
  clock: ChartClock;
  rtl: boolean;
  xLabels: string[];
  height?: number;
  /** Height from the lg breakpoint up (defaults to `height`). */
  lgHeight?: number;
  label: string;
}) {
  if (values.length < 2) return null;
  const { lo, hi, ticks, decimals, line, area, y } = chartScale(values);
  const last = values[values.length - 1];
  const pct = (v: number) => `${((y(v) / 300) * 100).toFixed(2)}%`;

  return (
    <div
      className="spark-h relative"
      style={{ "--spark-h": `${height}px`, "--spark-h-lg": `${lgHeight ?? height}px` } as React.CSSProperties}
      dir="ltr"
    >
      <div className="absolute inset-y-0 left-0 right-12 bottom-5">
        {ticks.map((t) => (
          <div key={t} aria-hidden>
            <div className="absolute inset-x-0 border-t border-dashed border-[var(--color-border)]" style={{ top: pct(t) }} />
            <span
              className="num absolute -right-12 w-11 -translate-y-1/2 text-right text-[11px] text-[var(--color-text-dim)]"
              style={{ top: pct(t) }}
            >
              {fmtNum(t, decimals)}
            </span>
          </div>
        ))}
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <path d={area} fill="var(--color-gold)" fillOpacity="0.06" />
          <path d={line} fill="none" stroke="var(--color-gold)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span
          className="absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-gold)]"
          style={{ left: "100%", top: pct(last) }}
        />
        <ChartTouch
          values={values.map((v) => Math.round(v * 100) / 100)}
          times={times}
          step={step}
          clock={clock}
          rtl={rtl}
          lo={lo}
          hi={hi}
          decimals={2}
          label={label}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 right-12 flex justify-between text-[11px] text-[var(--color-text-dim)]">
        {xLabels.map((l, i) => (
          <span key={i} dir="auto">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

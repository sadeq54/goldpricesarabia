"use client";

import { useRef, useState } from "react";

import { track } from "@/lib/track";

/** What one point stands for: a moment, a day's close or a month's close. */
export type ChartStep = "min" | "day" | "month";
export type ChartClock = { intl: string; tz: string };

/** A point's time as the reader sees it. `t` counts minutes (step "min") or days since 1970. */
export function pointLabel(t: number, step: ChartStep, clock: ChartClock): string {
  return step === "min"
    ? new Intl.DateTimeFormat(clock.intl, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: clock.tz }).format(new Date(t * 60_000))
    : new Intl.DateTimeFormat(clock.intl, { ...(step === "day" ? { day: "numeric" as const } : {}), month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(t * 86_400_000));
}

const fmt = (v: number, d: number) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

let counted = false;

/**
 * Makes a drawn line chart answer to touch, mouse and arrow keys: a guide line,
 * a dot on the line, and a small label with that point's price and time.
 * Fills its (relative, left-to-right) plot box. Sideways drags read the chart;
 * up and down still scrolls the page. Text is only formatted after the reader
 * touches it, so server and browser always render the same thing first.
 */
export function ChartTouch({
  values,
  times,
  step,
  clock,
  rtl,
  lo,
  hi,
  decimals,
  label,
  onPick,
  tip = true,
}: {
  values: number[];
  times: number[];
  step: ChartStep;
  clock: ChartClock;
  rtl: boolean;
  /** Price at the bottom and top edge of the plot. */
  lo: number;
  hi: number;
  decimals: number;
  label: string;
  /** Tells the parent which point is shown (null: none). */
  onPick?: (i: number | null) => void;
  /** Show the floating label (off when the parent prints the point itself). */
  tip?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const n = values.length;
  const i = at === null ? null : Math.min(at, n - 1);

  const set = (v: number | null) => {
    setAt(v);
    onPick?.(v);
    if (v !== null && !counted) {
      counted = true;
      track("chart_touch", label);
    }
  };
  const fromX = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    const f = (clientX - r.left) / r.width;
    set(Math.max(0, Math.min(n - 1, Math.round(f * (n - 1)))));
  };

  const left = i === null ? 0 : (i / (n - 1)) * 100;
  const top = i === null ? 0 : (1 - (values[i] - lo) / (hi - lo)) * 100;

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={n - 1}
      aria-valuenow={i ?? n - 1}
      aria-valuetext={i === null ? undefined : `${fmt(values[i], decimals)}, ${pointLabel(times[i], step, clock)}`}
      className="absolute inset-0 z-10 cursor-crosshair select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--color-gold)]"
      style={{ touchAction: "pan-y" }}
      onPointerDown={(e) => fromX(e.clientX)}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.buttons > 0) fromX(e.clientX);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") set(null);
      }}
      onBlur={() => set(null)}
      onKeyDown={(e) => {
        const cur = i ?? n - 1;
        const to = e.key === "ArrowLeft" ? cur - 1 : e.key === "ArrowRight" ? cur + 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
        if (to === null) return;
        e.preventDefault();
        set(Math.max(0, Math.min(n - 1, to)));
      }}
    >
      {i !== null ? (
        <>
          <span aria-hidden className="absolute inset-y-0 w-px bg-[var(--color-text-muted)]" style={{ left: `${left}%` }} />
          <span
            aria-hidden
            className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--color-bg-card)] bg-[var(--color-text)]"
            style={{ left: `${left}%`, top: `${top}%` }}
          />
          {tip ? (
            <span
              aria-hidden
              dir={rtl ? "rtl" : "ltr"}
              className="pointer-events-none absolute -top-1 flex -translate-x-1/2 -translate-y-full gap-x-2 whitespace-nowrap bg-[var(--color-text)] px-2 py-1 text-[12px] leading-none text-[var(--color-bg)]"
              style={{ left: `clamp(64px, ${left}%, calc(100% - 64px))` }}
            >
              <bdi dir="ltr" className="num font-semibold">
                {fmt(values[i], decimals)}
              </bdi>
              <bdi>{pointLabel(times[i], step, clock)}</bdi>
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

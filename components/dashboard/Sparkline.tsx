import { fmtNum } from "@/lib/dashboard";

/**
 * Small server-rendered line chart for the dashboard (no client JS). Time runs
 * left to right in every locale, price axis on the right, like goldprice.org.
 */
export function Sparkline({
  values,
  xLabels,
  height = 150,
  label,
}: {
  values: number[];
  xLabels: string[];
  height?: number;
  label: string;
}) {
  if (values.length < 2) return null;
  const W = 1000;
  const H = 300;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.12 || max * 0.002 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const X = (i: number) => (i / (values.length - 1)) * W;
  const Y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const d = "M" + values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("L");
  const ticks = niceTicks(lo, hi);
  const last = values[values.length - 1];
  const decimals = hi - lo < 20 ? 1 : 0;

  return (
    <div className="relative" style={{ height }} dir="ltr" role="img" aria-label={label}>
      <div className="absolute inset-y-0 left-0 right-12 bottom-5">
        {ticks.map((t) => {
          const top = `${((Y(t) / H) * 100).toFixed(2)}%`;
          return (
            <div key={t}>
              <div className="absolute inset-x-0 border-t border-dashed border-[var(--color-border)]" style={{ top }} />
              <span
                className="num absolute -right-12 w-11 -translate-y-1/2 text-right text-[11px] text-[var(--color-text-dim)]"
                style={{ top }}
              >
                {fmtNum(t, decimals)}
              </span>
            </div>
          );
        })}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <path d={`${d}L${W},${H}L0,${H}Z`} fill="var(--color-gold)" fillOpacity="0.06" />
          <path d={d} fill="none" stroke="var(--color-gold)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span
          className="absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-gold)]"
          style={{ left: "100%", top: `${((Y(last) / H) * 100).toFixed(2)}%` }}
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

function niceTicks(lo: number, hi: number): number[] {
  const steps = [0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const step = steps.find((s) => (hi - lo) / s <= 4) ?? 5000;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(+v.toFixed(2));
  return out;
}

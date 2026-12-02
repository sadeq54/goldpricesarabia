/** Geometry of a line chart drawn in a 1000 × 300 box (server and browser alike). */
export function chartScale(values: number[], maxTicks = 4) {
  const W = 1000;
  const H = 300;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.12 || max * 0.002 || 1;
  // Prices never go below zero, so neither does the axis.
  const lo = Math.max(0, min - pad);
  const hi = max + pad;
  const x = (i: number) => (i / (values.length - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const line = "M" + values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("L");
  return {
    lo,
    hi,
    y,
    line,
    area: `${line}L${W},${H}L0,${H}Z`,
    ticks: niceTicks(lo, hi, maxTicks),
    decimals: hi - lo < 20 ? 1 : 0,
  };
}

function niceTicks(lo: number, hi: number, max: number): number[] {
  let step = 0.5;
  // 1-2-5 steps up to any size (a kilo of gold in Lebanese pounds is billions).
  for (let m = 0.1; ; m *= 10) {
    const s = [1, 2, 5].map((k) => k * m).find((k) => (hi - lo) / k <= max);
    if (s) {
      step = s;
      break;
    }
  }
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(+v.toFixed(2));
  return out;
}

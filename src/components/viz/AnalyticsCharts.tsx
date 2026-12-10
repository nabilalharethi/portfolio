import { niceTicks } from "@/lib/roi/model";

/* Generic SVG charts used by the review, readiness and governance demos. */

const W = 720;
const M = { l: 56, r: 14, t: 16, b: 32 };

export type LineSeries = { label: string; ys: number[]; className: string; dashed?: boolean };

export function LineChart({
  xs,
  series,
  xFmt = (n) => String(n),
  yFmt,
  xTicks,
  markers = [],
  hlines = [],
  band,
  yLo,
  yHi,
  height = 280,
  xLabel,
  label,
}: {
  xs: number[];
  series: LineSeries[];
  xFmt?: (n: number) => string;
  yFmt: (n: number) => string;
  xTicks?: number[];
  markers?: { x: number; label: string; className?: string }[];
  hlines?: { y: number; label: string }[];
  band?: { lo: number[]; hi: number[] };
  yLo?: number;
  yHi?: number;
  height?: number;
  xLabel?: string;
  label: string;
}) {
  const all = series.flatMap((s) => s.ys).concat(band ? [...band.lo, ...band.hi] : []);
  const lo = yLo ?? Math.min(...all);
  const hi = yHi ?? Math.max(...all);
  const pad = (hi - lo) * 0.06 || 1;
  const y0 = yLo ?? lo - pad;
  const y1 = yHi ?? hi + pad;
  const xMin = xs[0]!;
  const xMax = xs[xs.length - 1]!;
  const iw = W - M.l - M.r;
  const ih = height - M.t - M.b;
  const x = (v: number) => M.l + ((v - xMin) / (xMax - xMin || 1)) * iw;
  const y = (v: number) => M.t + (1 - (v - y0) / (y1 - y0 || 1)) * ih;
  const path = (ys: number[]) => ys.map((v, i) => `${i === 0 ? "M" : "L"}${x(xs[i]!).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ticks = xTicks ?? xs.filter((_, i) => i % Math.ceil(xs.length / 8) === 0);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label={label}>
        {niceTicks(y0, y1).map((v) => (
          <g key={v}>
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} className="stroke-border" />
            <text x={M.l - 8} y={y(v) + 3.5} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={10}>
              {yFmt(v)}
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <text key={t} x={x(t)} y={height - 12} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
            {xFmt(t)}
          </text>
        ))}
        {xLabel ? (
          <text x={W - M.r} y={height - 1} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={9}>
            {xLabel}
          </text>
        ) : null}
        {band ? (
          <path
            d={`${path(band.hi)} L${[...band.lo].reverse().map((v, k) => `${x(xs[xs.length - 1 - k]!).toFixed(1)},${y(v).toFixed(1)}`).join(" L")} Z`}
            className="fill-primary/15"
          />
        ) : null}
        {hlines.map((h) => (
          <g key={h.label}>
            <line x1={M.l} x2={W - M.r} y1={y(h.y)} y2={y(h.y)} className="stroke-muted-foreground" strokeDasharray="4 4" />
            <text x={W - M.r - 4} y={y(h.y) - 5} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={9}>
              {h.label}
            </text>
          </g>
        ))}
        {markers.map((m, mi) => (
          <g key={m.label}>
            <line x1={x(m.x)} x2={x(m.x)} y1={M.t} y2={M.t + ih} className={m.className ?? "stroke-foreground"} strokeDasharray="4 3" />
            <text x={x(m.x)} y={M.t + 9 + mi * 11} textAnchor="middle" className="fill-foreground font-mono" fontSize={9}>
              {m.label}
            </text>
          </g>
        ))}
        {series.map((s) => (
          <path key={s.label} d={path(s.ys)} fill="none" className={s.className} strokeWidth={2.2} strokeDasharray={s.dashed ? "5 4" : undefined} strokeLinejoin="round" />
        ))}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <svg width="18" height="6" aria-hidden="true">
              <line x1="0" x2="18" y1="3" y2="3" className={s.className} strokeWidth={2.2} strokeDasharray={s.dashed ? "4 3" : undefined} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export type RadarSeries = { label: string; values: number[]; stroke: string; fill: string; dashed?: boolean };

/** Radar chart; values are 0..1. */
export function Radar({ axes, series, levels = 5 }: { axes: string[]; series: RadarSeries[]; levels?: number }) {
  const size = 360;
  const c = size / 2;
  const R = 118;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v] as const;
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((q) => q.toFixed(1)).join(",")).join(" ");
  return (
    <div>
      <svg viewBox={`-50 0 ${size + 100} ${size}`} className="mx-auto w-full max-w-lg" role="img" aria-label="Radar chart of the five readiness dimensions">
        {Array.from({ length: levels }, (_, k) => (k + 1) / levels).map((l) => (
          <polygon key={l} points={poly(axes.map(() => l))} className="fill-none stroke-border" />
        ))}
        {axes.map((a, i) => {
          const [x, y] = pt(i, 1);
          const [lx, ly] = pt(i, 1.17);
          return (
            <g key={a}>
              <line x1={c} y1={c} x2={x} y2={y} className="stroke-border" />
              <text x={lx} y={ly} textAnchor={lx < c - 4 ? "end" : lx > c + 4 ? "start" : "middle"} dominantBaseline="middle" className="fill-muted-foreground" fontSize={10}>
                {a}
              </text>
            </g>
          );
        })}
        {series.map((s) => (
          <polygon key={s.label} points={poly(s.values)} className={`${s.fill} ${s.stroke}`} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined} strokeLinejoin="round" />
        ))}
      </svg>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <svg width="16" height="10" aria-hidden="true">
              <rect x="1" y="1" width="14" height="8" rx="1.5" className={`${s.fill} ${s.stroke}`} strokeWidth={1.5} strokeDasharray={s.dashed ? "3 2" : undefined} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Colour scale from red (0) to green (1), theme aware. */
export const heat = (v: number) =>
  `color-mix(in oklab, var(--success) ${Math.round(v * 100)}%, var(--risk))`;

export function Heatmap({
  rows,
  cols,
  cells,
  caption,
}: {
  rows: string[];
  cols: string[];
  cells: (number | null)[][];
  caption: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-separate border-spacing-1 text-xs" aria-label={caption}>
        <thead>
          <tr>
            <th />
            {cols.map((c) => (
              <th key={c} className="px-1 pb-1 text-center font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r}>
              <th className="max-w-[11rem] truncate pr-3 text-left text-xs font-medium">{r}</th>
              {cols.map((c, j) => {
                const v = cells[i]![j] ?? null;
                return (
                  <td
                    key={c}
                    className="h-9 rounded-md text-center font-mono text-[11px] font-semibold text-background"
                    style={v === null ? { background: "var(--muted)", color: "var(--muted-foreground)" } : { background: heat(v) }}
                    title={v === null ? "Not applicable" : `${Math.round(v * 100)}% of controls in place`}
                  >
                    {v === null ? "–" : `${Math.round(v * 100)}%`}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type Bubble = { id: string; label: string; x: number; y: number; r: number; className: string };

/** Risk matrix. x: control completion 0..100, y: inherent risk 0..100, r: drift. */
export function BubbleMatrix({
  points,
  selected,
  onSelect,
}: {
  points: Bubble[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const h = 340;
  const l = 62;
  const b = 38;
  const iw = W - l - 20;
  const ih = h - 18 - b;
  const px = (v: number) => l + (v / 100) * iw;
  const py = (v: number) => 18 + (1 - v / 100) * ih;
  // Spread models that share the same position so they stay readable.
  const groups: Record<string, string[]> = {};
  for (const p of points) (groups[`${p.x}|${p.y}`] ??= []).push(p.id);
  const place = (p: Bubble) => {
    const g = groups[`${p.x}|${p.y}`]!;
    const i = g.indexOf(p.id);
    const dx = (i - (g.length - 1) / 2) * 9;
    const x = Math.min(97, Math.max(3, p.x + dx));
    return { cx: px(x), cy: py(p.y), above: i % 2 === 0 };
  };
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="w-full" role="img" aria-label="Risk matrix of the model portfolio">
      <rect x={l} y={18} width={iw / 2} height={ih / 2} className="fill-risk/10" />
      <text x={l + 8} y={32} className="fill-risk font-mono" fontSize={10}>
        FIX NOW
      </text>
      <rect x={l} y={18} width={iw} height={ih} className="fill-none stroke-border" />
      <line x1={px(50)} x2={px(50)} y1={18} y2={18 + ih} className="stroke-border" strokeDasharray="4 4" />
      <line x1={l} x2={l + iw} y1={py(50)} y2={py(50)} className="stroke-border" strokeDasharray="4 4" />
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <text x={px(v)} y={h - b + 16} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
            {v}%
          </text>
          <text x={l - 8} y={py(v) + 3.5} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={10}>
            {v}
          </text>
        </g>
      ))}
      <text x={l + iw / 2} y={h - 4} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
        CONTROL COMPLETION →
      </text>
      <text transform={`translate(14 ${18 + ih / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
        INHERENT RISK →
      </text>
      {points.map((p) => {
        const { cx, cy, above } = place(p);
        return (
        <g key={p.id} className={onSelect ? "cursor-pointer" : undefined} onClick={() => onSelect?.(p.id)}>
          <circle cx={cx} cy={cy} r={p.r} className={`${p.className} ${selected === p.id ? "stroke-foreground" : "stroke-background"}`} strokeWidth={selected === p.id ? 2.5 : 1.5} fillOpacity={0.85} />
          <text x={cx} y={above ? cy - p.r - 5 : cy + p.r + 13} textAnchor={cx > W - 90 ? "end" : "middle"} className="fill-foreground" fontSize={10}>
            {p.label}
          </text>
        </g>
        );
      })}
    </svg>
  );
}

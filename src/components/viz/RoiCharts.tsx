import { HORIZON, fmtShort, niceTicks, type McResult, type TornadoRow } from "@/lib/roi/model";

/* Small hand-written SVG charts. Colours come from the theme tokens. */

const W = 720;
const M = { l: 58, r: 14, t: 14, b: 30 };

export type Series = { label: string; values: number[]; className: string; dashed?: boolean };

export function CashFlowChart({
  series,
  band,
  height = 300,
}: {
  series: Series[];
  band?: McResult["band"];
  height?: number;
}) {
  const all = series.flatMap((s) => s.values).concat(band ? [...band.p10, ...band.p90] : []);
  const lo = Math.min(0, ...all);
  const hi = Math.max(0, ...all);
  const pad = (hi - lo) * 0.06 || 1;
  const y0 = lo - pad;
  const y1 = hi + pad;
  const iw = W - M.l - M.r;
  const ih = height - M.t - M.b;
  const x = (t: number) => M.l + (t / HORIZON) * iw;
  const y = (v: number) => M.t + (1 - (v - y0) / (y1 - y0)) * ih;
  const path = (vals: number[]) =>
    vals.map((v, t) => `${t === 0 ? "M" : "L"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label="Cumulative cash flow over 36 months">
        {niceTicks(y0, y1).map((v) => (
          <g key={v}>
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} className="stroke-border" strokeWidth={1} />
            <text x={M.l - 8} y={y(v) + 3.5} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={10}>
              {fmtShort(v)}
            </text>
          </g>
        ))}
        {[0, 6, 12, 18, 24, 30, 36].map((t) => (
          <text key={t} x={x(t)} y={height - 10} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
            {t}
          </text>
        ))}
        <text x={W - M.r} y={height - 0} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={9}>
          months
        </text>
        <line x1={M.l} x2={W - M.r} y1={y(0)} y2={y(0)} className="stroke-foreground/60" strokeWidth={1.2} />
        {band ? (
          <path
            d={`${path(band.p90)} L${[...band.p10].reverse().map((v, k) => `${x(HORIZON - k).toFixed(1)},${y(v).toFixed(1)}`).join(" L")} Z`}
            className="fill-primary/15"
          />
        ) : null}
        {series.map((s) => (
          <path
            key={s.label}
            d={path(s.values)}
            fill="none"
            className={s.className}
            strokeWidth={2.2}
            strokeDasharray={s.dashed ? "5 4" : undefined}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
        {band ? (
          <li className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-4 rounded-sm bg-primary/25" />
            P10 to P90 range
          </li>
        ) : null}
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

export function Histogram({ mc }: { mc: McResult }) {
  const { edges, counts } = mc.hist;
  const height = 260;
  const maxC = Math.max(...counts, 1);
  const x0 = edges[0]!;
  const x1 = edges[edges.length - 1]!;
  const iw = W - M.l - M.r;
  const ih = height - M.t - M.b;
  const x = (v: number) => M.l + ((v - x0) / (x1 - x0)) * iw;
  const bw = iw / counts.length;
  const mark = (v: number, label: string, cls: string) =>
    v >= x0 && v <= x1 ? (
      <g key={label}>
        <line x1={x(v)} x2={x(v)} y1={M.t} y2={M.t + ih} className={cls} strokeWidth={1.4} strokeDasharray="4 3" />
        <text x={x(v)} y={M.t + 9} textAnchor="middle" className="fill-foreground font-mono" fontSize={9}>
          {label}
        </text>
      </g>
    ) : null;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label="Distribution of net present value across simulations">
      {counts.map((c, b) => {
        const mid = (edges[b]! + edges[b + 1]!) / 2;
        const h = (c / maxC) * (ih - 14);
        return (
          <rect
            key={b}
            x={M.l + b * bw + 0.5}
            y={M.t + ih - h}
            width={Math.max(0, bw - 1)}
            height={h}
            className={mid < 0 ? "fill-risk/80" : "fill-primary/90"}
          />
        );
      })}
      <line x1={M.l} x2={W - M.r} y1={M.t + ih} y2={M.t + ih} className="stroke-border" />
      {niceTicks(x0, x1, 6).map((v) => (
        <text key={v} x={x(v)} y={height - 10} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
          {fmtShort(v)}
        </text>
      ))}
      <line x1={x(0)} x2={x(0)} y1={M.t} y2={M.t + ih} className="stroke-foreground" strokeWidth={1.6} style={{ display: 0 >= x0 && 0 <= x1 ? undefined : "none" }} />
      {mark(mc.p10, "P10", "stroke-muted-foreground")}
      {mark(mc.p50, "P50", "stroke-foreground")}
      {mark(mc.p90, "P90", "stroke-muted-foreground")}
      <text x={W - M.r} y={height - 0} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={9}>
        NPV, SEK
      </text>
    </svg>
  );
}

export function Tornado({ base, rows }: { base: number; rows: TornadoRow[] }) {
  const L = 150;
  const rowH = 30;
  const height = rows.length * rowH + 34;
  const vals = rows.flatMap((r) => [r.lowNpv, r.highNpv]).concat(base);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1;
  const x0 = lo - pad;
  const x1 = hi + pad;
  const iw = W - L - 14;
  const x = (v: number) => L + ((v - x0) / (x1 - x0)) * iw;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label="Sensitivity of net present value to each input">
        {rows.map((r, k) => {
          const yy = 8 + k * rowH;
          const bar = (v: number, cls: string) => (
            <rect
              x={Math.min(x(base), x(v))}
              y={yy}
              width={Math.abs(x(v) - x(base))}
              height={rowH - 10}
              className={cls}
            />
          );
          return (
            <g key={r.key}>
              <text x={L - 10} y={yy + 13} textAnchor="end" className="fill-foreground" fontSize={12}>
                {r.label}
              </text>
              {bar(r.lowNpv, "fill-muted-foreground/60")}
              {bar(r.highNpv, "fill-primary")}
            </g>
          );
        })}
        <line x1={x(base)} x2={x(base)} y1={2} y2={height - 26} className="stroke-foreground" strokeWidth={1.4} />
        {niceTicks(x0, x1, 6).map((v) => (
          <text key={v} x={x(v)} y={height - 8} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={10}>
            {fmtShort(v)}
          </text>
        ))}
      </svg>
      <ul className="mt-1 flex gap-5 font-mono text-[11px] text-muted-foreground">
        <li className="flex items-center gap-2"><span className="inline-block h-2.5 w-4 rounded-sm bg-muted-foreground/60" />Input 20% lower</li>
        <li className="flex items-center gap-2"><span className="inline-block h-2.5 w-4 rounded-sm bg-primary" />Input 20% higher</li>
      </ul>
    </div>
  );
}

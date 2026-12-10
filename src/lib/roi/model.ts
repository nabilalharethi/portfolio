// Business-case model for the AI ROI demo. Pure functions, no React.
// Everything runs in the browser: cash flow, NPV/IRR, scenarios, sensitivity and Monte Carlo.

export type Inputs = {
  volume: number; // items per month today
  minutes: number; // manual minutes per item
  cost: number; // fully loaded SEK per hour
  automation: number; // % handled without a human at full ramp
  review: number; // minutes of review per automated item
  build: number; // one-off SEK
  run: number; // SEK per month
  ramp: number; // months to reach the full automation rate
  growth: number; // % yearly volume growth
  discount: number; // % yearly discount rate
};

export type Key = keyof Inputs;

export const HORIZON = 36;

export const baseline: Inputs = {
  volume: 4000,
  minutes: 9,
  cost: 480,
  automation: 65,
  review: 2,
  build: 750000,
  run: 25000,
  ramp: 3,
  growth: 0,
  discount: 8,
};

export const labels: Record<Key, string> = {
  volume: "Volume",
  minutes: "Manual time per item",
  cost: "Hourly cost",
  automation: "Automation rate",
  review: "Review time",
  build: "Build cost",
  run: "Running cost",
  ramp: "Ramp-up time",
  growth: "Volume growth",
  discount: "Discount rate",
};

export function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 0.001; v += step) out.push(v);
  return out;
}

/** Swedish-style number formatting that is also safe for PDF fonts. */
export function fmt(n: number, digits = 0): string {
  if (!Number.isFinite(n)) return "n/a";
  return new Intl.NumberFormat("sv-SE", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })
    .format(n)
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/\u2212/g, "-");
}

export function fmtShort(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e3) return `${sign}${Math.round(a / 1e3)}k`;
  return `${sign}${Math.round(a)}`;
}

const clampAuto = (i: Inputs) => Math.min(1, Math.max(0, i.automation / 100));

/** Net monthly saving in month t (1-based). */
export function monthlyNet(i: Inputs, t: number): number {
  const f = i.ramp <= 0 ? 1 : Math.min(1, t / i.ramp);
  const vol = i.volume * Math.pow(1 + i.growth / 100, t / 12);
  const auto = vol * clampAuto(i) * f;
  const manual = ((vol * i.minutes) / 60) * i.cost;
  const after = (((vol - auto) * i.minutes + auto * i.review) / 60) * i.cost + i.run;
  return manual - after;
}

type Core = { cum: number[]; net: number[]; npv: number; payback: number };

/** Lean evaluation used inside the Monte Carlo loop. */
function core(i: Inputs): Core {
  const rm = Math.pow(1 + i.discount / 100, 1 / 12) - 1;
  const cum = [-i.build];
  const net: number[] = [0];
  let npv = -i.build;
  let payback = Infinity;
  for (let t = 1; t <= HORIZON; t++) {
    const n = monthlyNet(i, t);
    net.push(n);
    const prev = cum[t - 1]!;
    const next = prev + n;
    cum.push(next);
    npv += n / Math.pow(1 + rm, t);
    if (payback === Infinity && next >= 0 && prev < 0) {
      payback = t - 1 + -prev / (next - prev);
    }
  }
  if (i.build <= 0) payback = 0;
  return { cum, net, npv, payback };
}

function irrAnnual(i: Inputs, net: number[]): number | null {
  const f = (r: number) => {
    let s = -i.build;
    for (let t = 1; t <= HORIZON; t++) s += net[t]! / Math.pow(1 + r, t);
    return s;
  };
  if (f(0) <= 0 || f(10) > 0) return null;
  let lo = 0;
  let hi = 10;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.pow(1 + (lo + hi) / 2, 12) - 1;
}

export type Result = Core & {
  threeYear: number;
  annualRunRate: number;
  hours: number;
  breakEvenVolume: number;
  irr: number | null;
};

export function evaluate(i: Inputs): Result {
  const c = core(i);
  const m12 = monthlyNet(i, 12);
  const vol12 = i.volume * Math.pow(1 + i.growth / 100, 1);
  const f12 = i.ramp <= 0 ? 1 : Math.min(1, 12 / i.ramp);
  const hours = ((vol12 * clampAuto(i) * f12 * (i.minutes - i.review)) / 60) * 12;
  const perItem = ((clampAuto(i) * (i.minutes - i.review)) / 60) * i.cost;
  const breakEvenVolume =
    perItem > 0 ? Math.max(0, (i.run * 12 + i.build / 3) / perItem / 12) : Infinity;
  return {
    ...c,
    threeYear: c.cum[HORIZON]!,
    annualRunRate: m12 * 12,
    hours,
    breakEvenVolume,
    irr: irrAnnual(i, c.net),
  };
}

/* ---------- Scenarios ---------- */

export type ScenarioName = "Pessimistic" | "Base" | "Optimistic";

export function scenario(i: Inputs, name: ScenarioName): Inputs {
  if (name === "Base") return i;
  const p = name === "Pessimistic";
  return {
    ...i,
    volume: i.volume * (p ? 0.85 : 1.15),
    minutes: i.minutes * (p ? 0.9 : 1.1),
    automation: Math.min(100, i.automation * (p ? 0.7 : 1.15)),
    review: i.review * (p ? 1.5 : 0.8),
    build: i.build * (p ? 1.4 : 0.9),
    run: i.run * (p ? 1.3 : 0.9),
    ramp: i.ramp * (p ? 2 : 0.67),
  };
}

/* ---------- Sensitivity (tornado) ---------- */

export type TornadoRow = {
  key: Key;
  label: string;
  lowNpv: number;
  highNpv: number;
  swing: number;
};

const tornadoKeys: Key[] = [
  "volume",
  "minutes",
  "cost",
  "automation",
  "review",
  "build",
  "run",
  "ramp",
  "discount",
];

export function tornado(i: Inputs, pct = 0.2): { base: number; rows: TornadoRow[] } {
  const base = core(i).npv;
  const rows = tornadoKeys.map((key) => {
    const lo = { ...i, [key]: i[key] * (1 - pct) };
    const hi = { ...i, [key]: i[key] * (1 + pct) };
    if (key === "automation") hi.automation = Math.min(100, hi.automation);
    const lowNpv = core(lo).npv;
    const highNpv = core(hi).npv;
    return { key, label: labels[key], lowNpv, highNpv, swing: Math.abs(highNpv - lowNpv) };
  });
  rows.sort((a, b) => b.swing - a.swing);
  return { base, rows };
}

/* ---------- Monte Carlo ---------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function triangular(r: () => number, min: number, mode: number, max: number): number {
  if (max <= min) return mode;
  const u = r();
  const c = (mode - min) / (max - min);
  return u < c
    ? min + Math.sqrt(u * (max - min) * (mode - min))
    : max - Math.sqrt((1 - u) * (max - min) * (max - mode));
}

export type Range = { key: Key; label: string; min: number; mode: number; max: number };

/** Triangular ranges. Risks are skewed: costs overrun, adoption disappoints. */
export function ranges(i: Inputs, u: number): Range[] {
  const r = (key: Key, lo: number, hi: number): Range => ({
    key,
    label: labels[key],
    min: i[key] * (1 - lo * u),
    mode: i[key],
    max: key === "automation" ? Math.min(100, i[key] * (1 + hi * u)) : i[key] * (1 + hi * u),
  });
  return [
    r("volume", 1, 0.6),
    r("minutes", 0.5, 0.5),
    r("automation", 1.5, 0.4),
    r("review", 0.5, 1.5),
    r("build", 0.5, 2),
    r("run", 0.5, 1.5),
    r("ramp", 0.5, 4),
  ];
}

export type McOptions = { uncertainty: number; runs: number; seed: number };

export type McResult = {
  runs: number;
  mean: number;
  p10: number;
  p50: number;
  p90: number;
  min: number;
  max: number;
  probPositive: number;
  probPayback12: number;
  probPayback24: number;
  probPayback36: number;
  band: { p10: number[]; p50: number[]; p90: number[] };
  hist: { edges: number[]; counts: number[] };
};

function pct(sorted: Float64Array, p: number): number {
  const x = p * (sorted.length - 1);
  const lo = Math.floor(x);
  const hi = Math.ceil(x);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (x - lo);
}

export function monteCarlo(i: Inputs, { uncertainty, runs, seed }: McOptions): McResult {
  const rand = mulberry32(seed);
  const rg = ranges(i, uncertainty);
  const npvs = new Float64Array(runs);
  const paybacks = new Float64Array(runs);
  const cums = Array.from({ length: HORIZON + 1 }, () => new Float64Array(runs));

  for (let k = 0; k < runs; k++) {
    const s: Inputs = { ...i };
    for (const g of rg) s[g.key] = triangular(rand, g.min, g.mode, g.max);
    const c = core(s);
    npvs[k] = c.npv;
    paybacks[k] = c.payback;
    for (let t = 0; t <= HORIZON; t++) cums[t]![k] = c.cum[t]!;
  }

  let sum = 0;
  let pos = 0;
  let p12 = 0;
  let p24 = 0;
  let p36 = 0;
  for (let k = 0; k < runs; k++) {
    sum += npvs[k]!;
    if (npvs[k]! > 0) pos++;
    if (paybacks[k]! <= 12) p12++;
    if (paybacks[k]! <= 24) p24++;
    if (paybacks[k]! <= 36) p36++;
  }

  const sorted = Float64Array.from(npvs).sort();
  const band = { p10: [] as number[], p50: [] as number[], p90: [] as number[] };
  for (let t = 0; t <= HORIZON; t++) {
    const col = cums[t]!.sort();
    band.p10.push(pct(col, 0.1));
    band.p50.push(pct(col, 0.5));
    band.p90.push(pct(col, 0.9));
  }

  const lo = pct(sorted, 0.005);
  const hi = pct(sorted, 0.995);
  const bins = 40;
  const w = (hi - lo) / bins || 1;
  const counts = new Array<number>(bins).fill(0);
  for (let k = 0; k < runs; k++) {
    const b = Math.min(bins - 1, Math.max(0, Math.floor((npvs[k]! - lo) / w)));
    counts[b]!++;
  }
  const edges = Array.from({ length: bins + 1 }, (_, b) => lo + b * w);

  return {
    runs,
    mean: sum / runs,
    p10: pct(sorted, 0.1),
    p50: pct(sorted, 0.5),
    p90: pct(sorted, 0.9),
    min: sorted[0]!,
    max: sorted[runs - 1]!,
    probPositive: pos / runs,
    probPayback12: p12 / runs,
    probPayback24: p24 / runs,
    probPayback36: p36 / runs,
    band,
    hist: { edges, counts },
  };
}

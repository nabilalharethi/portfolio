import { mulberry32, normal } from "../rng";
import { type Model, models as baseModels } from "./data";

export type { Model };
export { baseModels };

export const categories = ["Transparency", "Fairness", "Oversight", "Data protection", "Monitoring", "Assurance"] as const;
export type Category = (typeof categories)[number];

/** Map a control to one of six governance themes. */
export function categorize(name: string): Category {
  const n = name.toLowerCase();
  if (n.includes("audit")) return "Assurance";
  if (n.includes("bias") || n.includes("fairness") || n.includes("proportionate")) return "Fairness";
  if (n.includes("personal data") || n.includes("dpia")) return "Data protection";
  if (n.includes("monitor")) return "Monitoring";
  if (n.includes("human") || n.includes("override") || n.includes("fallback") || n.includes("withdrawn")) return "Oversight";
  return "Transparency";
}

const remediation: Record<Category, string> = {
  Transparency: "Publish the entry or model card and document what users are told.",
  Fairness: "Re-run bias tests on live data and document the thresholds that were accepted.",
  Oversight: "Name the accountable person and write down when a human must step in.",
  "Data protection": "Complete or refresh the data protection impact assessment.",
  Monitoring: "Add production monitoring with an owner and an alert threshold.",
  Assurance: "Commission an independent review and publish the summary.",
};

export type Tier = Model["tier"];
export const inherent: Record<Tier, number> = { High: 85, Limited: 50, Minimal: 15 };
const slaDays: Record<Tier, number> = { High: 30, Limited: 60, Minimal: 90 };
export const severity: Record<Tier, string> = { High: "Critical", Limited: "Major", Minimal: "Minor" };

export const completion = (m: Model) => m.controls.filter((c) => c.done).length / m.controls.length;

/** Residual risk 0..100: inherent risk reduced by controls and increased by drift. */
export function residual(m: Model): number {
  return Math.min(100, inherent[m.tier] * (1 - 0.7 * completion(m)) * (1 + 0.8 * m.drift));
}

export const riskLabel = (r: number) => (r >= 40 ? "High" : r >= 20 ? "Medium" : "Low");

/** Apply what-if toggles: key is "modelId|control name" and the value is the new status. */
export function withOverrides(overrides: Record<string, boolean>): Model[] {
  return baseModels.map((m) => ({
    ...m,
    controls: m.controls.map((c) => ({ ...c, done: overrides[`${m.id}|${c.name}`] ?? c.done })),
  }));
}

/* ---------- Drift monitoring (illustrative series) ---------- */

export const DRIFT_MONTHS = 12;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Twelve monthly drift readings that end at the model's current drift. Illustrative, not measured. */
export function driftSeries(m: Model): number[] {
  const r = mulberry32(hash(m.id));
  return Array.from({ length: DRIFT_MONTHS }, (_, k) => {
    if (k === DRIFT_MONTHS - 1) return m.drift;
    const trend = 0.55 + 0.45 * (k / (DRIFT_MONTHS - 1));
    return Math.max(0, Math.min(1, m.drift * trend + normal(r) * 0.02));
  });
}

export function driftAlerts(series: number[], threshold: number) {
  const over = series.map((v) => v > threshold);
  return { months: over.filter(Boolean).length, first: over.indexOf(true), now: over[over.length - 1]! };
}

/* ---------- Gap report ---------- */

export type Gap = {
  model: Model;
  control: string;
  category: Category;
  severity: string;
  action: string;
  due: string;
  days: number;
};

export function gapReport(models: Model[], from = new Date()): Gap[] {
  const rank = { Critical: 0, Major: 1, Minor: 2 } as Record<string, number>;
  const out: Gap[] = [];
  for (const m of models) {
    for (const c of m.controls) {
      if (c.done) continue;
      const category = categorize(c.name);
      const d = new Date(from);
      d.setDate(d.getDate() + slaDays[m.tier]);
      out.push({
        model: m,
        control: c.name,
        category,
        severity: severity[m.tier],
        action: remediation[category],
        due: d.toISOString().slice(0, 10),
        days: slaDays[m.tier],
      });
    }
  }
  return out.sort((a, b) => rank[a.severity]! - rank[b.severity]! || residual(b.model) - residual(a.model));
}

/* ---------- Portfolio ---------- */

export function portfolio(models: Model[]) {
  const controls = models.flatMap((m) => m.controls);
  const done = controls.filter((c) => c.done).length;
  return {
    compliance: done / controls.length,
    openIncidents: models.reduce((n, m) => n + m.incidents.filter((i) => i.open).length, 0),
    highGaps: models.filter((m) => m.tier === "High" && m.controls.some((c) => !c.done)).length,
    avgResidual: models.reduce((s, m) => s + residual(m), 0) / models.length,
    ranking: [...models].sort((a, b) => residual(b) - residual(a)),
  };
}

/** Share of controls in place per model and theme, or null when the model has no control in that theme. */
export function heatmap(models: Model[]): (number | null)[][] {
  return models.map((m) =>
    categories.map((cat) => {
      const cs = m.controls.filter((c) => categorize(c.name) === cat);
      return cs.length === 0 ? null : cs.filter((c) => c.done).length / cs.length;
    }),
  );
}

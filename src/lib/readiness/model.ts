import { mulberry32 } from "../rng";

export type Dimension = {
  key: string;
  name: string;
  short: string;
  weight: number;
  monthsPerLevel: number; // typical effort to move up one maturity level
  question: string;
  levels: string[];
  actions: string[];
};

export const dimensions: Dimension[] = [
  {
    key: "strategy",
    name: "Strategy & value case",
    short: "Strategy",
    weight: 0.25,
    monthsPerLevel: 2,
    question: "How clearly are AI initiatives tied to measurable business outcomes?",
    levels: [
      "No stated ambition; ideas appear ad hoc",
      "Ambition exists but no prioritised use cases",
      "Prioritised backlog with rough value estimates",
      "Business cases owned and tracked by the business",
      "Portfolio managed against realised value",
    ],
    actions: [
      "Run a use-case discovery workshop and score 10-15 candidates on value and feasibility",
      "Write business cases for the top three with explicit assumptions",
    ],
  },
  {
    key: "data",
    name: "Data foundation",
    short: "Data",
    weight: 0.25,
    monthsPerLevel: 4,
    question: "How accessible, documented and trustworthy is the data these use cases need?",
    levels: [
      "Data trapped in systems, no ownership",
      "Extractable with manual effort, quality unknown",
      "Key sources documented with named owners",
      "Governed pipelines with quality monitoring",
      "Reusable, versioned data products",
    ],
    actions: [
      "Map the data required by the top use cases and name an owner per source",
      "Set up quality checks on the three most critical fields before modelling",
    ],
  },
  {
    key: "technology",
    name: "Technology & integration",
    short: "Technology",
    weight: 0.2,
    monthsPerLevel: 3,
    question: "Can you deploy, integrate and monitor a model in production today?",
    levels: [
      "No platform; experiments on laptops",
      "Cloud access, manual deployment",
      "Shared environment with basic CI/CD",
      "Standard deployment and monitoring pattern",
      "Self-service platform with guardrails",
    ],
    actions: [
      "Pick one reference architecture and deploy a thin end-to-end slice",
      "Add logging and monitoring before scaling the number of use cases",
    ],
  },
  {
    key: "people",
    name: "People & ways of working",
    short: "People",
    weight: 0.15,
    monthsPerLevel: 3,
    question: "Do teams have the skills, time and process to adopt AI in daily work?",
    levels: [
      "No dedicated skills or time",
      "Individual enthusiasts, no mandate",
      "Cross-functional team formed for pilots",
      "Product teams with clear ownership",
      "AI capability embedded across the business",
    ],
    actions: [
      "Form one cross-functional team with a business owner, an engineer and a domain expert",
      "Plan adoption and training as part of delivery, not after it",
    ],
  },
  {
    key: "governance",
    name: "Governance & risk",
    short: "Governance",
    weight: 0.15,
    monthsPerLevel: 2,
    question: "Are risk, compliance and human oversight defined before deployment?",
    levels: [
      "Nothing defined",
      "Ad hoc legal review per project",
      "Risk classification and review checklist in use",
      "Approval gates, oversight and audit trail in place",
      "Continuous monitoring against a governance framework",
    ],
    actions: [
      "Classify each use case by risk and define required human oversight",
      "Introduce a lightweight approval gate before any production release",
    ],
  },
];

export const bands = [
  { min: 0, label: "Exploring", note: "Focus on one narrow pilot with clear value before scaling." },
  { min: 40, label: "Building", note: "Foundations are forming — close the weakest dimension first." },
  { min: 60, label: "Scaling", note: "Standardise delivery so use cases stop being one-offs." },
  { min: 80, label: "Optimising", note: "Manage a portfolio and measure realised value." },
];

export const bandOf = (score: number) => [...bands].reverse().find((b) => score >= b.min)!;

export type Scores = Record<string, number>;
export type Weights = Record<string, number>;

export const defaultScores: Scores = { strategy: 3, data: 2, technology: 3, people: 2, governance: 1 };
export const defaultWeights: Weights = Object.fromEntries(dimensions.map((d) => [d.key, d.weight]));

/** Illustrative archetypes for comparison. They are not survey statistics. */
export const archetypes: { name: string; note: string; scores: Scores }[] = [
  {
    name: "Pilot-stage organisation",
    note: "A few experiments, little structure",
    scores: { strategy: 2, data: 2, technology: 2, people: 2, governance: 1 },
  },
  {
    name: "Scaling organisation",
    note: "Repeatable delivery, uneven governance",
    scores: { strategy: 4, data: 3, technology: 3, people: 3, governance: 2 },
  },
  {
    name: "AI-mature organisation",
    note: "Portfolio managed against value",
    scores: { strategy: 5, data: 4, technology: 4, people: 4, governance: 4 },
  },
];

export function normalised(w: Weights): Weights {
  const sum = dimensions.reduce((s, d) => s + (w[d.key] ?? 0), 0) || 1;
  return Object.fromEntries(dimensions.map((d) => [d.key, (w[d.key] ?? 0) / sum]));
}

export function score(s: Scores, w: Weights = defaultWeights): number {
  const nw = normalised(w);
  return dimensions.reduce((sum, d) => sum + (((s[d.key] ?? 1) - 1) / 4) * nw[d.key]! * 100, 0);
}

/* ---------- Gap analysis and roadmap ---------- */

export type Task = {
  dim: Dimension;
  from: number;
  to: number;
  gap: number;
  weighted: number; // score points gained when the gap closes
  months: number;
  start: number;
  end: number;
  team: number;
};

export function plan(s: Scores, target: number, teams: number, w: Weights = defaultWeights): Task[] {
  const nw = normalised(w);
  const open = dimensions
    .map((dim) => {
      const from = s[dim.key] ?? 1;
      const gap = Math.max(0, target - from);
      return { dim, from, to: Math.max(from, target), gap, weighted: (gap / 4) * nw[dim.key]! * 100, months: gap * dim.monthsPerLevel };
    })
    .filter((t) => t.gap > 0)
    // Most score gained per month of effort first: quick, valuable wins lead the plan.
    .sort((a, b) => b.weighted / b.months - a.weighted / a.months);
  const free = Array.from({ length: Math.max(1, teams) }, () => 0);
  return open.map((t) => {
    let team = 0;
    for (let k = 1; k < free.length; k++) if (free[k]! < free[team]!) team = k;
    const start = free[team]!;
    const end = start + t.months;
    free[team] = end;
    return { ...t, start, end, team };
  });
}

export const HORIZON = 24;

export function trajectory(s: Scores, tasks: Task[], w: Weights = defaultWeights): number[] {
  return Array.from({ length: HORIZON + 1 }, (_, t) => {
    const cur: Scores = { ...s };
    for (const task of tasks) {
      const p = t <= task.start ? 0 : t >= task.end ? 1 : (t - task.start) / (task.end - task.start);
      cur[task.dim.key] = task.from + task.gap * p;
    }
    return score(cur, w);
  });
}

export function firstMonthAtLeast(traj: number[], value: number): number | null {
  const i = traj.findIndex((v) => v >= value);
  return i === -1 ? null : i;
}

/* ---------- How much do the weights matter? ---------- */

export type Stability = {
  min: number;
  max: number;
  p10: number;
  p90: number;
  sameBand: number; // share of weightings giving the same band as the chosen weights
  bandShare: { label: string; share: number }[];
};

export function weightStability(s: Scores, w: Weights, seed = 11, runs = 2000): Stability {
  const r = mulberry32(seed);
  const base = bandOf(score(s, w)).label;
  const vals: number[] = [];
  const counts: Record<string, number> = {};
  for (let k = 0; k < runs; k++) {
    const rw: Weights = {};
    for (const d of dimensions) rw[d.key] = (w[d.key] ?? 0) * (0.5 + r());
    const v = score(s, rw);
    vals.push(v);
    const b = bandOf(v).label;
    counts[b] = (counts[b] ?? 0) + 1;
  }
  vals.sort((a, b) => a - b);
  return {
    min: vals[0]!,
    max: vals[vals.length - 1]!,
    p10: vals[Math.floor(runs * 0.1)]!,
    p90: vals[Math.floor(runs * 0.9)]!,
    sameBand: (counts[base] ?? 0) / runs,
    bandShare: bands.map((b) => ({ label: b.label, share: (counts[b.label] ?? 0) / runs })).filter((b) => b.share > 0),
  };
}

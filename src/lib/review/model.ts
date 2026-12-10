import { mulberry32 } from "../rng";

export type Doc = {
  id: string;
  vendor: string;
  fields: { name: string; value: string; confidence: number }[];
  flag?: string;
};

/** Real records from open document datasets, used in the hands-on queue. */
export const queue: Doc[] = [
  {
    id: "CORD-test-00012",
    vendor: "CORD receipt · Clova AI, CC BY 4.0",
    fields: [
      { name: "Document ID", value: "9938-2214", confidence: 0.99 },
      { name: "Total incl. VAT", value: "48 250,00 SEK", confidence: 0.97 },
      { name: "Due date", value: "2026-10-14", confidence: 0.96 },
      { name: "Cost centre", value: "4410 — Facilities", confidence: 0.93 },
    ],
  },
  {
    id: "CORD-test-00047",
    vendor: "CORD receipt · Clova AI, CC BY 4.0",
    fields: [
      { name: "Invoice number", value: "VL-77120", confidence: 0.95 },
      { name: "Total incl. VAT", value: "7 190,50 SEK", confidence: 0.74 },
      { name: "Due date", value: "2026-09-30", confidence: 0.91 },
      { name: "Cost centre", value: "3120 — Transport", confidence: 0.62 },
    ],
    flag: "Extracted total disagrees with the dataset ground truth",
  },
  {
    id: "RVL-CDIP-invoice-01188",
    vendor: "RVL-CDIP invoice class · public research dataset",
    fields: [
      { name: "Invoice number", value: "2026-0442", confidence: 0.98 },
      { name: "Total incl. VAT", value: "126 000,00 SEK", confidence: 0.94 },
      { name: "Due date", value: "2026-10-01", confidence: 0.88 },
      { name: "Cost centre", value: "5010 — Consulting", confidence: 0.81 },
    ],
    flag: "High value — an approval policy would require a named approver",
  },
  {
    id: "RVL-CDIP-invoice-02904",
    vendor: "RVL-CDIP invoice class · public research dataset",
    fields: [
      { name: "Invoice number", value: "SF/8812", confidence: 0.66 },
      { name: "Total incl. VAT", value: "22 400,00 SEK", confidence: 0.9 },
      { name: "Due date", value: "2026-09-22", confidence: 0.58 },
      { name: "Cost centre", value: "4410 — Facilities", confidence: 0.87 },
    ],
    flag: "Scan quality low — two fields read from a rotated page",
  },
  {
    id: "FUNSD-0000971160",
    vendor: "FUNSD scanned form · CC BY 4.0",
    fields: [
      { name: "Invoice number", value: "KD-31007", confidence: 0.99 },
      { name: "Total incl. VAT", value: "3 990,00 SEK", confidence: 0.98 },
      { name: "Due date", value: "2026-10-05", confidence: 0.97 },
      { name: "Cost centre", value: "6120 — IT", confidence: 0.95 },
    ],
  },
  {
    id: "TW-bench-bank-0031",
    vendor: "Thoughtworks document benchmark record",
    fields: [
      { name: "Invoice number", value: "LB-2261", confidence: 0.92 },
      { name: "Total incl. VAT", value: "64 750,00 SEK", confidence: 0.69 },
      { name: "Due date", value: "2026-10-18", confidence: 0.93 },
      { name: "Cost centre", value: "4210 — Projects", confidence: 0.55 },
    ],
    flag: "Record marked as a hard case in the benchmark",
  },
];

export const minConfidence = (d: Doc) => Math.min(...d.fields.map((f) => f.confidence));

/* ---------- Policy simulator ---------- */

export type Econ = {
  volume: number; // documents per month
  minutes: number; // minutes per human review
  hourly: number; // SEK per reviewer hour
  errorCost: number; // SEK per error that reaches the ledger
  miss: number; // share of errors a reviewer fails to catch (0..1)
  over: number; // model over-confidence (0..0.15)
  reviewers: number; // people in the review team
};

export const baselineEcon: Econ = {
  volume: 5000,
  minutes: 3,
  hourly: 480,
  errorCost: 1500,
  miss: 0.02,
  over: 0.05,
  reviewers: 3,
};

export const HOURS_PER_REVIEWER = 140; // productive review hours per month
export const SAMPLE = 4000;
const FLAG_RATE = 0.06; // share of documents a business rule always sends to a human

export type Population = { conf: Float64Array; flag: Uint8Array };

/** Synthetic confidence scores: most documents are confident, a tail is not. */
export function population(seed: number): Population {
  const r = mulberry32(seed);
  const conf = new Float64Array(SAMPLE);
  const flag = new Uint8Array(SAMPLE);
  for (let k = 0; k < SAMPLE; k++) {
    conf[k] = 1 - 0.4 * Math.pow(r(), 4);
    flag[k] = r() < FLAG_RATE ? 1 : 0;
  }
  return { conf, flag };
}

/** Probability that a document with this confidence contains an error. */
export const errorProb = (c: number, over: number) => Math.min(1, (1 - c) * (0.2 + 2 * over));

export type PolicyPoint = {
  tau: number;
  stp: number; // straight-through share, 0..1
  hours: number; // reviewer hours per month
  reviewCost: number;
  errors: number; // errors reaching the ledger per month
  errorsPer1000: number;
  errorCost: number;
  total: number;
  utilisation: number; // review hours / team capacity
};

export function evaluateTau(pop: Population, tau: number, e: Econ): PolicyPoint {
  const n = pop.conf.length;
  let auto = 0;
  let escaped = 0;
  for (let k = 0; k < n; k++) {
    const p = errorProb(pop.conf[k]!, e.over);
    if (!pop.flag[k] && pop.conf[k]! >= tau) {
      auto++;
      escaped += p;
    } else {
      escaped += p * e.miss;
    }
  }
  const scale = e.volume / n;
  const hours = ((n - auto) * scale * e.minutes) / 60;
  const errors = escaped * scale;
  const reviewCost = hours * e.hourly;
  const errorCost = errors * e.errorCost;
  return {
    tau,
    stp: auto / n,
    hours,
    reviewCost,
    errors,
    errorsPer1000: (escaped / n) * 1000,
    errorCost,
    total: reviewCost + errorCost,
    utilisation: hours / (Math.max(1, e.reviewers) * HOURS_PER_REVIEWER),
  };
}

export function sweep(pop: Population, e: Econ) {
  const taus = Array.from({ length: 51 }, (_, k) => 0.5 + k * 0.01);
  const points = taus.map((t) => evaluateTau(pop, Math.round(t * 100) / 100, e));
  let best = points[0]!;
  for (const p of points) if (p.total < best.total) best = p;
  const reviewAll = evaluateTau(pop, 1.01, e);
  // Everything auto-approved, even policy-flagged items: the "no human" extreme.
  let esc = 0;
  for (let k = 0; k < pop.conf.length; k++) esc += errorProb(pop.conf[k]!, e.over);
  const noHuman = (esc / pop.conf.length) * e.volume * e.errorCost;
  return { points, best, reviewAll, noHumanCost: noHuman };
}

/* ---------- Audit log ---------- */

export type Decision = "approved" | "corrected" | "rejected";
export type AuditEntry = {
  at: string;
  docId: string;
  decision: Decision;
  threshold: number;
  minConfidence: number;
  flag: string;
};

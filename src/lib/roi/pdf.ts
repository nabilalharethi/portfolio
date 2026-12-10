import { jsPDF } from "jspdf";
import {
  HORIZON,
  evaluate,
  fmt,
  fmtShort,
  labels,
  monteCarlo,
  niceTicks,
  ranges,
  scenario,
  tornado,
  type Inputs,
  type McOptions,
  type ScenarioName,
} from "./model";

type RGB = [number, number, number];
const INK: RGB = [17, 17, 17];
const YEL: RGB = [243, 238, 43];
const GREY: RGB = [105, 105, 105];
const LINE: RGB = [220, 220, 220];
const RED: RGB = [200, 60, 50];
const GREEN: RGB = [40, 150, 80];

const PW = 210;
const MX = 16;
const CW = PW - MX * 2;

const months = (n: number) => (Number.isFinite(n) ? `${n.toFixed(1)} mo` : "> 36 mo");
const pctText = (p: number) => `${Math.round(p * 100)}%`;

function heading(doc: jsPDF, y: number, text: string) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  doc.text(text.toUpperCase(), MX, y);
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.4);
  doc.line(MX, y + 1.8, MX + CW, y + 1.8);
}

function footer(doc: jsPDF, page: number, total: number) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  doc.text("AI ROI business case - illustrative model, replace the assumptions with your own data.", MX, 289);
  doc.text(`${page} / ${total}`, PW - MX, 289, { align: "right" });
}

function plot(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  lo: number,
  hi: number,
  series: { values: number[]; color: RGB; dashed?: boolean }[],
) {
  const sy = (v: number) => y + h - ((v - lo) / (hi - lo || 1)) * h;
  const sx = (t: number) => x + (t / HORIZON) * w;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);
  doc.setLineWidth(0.15);
  for (const t of niceTicks(lo, hi, 4)) {
    doc.setDrawColor(...LINE);
    doc.line(x, sy(t), x + w, sy(t));
    doc.text(fmtShort(t), x - 2, sy(t) + 1, { align: "right" });
  }
  for (const m of [0, 6, 12, 18, 24, 30, 36]) doc.text(String(m), sx(m), y + h + 4, { align: "center" });
  doc.text("months", x + w, y + h + 7.5, { align: "right" });
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.line(x, sy(0), x + w, sy(0));
  for (const s of series) {
    doc.setDrawColor(...s.color);
    doc.setLineWidth(0.6);
    doc.setLineDashPattern(s.dashed ? [1.6, 1.2] : [], 0);
    for (let t = 1; t <= HORIZON; t++) {
      doc.line(sx(t - 1), sy(s.values[t - 1]!), sx(t), sy(s.values[t]!));
    }
    doc.setLineDashPattern([], 0);
  }
}

export function buildRoiPdf(inputs: Inputs, opts: McOptions) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const base = evaluate(inputs);
  const names: ScenarioName[] = ["Pessimistic", "Base", "Optimistic"];
  const scen = names.map((n) => ({ n, r: evaluate(scenario(inputs, n)) }));
  const mc = monteCarlo(inputs, opts);
  const tor = tornado(inputs);

  /* ---------- Page 1 ---------- */
  doc.setFillColor(...INK);
  doc.rect(0, 0, PW, 38, "F");
  doc.setTextColor(...YEL);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("AI business case", MX, 20);
  doc.setTextColor(235, 235, 235);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `ROI model, ${HORIZON}-month horizon  |  ${new Date().toISOString().slice(0, 10)}`,
    MX,
    28,
  );
  doc.text("Nabil AL-Harethi", PW - MX, 28, { align: "right" });

  // KPI boxes
  const kpis = [
    ["Run-rate saving / year", `${fmt(base.annualRunRate)} SEK`, "at month 12"],
    ["Payback", months(base.payback), `build ${fmt(inputs.build)} SEK`],
    ["3-year net value", `${fmt(base.threeYear)} SEK`, "undiscounted"],
    [
      `NPV at ${inputs.discount}%`,
      `${fmt(base.npv)} SEK`,
      base.irr === null ? "IRR: n/a" : `IRR ${Math.round(base.irr * 100)}% / year`,
    ],
  ] as const;
  const bw = (CW - 3 * 4) / 4;
  kpis.forEach(([label, value, hint], k) => {
    const bx = MX + k * (bw + 4);
    doc.setFillColor(...INK);
    doc.roundedRect(bx, 46, bw, 26, 2, 2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(190, 190, 190);
    doc.text(label.toUpperCase(), bx + 3, 52);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(value.length > 13 ? 10.5 : 12.5);
    doc.setTextColor(...YEL);
    doc.text(value, bx + 3, 62);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(170, 170, 170);
    doc.text(hint, bx + 3, 68.5);
  });

  // Assumptions
  heading(doc, 84, "Assumptions");
  const rows: [string, string][] = [
    ["Items per month", fmt(inputs.volume)],
    ["Manual time per item", `${inputs.minutes} min`],
    ["Hourly cost (loaded)", `${fmt(inputs.cost)} SEK`],
    ["Automation rate at full ramp", `${inputs.automation}%`],
    ["Review time per automated item", `${inputs.review} min`],
    ["Build cost (one-off)", `${fmt(inputs.build)} SEK`],
    ["Running cost per month", `${fmt(inputs.run)} SEK`],
    ["Ramp-up to full automation", `${inputs.ramp} months`],
    ["Volume growth per year", `${inputs.growth}%`],
    ["Discount rate per year", `${inputs.discount}%`],
  ];
  const half = CW / 2 - 4;
  rows.forEach(([label, value], k) => {
    const col = k < 5 ? 0 : 1;
    const row = k % 5;
    const ax = MX + col * (half + 8);
    const ay = 93 + row * 7.2;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...GREY);
    doc.text(label, ax, ay);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    doc.text(value, ax + half, ay, { align: "right" });
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.15);
    doc.line(ax, ay + 2, ax + half, ay + 2);
  });

  // Scenarios table
  heading(doc, 136, "Scenarios");
  // right edges for the numeric columns
  const rr = { run: MX + 82, pay: MX + 106, net: MX + 138, npv: MX + CW - 2 };
  doc.setFillColor(242, 242, 242);
  doc.rect(MX, 141, CW, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  doc.text("SCENARIO", MX + 2, 145.8);
  doc.text("RUN-RATE / YEAR", rr.run, 145.8, { align: "right" });
  doc.text("PAYBACK", rr.pay, 145.8, { align: "right" });
  doc.text("3-YEAR NET", rr.net, 145.8, { align: "right" });
  doc.text("NPV", rr.npv, 145.8, { align: "right" });
  scen.forEach(({ n, r }, k) => {
    const sy = 155 + k * 8;
    doc.setFont("helvetica", n === "Base" ? "bold" : "normal");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(n, MX + 2, sy);
    doc.text(`${fmt(r.annualRunRate)} SEK`, rr.run, sy, { align: "right" });
    doc.text(months(r.payback), rr.pay, sy, { align: "right" });
    doc.text(`${fmt(r.threeYear)} SEK`, rr.net, sy, { align: "right" });
    doc.text(`${fmt(r.npv)} SEK`, rr.npv, sy, { align: "right" });
    doc.setDrawColor(...LINE);
    doc.line(MX, sy + 2.5, MX + CW, sy + 2.5);
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  doc.text(
    "Pessimistic: volume -15%, automation -30%, build +40%, run +30%, ramp x2.  Optimistic: the mirror image.",
    MX,
    181,
  );

  // Cumulative cash flow
  heading(doc, 192, "Cumulative cash flow");
  const all = scen.flatMap((s) => s.r.cum);
  const lo = Math.min(0, ...all);
  const hi = Math.max(0, ...all);
  const pad = (hi - lo) * 0.06;
  plot(doc, MX + 14, 200, CW - 14, 62, lo - pad, hi + pad, [
    { values: scen[0]!.r.cum, color: RED, dashed: true },
    { values: scen[1]!.r.cum, color: INK },
    { values: scen[2]!.r.cum, color: GREEN, dashed: true },
  ]);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  const lx = MX + 14;
  ([["Pessimistic", RED], ["Base", INK], ["Optimistic", GREEN]] as [string, RGB][]).forEach(([t, c], k) => {
    doc.setFillColor(...c);
    doc.rect(lx + k * 34, 274, 6, 1.6, "F");
    doc.setTextColor(...GREY);
    doc.text(t, lx + k * 34 + 8, 275.4);
  });

  /* ---------- Page 2 ---------- */
  doc.addPage();
  doc.setFillColor(...INK);
  doc.rect(0, 0, PW, 16, "F");
  doc.setTextColor(...YEL);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Risk and sensitivity", MX, 10.5);

  heading(doc, 28, `Monte Carlo risk simulation (${fmt(mc.runs)} runs)`);
  const stats = [
    ["Chance NPV > 0", pctText(mc.probPositive)],
    ["Median NPV", `${fmt(mc.p50)}`],
    ["P10 (downside)", `${fmt(mc.p10)}`],
    ["P90 (upside)", `${fmt(mc.p90)}`],
  ] as const;
  stats.forEach(([l, v], k) => {
    const bx = MX + k * (bw + 4);
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.3);
    doc.roundedRect(bx, 34, bw, 17, 2, 2, "S");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...GREY);
    doc.text(l.toUpperCase(), bx + 3, 39.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(v, bx + 3, 47);
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  const verdict =
    mc.probPositive >= 0.8
      ? "The case is robust: it stays positive in most simulated futures."
      : mc.probPositive >= 0.5
        ? "The case is positive more often than not, but a meaningful share of futures destroy value."
        : "The case is more likely to lose money than make it under these uncertainties.";
  doc.text(
    `${verdict} Payback within 12 / 24 / 36 months: ${pctText(mc.probPayback12)} / ${pctText(mc.probPayback24)} / ${pctText(mc.probPayback36)}.`,
    MX,
    58,
    { maxWidth: CW },
  );

  // histogram
  const hx = MX + 4;
  const hy = 68;
  const hw = CW - 4;
  const hh = 52;
  const maxC = Math.max(...mc.hist.counts, 1);
  const x0 = mc.hist.edges[0]!;
  const x1 = mc.hist.edges[mc.hist.edges.length - 1]!;
  const sx = (v: number) => hx + ((v - x0) / (x1 - x0)) * hw;
  const bwid = hw / mc.hist.counts.length;
  mc.hist.counts.forEach((c, b) => {
    const mid = (mc.hist.edges[b]! + mc.hist.edges[b + 1]!) / 2;
    const h = (c / maxC) * hh;
    doc.setFillColor(...(mid < 0 ? RED : YEL));
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.1);
    doc.rect(hx + b * bwid, hy + hh - h, bwid, h, "FD");
  });
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.line(hx, hy + hh, hx + hw, hy + hh);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GREY);
  for (const t of niceTicks(x0, x1, 6)) doc.text(fmtShort(t), sx(t), hy + hh + 4, { align: "center" });
  doc.text("Net present value, SEK", hx + hw, hy + hh + 8, { align: "right" });
  if (0 >= x0 && 0 <= x1) {
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.5);
    doc.line(sx(0), hy - 2, sx(0), hy + hh);
    doc.setTextColor(...INK);
    doc.text("break-even", sx(0) + 1.5, hy - 2);
  }
  doc.setLineDashPattern([1.2, 1], 0);
  doc.setLineWidth(0.3);
  doc.setDrawColor(...GREY);
  for (const [v, t] of [[mc.p10, "P10"], [mc.p50, "P50"], [mc.p90, "P90"]] as [number, string][]) {
    if (v < x0 || v > x1) continue;
    doc.line(sx(v), hy - 1, sx(v), hy + hh);
    doc.setTextColor(...GREY);
    doc.text(t, sx(v), hy - 2, { align: "center" });
  }
  doc.setLineDashPattern([], 0);

  // input ranges
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  const rg = ranges(inputs, opts.uncertainty)
    .map((r) => `${labels[r.key]} ${fmtShort(r.min)} / ${fmtShort(r.mode)} / ${fmtShort(r.max)}`)
    .join("   |   ");
  doc.text(`Triangular ranges (min / likely / max), uncertainty ${Math.round(opts.uncertainty * 100)}%: ${rg}`, MX, hy + hh + 15, {
    maxWidth: CW,
  });

  // tornado
  heading(doc, 160, "What moves the result most (NPV, inputs +/-20%)");
  const tl = MX + 48;
  const tw = CW - 48;
  const vals = tor.rows.flatMap((r) => [r.lowNpv, r.highNpv]).concat(tor.base);
  const tlo = Math.min(...vals);
  const thi = Math.max(...vals);
  const tpad = (thi - tlo) * 0.06 || 1;
  const tx = (v: number) => tl + ((v - (tlo - tpad)) / (thi - tlo + 2 * tpad)) * tw;
  tor.rows.forEach((r, k) => {
    const ry = 169 + k * 7.6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...INK);
    doc.text(r.label, tl - 3, ry + 4, { align: "right" });
    doc.setFillColor(170, 170, 170);
    doc.rect(Math.min(tx(tor.base), tx(r.lowNpv)), ry, Math.abs(tx(r.lowNpv) - tx(tor.base)), 5, "F");
    doc.setFillColor(...YEL);
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.1);
    doc.rect(Math.min(tx(tor.base), tx(r.highNpv)), ry, Math.abs(tx(r.highNpv) - tx(tor.base)), 5, "FD");
  });
  const ty = 169 + tor.rows.length * 7.6;
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.5);
  doc.line(tx(tor.base), 167, tx(tor.base), ty);
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);
  for (const t of niceTicks(tlo - tpad, thi + tpad, 6)) doc.text(fmtShort(t), tx(t), ty + 4, { align: "center" });
  doc.setFillColor(170, 170, 170);
  doc.rect(tl, ty + 8, 5, 1.6, "F");
  doc.text("input 20% lower", tl + 7, ty + 9.4);
  doc.setFillColor(...YEL);
  doc.rect(tl + 36, ty + 8, 5, 1.6, "FD");
  doc.text("input 20% higher", tl + 43, ty + 9.4);

  // method
  heading(doc, 254, "Method and caveats");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(...GREY);
  const method =
    "Monthly saving = manual cost today minus cost after automation (automated items cost review time only), minus running cost. " +
    "Automation ramps up linearly. NPV discounts monthly flows at the stated annual rate; build cost is paid in month 0. " +
    "The simulation draws every uncertain input from a triangular distribution that is skewed towards cost overruns and weaker adoption, runs it " +
    `${fmt(mc.runs)} times (seed ${opts.seed}) and reports percentiles. Baseline values are illustrative and loosely anchored in published document-automation cases; ` +
    "they are not a forecast. Replace them with your own measured data before taking decisions.";
  doc.text(doc.splitTextToSize(method, CW), MX, 262);

  footer(doc, 1, 2);
  doc.setPage(2);
  footer(doc, 2, 2);
  doc.save("AI-ROI-business-case.pdf");
}

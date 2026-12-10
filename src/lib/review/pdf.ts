import { fmt } from "../roi/model";
import { COLORS, CW, MX, finish, kpis, kv, legend, lineChart, newPage, paragraph, section, startReport, table } from "../pdfKit";
import { type Econ, type PolicyPoint, evaluateTau, population, sweep } from "./model";

const pct = (n: number) => `${Math.round(n * 100)}%`;

export function buildReviewPdf(e: Econ, tau: number, seed: number) {
  const pop = population(seed);
  const s = sweep(pop, e);
  const cur = evaluateTau(pop, tau, e);
  const doc = startReport("Review policy brief", "Human-in-the-loop threshold analysis");

  let y = kpis(doc, 44, [
    ["Straight-through", pct(cur.stp), `at threshold ${Math.round(tau * 100)}%`],
    ["Reviewer time", `${fmt(cur.hours)} h / mo`, `${pct(cur.utilisation)} of team capacity`],
    ["Errors reaching ledger", `${cur.errorsPer1000.toFixed(1)} / 1000`, `${fmt(cur.errors, 1)} per month`],
    ["Monthly total cost", `${fmt(cur.total)} SEK`, `review ${fmt(cur.reviewCost)} + errors ${fmt(cur.errorCost)}`],
  ] as const);

  y = section(doc, y + 4, "Recommendation");
  const gain = s.reviewAll.total - s.best.total;
  y = paragraph(
    doc,
    y,
    `Lowest total cost is at a ${Math.round(s.best.tau * 100)}% threshold: ${pct(s.best.stp)} of documents pass straight through, ` +
      `${fmt(s.best.hours)} reviewer hours per month, ${s.best.errorsPer1000.toFixed(1)} errors per 1000 reaching the ledger, ` +
      `${fmt(s.best.total)} SEK per month in total. That is ${fmt(gain)} SEK per month cheaper than reviewing everything` +
      ` (${fmt(s.reviewAll.total)} SEK) and far cheaper than approving everything without a human (${fmt(s.noHumanCost)} SEK).`,
    9,
    COLORS.ink,
  );

  y = section(doc, y + 4, "Assumptions");
  y = kv(doc, y, [
    ["Documents per month", fmt(e.volume)],
    ["Minutes per human review", `${e.minutes}`],
    ["Reviewer cost per hour", `${fmt(e.hourly)} SEK`],
    ["Cost of one error", `${fmt(e.errorCost)} SEK`],
    ["Errors a reviewer misses", pct(e.miss)],
    ["Model over-confidence", `${Math.round(e.over * 100)} pts`],
    ["Reviewers in the team", `${e.reviewers}`],
    ["Policy-flagged share", "6% (always human)"],
  ]);

  y = section(doc, y + 4, "Thresholds compared");
  const picks: [string, PolicyPoint][] = [
    ["Review all", s.reviewAll],
    ["70%", evaluateTau(pop, 0.7, e)],
    ["80%", evaluateTau(pop, 0.8, e)],
    ["90%", evaluateTau(pop, 0.9, e)],
    ["95%", evaluateTau(pop, 0.95, e)],
    [`Best (${Math.round(s.best.tau * 100)}%)`, s.best],
  ];
  y = table(
    doc,
    y,
    [
      { label: "Threshold", x: MX + 2 },
      { label: "Straight-through", x: MX + 62, align: "right" },
      { label: "Hours / mo", x: MX + 88, align: "right" },
      { label: "Errors / 1000", x: MX + 116, align: "right" },
      { label: "Total / mo", x: MX + CW - 2, align: "right" },
    ],
    picks.map(([l, p]) => [l, pct(p.stp), fmt(p.hours), p.errorsPer1000.toFixed(1), `${fmt(p.total)} SEK`]),
    picks.length - 1,
  );

  newPage(doc, "Cost against threshold");
  y = section(doc, 28, "Monthly cost by threshold");
  const xs = s.points.map((p) => p.tau);
  lineChart(
    doc,
    { x: MX + 16, y: y + 6, w: CW - 16, h: 70 },
    xs,
    [
      { ys: s.points.map((p) => p.reviewCost), color: COLORS.grey, dashed: true },
      { ys: s.points.map((p) => p.errorCost), color: COLORS.red, dashed: true },
      { ys: s.points.map((p) => p.total), color: COLORS.ink },
    ],
    {
      xTicks: [0.5, 0.6, 0.7, 0.8, 0.9, 1],
      xFmt: (n) => `${Math.round(n * 100)}%`,
      yFmt: (n) => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}k`),
      xLabel: "auto-approval threshold",
      markers: [{ x: s.best.tau, label: "best" }],
    },
  );
  legend(doc, MX + 16, y + 90, [
    ["Review cost", COLORS.grey],
    ["Error cost", COLORS.red],
    ["Total", COLORS.ink],
  ]);
  y = section(doc, y + 104, "Method and caveats");
  paragraph(
    doc,
    y,
    `A synthetic population of ${fmt(pop.conf.length)} documents (seed ${seed}) is scored: most are confident, a tail is not. ` +
      "Documents at or above the threshold, and not flagged by a business rule, are approved automatically; everything else is reviewed by a person. " +
      "The chance that a document contains an error rises as confidence falls and as the model becomes more over-confident. Expected values are used, " +
      "so curves are smooth. Review cost = hours x hourly cost; error cost = errors that reach the ledger x cost per error. " +
      "The numbers illustrate the trade-off and are not measurements of a real system: calibrate the confidence-to-error relationship on your own labelled sample before choosing a production threshold.",
    8,
  );
  finish(doc, "Review policy brief - illustrative simulation, calibrate on your own data.", "review-policy-brief.pdf");
}

import { COLORS, CW, MX, finish, kpis, legend, lineChart, newPage, paragraph, safe, section, startReport, table } from "../pdfKit";
import { type Scores, type Weights, bandOf, dimensions, firstMonthAtLeast, plan, score, trajectory, weightStability, HORIZON } from "./model";

export function buildReadinessPdf(s: Scores, w: Weights, target: number, teams: number) {
  const now = score(s, w);
  const band = bandOf(now);
  const tasks = plan(s, target, teams, w);
  const traj = trajectory(s, tasks, w);
  const goal = traj[traj.length - 1]!;
  const finishMonth = tasks.reduce((m, t) => Math.max(m, t.end), 0);
  const stab = weightStability(s, w);
  const toScaling = firstMonthAtLeast(traj, 60);

  const doc = startReport("AI readiness report", "Maturity assessment and 24-month roadmap");
  let y = kpis(doc, 44, [
    ["Readiness score", `${Math.round(now)} / 100`, `Band: ${band.label}`],
    ["Target score", `${Math.round(goal)} / 100`, `all dimensions at level ${target}`],
    ["Roadmap length", `${Math.round(finishMonth)} months`, `${teams} parallel workstream${teams === 1 ? "" : "s"}`],
    ["Reaches Scaling", toScaling === null ? "Not in 24 mo" : `Month ${toScaling}`, "score of 60 or more"],
  ] as const);

  // radar
  y = section(doc, y + 4, "Maturity profile");
  const cx = MX + 48;
  const cy = y + 46;
  const R = 34;
  const n = dimensions.length;
  const pt = (i: number, v: number): [number, number] => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v];
  };
  doc.setLineWidth(0.15);
  doc.setDrawColor(...COLORS.line);
  for (let l = 1; l <= 5; l++) {
    for (let i = 0; i < n; i++) {
      const a = pt(i, l / 5);
      const b = pt((i + 1) % n, l / 5);
      doc.line(a[0], a[1], b[0], b[1]);
    }
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  dimensions.forEach((d, i) => {
    const e = pt(i, 1);
    doc.setDrawColor(...COLORS.line);
    doc.line(cx, cy, e[0], e[1]);
    const lp = pt(i, 1.28);
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(d.short), lp[0], lp[1] + 1, { align: lp[0] < cx - 2 ? "right" : lp[0] > cx + 2 ? "left" : "center" });
  });
  const poly = (vals: number[], color: [number, number, number], dashed: boolean) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.7);
    doc.setLineDashPattern(dashed ? [1.6, 1.2] : [], 0);
    vals.forEach((v, i) => {
      const a = pt(i, v);
      const b = pt((i + 1) % n, vals[(i + 1) % n]!);
      doc.line(a[0], a[1], b[0], b[1]);
    });
    doc.setLineDashPattern([], 0);
  };
  poly(dimensions.map(() => target / 5), COLORS.grey, true);
  poly(dimensions.map((d) => (s[d.key] ?? 1) / 5), COLORS.ink, false);
  legend(doc, MX, cy + 44, [
    ["Current", COLORS.ink],
    ["Target", COLORS.grey],
  ]);

  // gap table at the right of the radar
  const tx = MX + 100;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...COLORS.grey);
  doc.text("DIMENSION", tx, y + 4);
  doc.text("NOW", tx + 52, y + 4, { align: "right" });
  doc.text("TARGET", tx + 66, y + 4, { align: "right" });
  doc.text("WEIGHT", tx + 80, y + 4, { align: "right" });
  dimensions.forEach((d, i) => {
    const ry = y + 12 + i * 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(d.short), tx, ry);
    doc.text(String(s[d.key] ?? 1), tx + 52, ry, { align: "right" });
    doc.text(String(Math.max(target, s[d.key] ?? 1)), tx + 66, ry, { align: "right" });
    doc.text(`${Math.round(((w[d.key] ?? 0) / dimensions.reduce((a, x) => a + (w[x.key] ?? 0), 0)) * 100)}%`, tx + 80, ry, { align: "right" });
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.15);
    doc.line(tx, ry + 2.4, tx + 82, ry + 2.4);
  });

  y = section(doc, cy + 54, "Where to start");
  y = table(
    doc,
    y,
    [
      { label: "Priority", x: MX + 2 },
      { label: "Dimension", x: MX + 22 },
      { label: "Move", x: MX + 82, align: "right" },
      { label: "Score gained", x: MX + 112, align: "right" },
      { label: "Effort", x: MX + CW - 2, align: "right" },
    ],
    tasks.map((t, i) => [`${i + 1}`, t.dim.name, `${t.from} to ${t.to}`, `+${((t.weighted)).toFixed(1)} pts`, `${t.months.toFixed(0)} months`]),
  );

  /* page 2 */
  newPage(doc, "Roadmap and robustness");
  y = section(doc, 28, "Roadmap");
  const gx = MX + 38;
  const gw = CW - 38;
  const gy = y + 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...COLORS.grey);
  for (let m = 0; m <= HORIZON; m += 6) {
    const x = gx + (m / HORIZON) * gw;
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.15);
    doc.line(x, gy, x, gy + tasks.length * 9 + 2);
    doc.text(`${m}`, x, gy - 1.5, { align: "center" });
  }
  tasks.forEach((t, i) => {
    const ry = gy + 2 + i * 9;
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(t.dim.short), gx - 3, ry + 4.4, { align: "right" });
    doc.setFillColor(...(t.team === 0 ? COLORS.yellow : t.team === 1 ? COLORS.grey : COLORS.amber));
    doc.setDrawColor(...COLORS.ink);
    doc.setLineWidth(0.2);
    doc.rect(gx + (t.start / HORIZON) * gw, ry, ((t.end - t.start) / HORIZON) * gw, 6, "FD");
  });
  y = gy + tasks.length * 9 + 12;

  y = section(doc, y, "Score over time");
  lineChart(
    doc,
    { x: MX + 14, y: y + 6, w: CW - 14, h: 58 },
    traj.map((_, t) => t),
    [{ ys: traj, color: COLORS.ink }],
    {
      yLo: 0,
      yHi: 100,
      xTicks: [0, 6, 12, 18, 24],
      yFmt: (v) => String(Math.round(v)),
      xLabel: "months",
      hlines: [
        { y: 60, label: "Scaling" },
        { y: 80, label: "Optimising" },
      ],
    },
  );
  y += 78;

  y = section(doc, y, "How much do the weights matter?");
  y = paragraph(
    doc,
    y,
    `Weights were varied at random by +/-50% across 2 000 draws. The score stayed between ${Math.round(stab.min)} and ${Math.round(stab.max)} ` +
      `(middle 80%: ${Math.round(stab.p10)} to ${Math.round(stab.p90)}), and ${Math.round(stab.sameBand * 100)}% of weightings gave the same band (${band.label}). ` +
      (stab.sameBand >= 0.9
        ? "The conclusion does not depend on exactly how the dimensions are weighted."
        : "The band depends on the weights, so agree them with stakeholders before relying on it."),
    9,
    COLORS.ink,
  );
  y = section(doc, y + 4, "Method and caveats");
  paragraph(
    doc,
    y,
    "Score = sum over dimensions of (level - 1) / 4 x weight x 100. The roadmap closes every gap up to the target level, ordered by score gained per month of effort, " +
      "with the chosen number of parallel workstreams. Effort per maturity level is a planning assumption (strategy and governance 2 months, technology and people 3, data 4), not a measurement. " +
      "Self-assessed scores tend to be optimistic: have two or three people from different functions score independently and compare.",
    8,
  );
  finish(doc, "AI readiness report - self-assessment, plan assumptions are illustrative.", "ai-readiness-report.pdf");
}

import { COLORS, CW, MX, finish, kpis, newPage, paragraph, safe, section, startReport, table } from "../pdfKit";
import { type Model, categories, driftAlerts, driftSeries, gapReport, heatmap, portfolio, residual, riskLabel, completion } from "./model";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const shade = (v: number): [number, number, number] => [
  Math.round(200 + (40 - 200) * v),
  Math.round(60 + (150 - 60) * v),
  Math.round(50 + (80 - 50) * v),
];

export function buildGovernancePdf(models: Model[], threshold: number) {
  const p = portfolio(models);
  const gaps = gapReport(models);
  const doc = startReport("Governance gap report", "Responsible AI portfolio review");

  let y = kpis(doc, 44, [
    ["Control completion", pct(p.compliance), `${models.length} models`],
    ["Critical gaps", `${gaps.filter((g) => g.severity === "Critical").length}`, "controls missing on high-risk models"],
    ["Average residual risk", `${Math.round(p.avgResidual)} / 100`, riskLabel(p.avgResidual)],
    ["Open incidents", `${p.openIncidents}`, "need an owner response"],
  ] as const);

  y = section(doc, y + 4, "Risk ranking");
  y = table(
    doc,
    y,
    [
      { label: "Model", x: MX + 2 },
      { label: "Tier", x: MX + 82 },
      { label: "Controls", x: MX + 116, align: "right" },
      { label: "Drift", x: MX + 138, align: "right" },
      { label: "Residual risk", x: MX + CW - 2, align: "right" },
    ],
    p.ranking.map((m) => [m.short, m.tier, pct(completion(m)), pct(m.drift), `${Math.round(residual(m))} (${riskLabel(residual(m))})`]),
  );

  y = section(doc, y + 4, "Controls by theme");
  const hm = heatmap(models);
  const lx = MX + 36;
  const cw = (CW - 36) / categories.length;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.6);
  doc.setTextColor(...COLORS.grey);
  categories.forEach((c, j) => doc.text(safe(c).toUpperCase(), lx + j * cw + cw / 2, y, { align: "center", maxWidth: cw - 1 }));
  models.forEach((m, i) => {
    const ry = y + 3 + i * 9;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(m.short), lx - 2, ry + 5.2, { align: "right" });
    categories.forEach((_, j) => {
      const v = hm[i]![j] ?? null;
      if (v === null) doc.setFillColor(235, 235, 235);
      else doc.setFillColor(...shade(v));
      doc.roundedRect(lx + j * cw + 0.8, ry, cw - 1.6, 7, 1, 1, "F");
      doc.setFontSize(7);
      doc.setTextColor(v === null ? 140 : 255, v === null ? 140 : 255, v === null ? 140 : 255);
      doc.text(v === null ? "-" : pct(v), lx + j * cw + cw / 2, ry + 4.7, { align: "center" });
    });
  });
  y += 3 + models.length * 9 + 6;

  y = section(doc, y, "Drift monitoring");
  const alerts = models.map((m) => ({ m, a: driftAlerts(driftSeries(m), threshold) })).filter((x) => x.a.now || x.a.months > 0);
  y = paragraph(
    doc,
    y,
    `Alert threshold ${pct(threshold)}. ` +
      (alerts.length === 0
        ? "No model breached it in the last 12 months."
        : alerts.map(({ m, a }) => `${m.short}: ${a.months} month${a.months === 1 ? "" : "s"} above${a.now ? " and above it now" : ""}`).join("; ") + ".") +
      " Drift series are illustrative, built to end at each model's current drift value.",
    8.5,
    COLORS.ink,
  );

  newPage(doc, "Remediation plan");
  y = section(doc, 28, `Open gaps (${gaps.length})`);
  if (gaps.length === 0) {
    y = paragraph(doc, y, "No open gaps: every control is in place.", 9, COLORS.ink);
  } else {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.grey);
    doc.setFillColor(242, 242, 242);
    doc.rect(MX, y - 1, CW, 7, "F");
    doc.text("SEVERITY", MX + 2, y + 3.8);
    doc.text("MODEL AND CONTROL", MX + 24, y + 3.8);
    doc.text("DUE", MX + CW - 2, y + 3.8, { align: "right" });
    y += 11;
    for (const g of gaps) {
      if (y > 262) {
        newPage(doc, "Remediation plan (continued)");
        y = 28;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...(g.severity === "Critical" ? COLORS.red : g.severity === "Major" ? COLORS.amber : COLORS.grey));
      doc.text(g.severity, MX + 2, y);
      doc.setTextColor(...COLORS.ink);
      doc.text(safe(`${g.model.short}: ${g.control}`), MX + 24, y, { maxWidth: CW - 48 });
      doc.setFont("helvetica", "normal");
      doc.text(g.due, MX + CW - 2, y, { align: "right" });
      doc.setFontSize(7.6);
      doc.setTextColor(...COLORS.grey);
      const lines = doc.splitTextToSize(safe(`${g.category}: ${g.action}`), CW - 48) as string[];
      doc.text(lines, MX + 24, y + 4.4);
      const h = 4.4 + lines.length * 3.6 + 3;
      doc.setDrawColor(...COLORS.line);
      doc.setLineWidth(0.15);
      doc.line(MX, y + h - 2.6, MX + CW, y + h - 2.6);
      y += h + 2;
    }
  }

  const incidents = models.flatMap((m) => m.incidents.map((i) => ({ m, i })));
  if (incidents.length > 0) {
    if (y > 235) {
      newPage(doc, "Incidents");
      y = 28;
    }
    y = section(doc, y + 4, "Incidents on record");
    for (const { m, i } of incidents) {
      y = paragraph(doc, y, `${m.short} (${i.date}, ${i.open ? "open" : "closed"}): ${i.text}`, 8.2, COLORS.ink) + 1.5;
    }
  }

  if (y > 245) {
    newPage(doc, "Method and caveats");
    y = 28;
  }
  y = section(doc, y + 4, "Method and caveats");
  paragraph(
    doc,
    y,
    "The five models are real systems from the Dutch national algorithm register; their risk tier, owner and incidents come from public sources. Control status and drift are an illustrative governance layer. " +
      "Residual risk = inherent risk (high 85, limited 50, minimal 15) x (1 - 0.7 x control completion) x (1 + 0.8 x drift), capped at 100. Due dates apply a service level by tier: critical 30 days, major 60, minor 90. " +
      "Treat the scores as a way to rank attention, not as a legal assessment of compliance.",
    8,
  );
  finish(doc, "Governance gap report - illustrative layer on public register data.", "governance-gap-report.pdf");
}

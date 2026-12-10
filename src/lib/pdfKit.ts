import { jsPDF } from "jspdf";

export type RGB = [number, number, number];
export const COLORS = {
  ink: [17, 17, 17] as RGB,
  yellow: [243, 238, 43] as RGB,
  grey: [105, 105, 105] as RGB,
  line: [220, 220, 220] as RGB,
  red: [200, 60, 50] as RGB,
  green: [40, 150, 80] as RGB,
  amber: [225, 150, 30] as RGB,
};
export const PW = 210;
export const MX = 16;
export const CW = PW - MX * 2;

/** PDF fonts only cover Latin-1, so keep text plain. */
export const safe = (s: string) =>
  s
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[\u00a0\u202f]/g, " ");

export function startReport(title: string, subtitle: string, right = "Nabil AL-Harethi"): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFillColor(...COLORS.ink);
  doc.rect(0, 0, PW, 36, "F");
  doc.setTextColor(...COLORS.yellow);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  doc.text(safe(title), MX, 19);
  doc.setTextColor(235, 235, 235);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(safe(`${subtitle}  |  ${new Date().toISOString().slice(0, 10)}`), MX, 27);
  doc.text(safe(right), PW - MX, 27, { align: "right" });
  return doc;
}

export function newPage(doc: jsPDF, title: string) {
  doc.addPage();
  doc.setFillColor(...COLORS.ink);
  doc.rect(0, 0, PW, 16, "F");
  doc.setTextColor(...COLORS.yellow);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(safe(title), MX, 10.5);
}

export function section(doc: jsPDF, y: number, text: string) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);
  doc.text(safe(text).toUpperCase(), MX, y);
  doc.setDrawColor(...COLORS.ink);
  doc.setLineWidth(0.4);
  doc.line(MX, y + 1.8, MX + CW, y + 1.8);
  return y + 8;
}

export function kpis(doc: jsPDF, y: number, items: readonly (readonly [string, string, string])[]) {
  const gap = 4;
  const w = (CW - gap * (items.length - 1)) / items.length;
  items.forEach(([label, value, hint], k) => {
    const x = MX + k * (w + gap);
    doc.setFillColor(...COLORS.ink);
    doc.roundedRect(x, y, w, 26, 2, 2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(190, 190, 190);
    doc.text(safe(label).toUpperCase(), x + 3, y + 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(safe(value).length > 13 ? 10.5 : 12.5);
    doc.setTextColor(...COLORS.yellow);
    doc.text(safe(value), x + 3, y + 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(170, 170, 170);
    doc.text(safe(hint), x + 3, y + 22.5, { maxWidth: w - 5 });
  });
  return y + 32;
}

export function kv(doc: jsPDF, y: number, rows: readonly (readonly [string, string])[]) {
  const half = CW / 2 - 4;
  const per = Math.ceil(rows.length / 2);
  rows.forEach(([label, value], k) => {
    const col = k < per ? 0 : 1;
    const ax = MX + col * (half + 8);
    const ay = y + (k % per) * 7.2;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.grey);
    doc.text(safe(label), ax, ay);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(value), ax + half, ay, { align: "right" });
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.15);
    doc.line(ax, ay + 2, ax + half, ay + 2);
  });
  return y + per * 7.2 + 2;
}

export type Col = { label: string; x: number; align?: "left" | "right" };

/** Simple table. Column x is the left edge, or the right edge when align is "right". */
export function table(doc: jsPDF, y: number, cols: Col[], rows: string[][], boldRow = -1) {
  doc.setFillColor(242, 242, 242);
  doc.rect(MX, y, CW, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...COLORS.grey);
  cols.forEach((c) => doc.text(safe(c.label).toUpperCase(), c.x, y + 4.8, { align: c.align ?? "left" }));
  let ry = y + 14;
  rows.forEach((r, k) => {
    doc.setFont("helvetica", k === boldRow ? "bold" : "normal");
    doc.setFontSize(8.6);
    doc.setTextColor(...COLORS.ink);
    r.forEach((cell, i) => {
      const c = cols[i]!;
      doc.text(safe(cell), c.x, ry, { align: c.align ?? "left" });
    });
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.15);
    doc.line(MX, ry + 2.4, MX + CW, ry + 2.4);
    ry += 7.6;
  });
  return ry;
}

export function paragraph(doc: jsPDF, y: number, text: string, size = 8, color: RGB = COLORS.grey) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(...color);
  const lines = doc.splitTextToSize(safe(text), CW) as string[];
  doc.text(lines, MX, y);
  return y + lines.length * (size * 0.43 + 0.9);
}

export type PdfSeries = { ys: number[]; color: RGB; dashed?: boolean };

/** Line chart with numeric x values, drawn with vector primitives. */
export function lineChart(
  doc: jsPDF,
  box: { x: number; y: number; w: number; h: number },
  xs: number[],
  series: PdfSeries[],
  o: {
    yLo?: number;
    yHi?: number;
    xTicks: number[];
    xFmt?: (n: number) => string;
    yFmt: (n: number) => string;
    xLabel?: string;
    markers?: { x: number; label: string }[];
    hlines?: { y: number; label: string }[];
  },
) {
  const all = series.flatMap((s) => s.ys);
  const lo = o.yLo ?? Math.min(...all);
  const hi = o.yHi ?? Math.max(...all);
  const pad = (hi - lo) * 0.06 || 1;
  const y0 = o.yLo !== undefined ? lo : lo - pad;
  const y1 = o.yHi !== undefined ? hi : hi + pad;
  const xMin = xs[0]!;
  const xMax = xs[xs.length - 1]!;
  const sx = (v: number) => box.x + ((v - xMin) / (xMax - xMin || 1)) * box.w;
  const sy = (v: number) => box.y + box.h - ((v - y0) / (y1 - y0 || 1)) * box.h;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...COLORS.grey);
  doc.setLineWidth(0.15);
  const step = (y1 - y0) / 4;
  for (let i = 0; i <= 4; i++) {
    const v = y0 + step * i;
    doc.setDrawColor(...COLORS.line);
    doc.line(box.x, sy(v), box.x + box.w, sy(v));
    doc.text(safe(o.yFmt(v)), box.x - 2, sy(v) + 1, { align: "right" });
  }
  for (const t of o.xTicks) doc.text(safe(o.xFmt ? o.xFmt(t) : String(t)), sx(t), box.y + box.h + 4, { align: "center" });
  if (o.xLabel) doc.text(safe(o.xLabel), box.x + box.w, box.y + box.h + 8, { align: "right" });
  for (const h of o.hlines ?? []) {
    doc.setDrawColor(...COLORS.grey);
    doc.setLineWidth(0.25);
    doc.setLineDashPattern([1.2, 1], 0);
    doc.line(box.x, sy(h.y), box.x + box.w, sy(h.y));
    doc.setLineDashPattern([], 0);
    doc.text(safe(h.label), box.x + box.w - 1, sy(h.y) - 1, { align: "right" });
  }
  for (const m of o.markers ?? []) {
    doc.setDrawColor(...COLORS.ink);
    doc.setLineWidth(0.3);
    doc.setLineDashPattern([1.2, 1], 0);
    doc.line(sx(m.x), box.y, sx(m.x), box.y + box.h);
    doc.setLineDashPattern([], 0);
    doc.setTextColor(...COLORS.ink);
    doc.text(safe(m.label), sx(m.x), box.y - 1.5, { align: "center" });
  }
  for (const s of series) {
    doc.setDrawColor(...s.color);
    doc.setLineWidth(0.6);
    doc.setLineDashPattern(s.dashed ? [1.6, 1.2] : [], 0);
    for (let i = 1; i < xs.length; i++) {
      doc.line(sx(xs[i - 1]!), sy(s.ys[i - 1]!), sx(xs[i]!), sy(s.ys[i]!));
    }
    doc.setLineDashPattern([], 0);
  }
}

export function legend(doc: jsPDF, x: number, y: number, items: [string, RGB][]) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  let cx = x;
  for (const [t, c] of items) {
    doc.setFillColor(...c);
    doc.rect(cx, y, 6, 1.6, "F");
    doc.setTextColor(...COLORS.grey);
    doc.text(safe(t), cx + 8, y + 1.4);
    cx += 12 + doc.getTextWidth(safe(t));
  }
}

export function finish(doc: jsPDF, note: string, filename: string) {
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.grey);
    doc.text(safe(note), MX, 289);
    doc.text(`${p} / ${n}`, PW - MX, 289, { align: "right" });
  }
  doc.save(filename);
}

import { useEffect, useRef, useState } from "react";
import type { Project, SimpleTable } from "@/data/projects";

/** Ordered (ordinal) attribute levels used across the case studies. */
export const ORDINAL: Record<string, number> = {
  low: 1,
  later: 1,
  medium: 2,
  med: 2,
  high: 3,
  critical: 4,
};

export function ordinalValue(raw: string): number {
  return ORDINAL[raw.trim().toLowerCase()] ?? 2;
}

export const ordinalLabels = ["Low", "Medium", "High"];

/** Measure a container so D3 can draw into a fluid width. */
export function useMeasure<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setWidth(Math.round(w));
    });
    ro.observe(el);
    setWidth(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

/** Parse a "50 × 2 × 250 = 5 500 000 SEK" style row into a number. */
export function parseAmount(value: string): number | null {
  const tail = value.split(/=|≈/).pop() ?? value;
  if (tail.includes("%")) return null;
  const cleaned = tail.replace(/[\u00a0\s]/g, "").replace(/[^0-9.,-]/g, "");
  const normalised = cleaned.replace(/,(?=\d{3}\b)/g, "").replace(",", ".");
  const n = Number.parseFloat(normalised);
  return Number.isFinite(n) ? n : null;
}

export type ScatterItem = {
  label: string;
  x: number;
  y: number;
  risk: number;
  priority: string;
};

/** Derive a value/feasibility scatter from a prioritization table if present. */
export function priorityScatter(tables: SimpleTable[] | undefined): {
  table: SimpleTable;
  items: ScatterItem[];
} | null {
  const table = tables?.find(
    (t) =>
      t.headers.some((h) => /value/i.test(h)) && t.headers.some((h) => /feasibility|effort/i.test(h)),
  );
  if (!table) return null;
  const iValue = table.headers.findIndex((h) => /value/i.test(h));
  const iFeas = table.headers.findIndex((h) => /feasibility|effort/i.test(h));
  const iRisk = table.headers.findIndex((h) => /risk/i.test(h));
  const iPrio = table.headers.findIndex((h) => /priority/i.test(h));

  const items = table.rows.map((row) => ({
    label: row[0] ?? "",
    x: ordinalValue(row[iFeas] ?? "Medium"),
    y: ordinalValue(row[iValue] ?? "Medium"),
    risk: iRisk >= 0 ? ordinalValue(row[iRisk] ?? "Medium") : 2,
    priority: (iPrio >= 0 ? row[iPrio] : "") ?? "",
  }));
  return { table, items };
}

/** Layered node-link data derived from the architecture layers. */
export function architectureGraph(project: Project) {
  return project.architecture.layers.map((layer, depth) => ({
    depth,
    name: layer.name,
    items: layer.items,
  }));
}

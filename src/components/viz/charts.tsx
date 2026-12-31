import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Listing, Project } from "@/data/projects";
import {
  architectureGraph,
  ordinalLabels,
  ordinalValue,
  parseAmount,
  priorityScatter,
  useMeasure,
  type ScatterItem,
} from "@/lib/viz";
import { VizFigure, VizLegend } from "./VizFigure";
import { ArchitectureTreemap, DepthRadar, RadialRoadmap } from "./advanced";

const AXIS = "font-mono text-[10px] uppercase fill-current text-muted-foreground";
const LABEL = "font-mono text-[10px] fill-current text-foreground";

function riskClass(level: number) {
  return level >= 3 ? "fill-risk" : level === 2 ? "fill-warning" : "fill-primary";
}

/* ------------------------------------------------------------------ */
/* 1. Risk exposure — ranked dot plot (Cleveland)                      */
/* ------------------------------------------------------------------ */

export function RiskDotPlot({ risks }: { risks: Project["risks"] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const m = { top: 10, right: 24, bottom: 28, left: Math.min(200, Math.max(120, width * 0.32)) };
    const rowH = 26;
    const data = [...risks].sort((a, b) => ordinalValue(b.impact) - ordinalValue(a.impact));
    const height = m.top + m.bottom + data.length * rowH;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const x = d3.scaleLinear().domain([0.5, 3.5]).range([m.left, width - m.right]);
    const y = d3
      .scaleBand<string>()
      .domain(data.map((d) => d.risk))
      .range([m.top, height - m.bottom])
      .padding(0.35);

    // gridlines: expressiveness — ordered levels only
    g.selectAll("line.grid")
      .data([1, 2, 3])
      .join("line")
      .attr("class", "grid stroke-border")
      .attr("x1", (d) => x(d))
      .attr("x2", (d) => x(d))
      .attr("y1", m.top)
      .attr("y2", height - m.bottom)
      .attr("stroke-dasharray", "2 3");

    g.selectAll("line.lolli")
      .data(data)
      .join("line")
      .attr("class", "lolli stroke-ink")
      .attr("x1", x(1))
      .attr("x2", (d) => x(ordinalValue(d.impact)))
      .attr("y1", (d) => (y(d.risk) ?? 0) + y.bandwidth() / 2)
      .attr("y2", (d) => (y(d.risk) ?? 0) + y.bandwidth() / 2)
      .attr("stroke-width", 1);

    g.selectAll("circle")
      .data(data)
      .join("circle")
      .attr("class", (d) => `${riskClass(ordinalValue(d.impact))} stroke-ink`)
      .attr("stroke-width", 1.5)
      .attr("cx", (d) => x(ordinalValue(d.impact)))
      .attr("cy", (d) => (y(d.risk) ?? 0) + y.bandwidth() / 2)
      .attr("r", 7)
      .append("title")
      .text((d) => `${d.risk} — impact ${d.impact}. Mitigation: ${d.mitigation}`);

    g.selectAll("text.row")
      .data(data)
      .join("text")
      .attr("class", `row ${LABEL}`)
      .attr("x", m.left - 12)
      .attr("y", (d) => (y(d.risk) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr("text-anchor", "end")
      .text((d) => d.risk);

    g.selectAll("text.axis")
      .data([1, 2, 3])
      .join("text")
      .attr("class", `axis ${AXIS}`)
      .attr("x", (d) => x(d))
      .attr("y", height - 10)
      .attr("text-anchor", "middle")
      .text((d) => ordinalLabels[d - 1] ?? "");
  }, [risks, width]);

  return (
    <VizFigure
      number="V1"
      title="Risk exposure by impact"
      legend={
        <VizLegend
          items={[
            { label: "High", className: "bg-risk" },
            { label: "Medium", className: "bg-warning" },
            { label: "Low", className: "bg-primary" },
          ]}
        />
      }
      spec={{
        what: "Items are identified project risks; one ordered attribute (impact) and one categorical attribute (mitigation, on hover).",
        why: "Rank the risks and identify the extremes that need mitigation first.",
        how: "Dot plot: point marks, position on a common ordered scale as the primary channel, colour hue as a redundant encoding.",
      }}
    >
      <div ref={ref}>
        <svg ref={svgRef} className="w-full" role="img" aria-label="Risks ranked by impact" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Use-case prioritization — scatterplot with size channel          */
/* ------------------------------------------------------------------ */

export function PriorityScatter({ items }: { items: ScatterItem[] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const height = Math.max(300, Math.min(420, width * 0.6));
    const m = { top: 16, right: 40, bottom: 44, left: 64 };

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const x = d3.scaleLinear().domain([0.6, 3.4]).range([m.left, width - m.right]);
    const y = d3.scaleLinear().domain([0.6, 3.4]).range([height - m.bottom, m.top]);
    const r = d3.scaleSqrt().domain([1, 3]).range([6, 14]);

    // quadrant framing
    g.append("rect")
      .attr("class", "fill-surface")
      .attr("x", x(2))
      .attr("y", y(3.4))
      .attr("width", x(3.4) - x(2))
      .attr("height", y(2) - y(3.4));

    for (const v of [1, 2, 3]) {
      g.append("line")
        .attr("class", "stroke-border")
        .attr("x1", x(v))
        .attr("x2", x(v))
        .attr("y1", m.top)
        .attr("y2", height - m.bottom)
        .attr("stroke-dasharray", "2 3");
      g.append("line")
        .attr("class", "stroke-border")
        .attr("x1", m.left)
        .attr("x2", width - m.right)
        .attr("y1", y(v))
        .attr("y2", y(v))
        .attr("stroke-dasharray", "2 3");
      g.append("text")
        .attr("class", AXIS)
        .attr("x", x(v))
        .attr("y", height - 26)
        .attr("text-anchor", "middle")
        .text(ordinalLabels[v - 1] ?? "");
      g.append("text")
        .attr("class", AXIS)
        .attr("x", m.left - 10)
        .attr("y", y(v) + 3)
        .attr("text-anchor", "end")
        .text(ordinalLabels[v - 1] ?? "");
    }

    g.append("text")
      .attr("class", AXIS)
      .attr("x", (m.left + width - m.right) / 2)
      .attr("y", height - 6)
      .attr("text-anchor", "middle")
      .text("Feasibility →");
    g.append("text")
      .attr("class", AXIS)
      .attr("transform", `translate(14,${(m.top + height - m.bottom) / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .text("Business value →");

    // resolve overplotting: stack items that share a cell
    const cells = d3.group(items, (d) => `${d.x}-${d.y}`);
    const offset = new Map<ScatterItem, number>();
    for (const group of cells.values()) {
      group.forEach((d, k) => offset.set(d, (k - (group.length - 1) / 2) * 20));
    }

    const nodes = g
      .selectAll("g.pt")
      .data(items)
      .join("g")
      .attr("class", "pt")
      .attr("transform", (d) => `translate(${x(d.x)},${y(d.y) + (offset.get(d) ?? 0)})`);

    nodes
      .append("circle")
      .attr("class", (d) => `${riskClass(d.risk)} stroke-ink`)
      .attr("stroke-width", 1.5)
      .attr("r", (d) => r(d.risk))
      .attr("fill-opacity", 0.85)
      .append("title")
      .text((d) => `${d.label} — priority ${d.priority || "n/a"}`);

    nodes
      .append("text")
      .attr("class", LABEL)
      .attr("x", (d) => (d.x >= 3 ? -(r(d.risk) + 6) : r(d.risk) + 6))
      .attr("y", 3.5)
      .attr("text-anchor", (d) => (d.x >= 3 ? "end" : "start"))
      .text((d) => d.label);
  }, [items, width]);

  return (
    <VizFigure
      number="V2"
      title="Use-case prioritization space"
      legend={
        <VizLegend
          items={[
            { label: "High risk", className: "bg-risk" },
            { label: "Medium", className: "bg-warning" },
            { label: "Low", className: "bg-primary" },
          ]}
        />
      }
      spec={{
        what: "Items are candidate AI use cases with three ordered attributes: business value, feasibility and risk.",
        why: "Compare candidates and derive a shortlist; the shaded region is the high-value, feasible quadrant.",
        how: "Scatterplot: point marks with position on two ordered axes, plus size and colour as secondary channels for risk.",
      }}
    >
      <div ref={ref}>
        <svg
          ref={svgRef}
          className="w-full"
          role="img"
          aria-label="Use cases plotted by value and feasibility"
        />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Roadmap — sequential bars over phase order                       */
/* ------------------------------------------------------------------ */

export function RoadmapChart({ roadmap }: { roadmap: Project["roadmap"] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const rowH = 40;
    const m = { top: 12, right: 96, bottom: 30, left: Math.min(190, Math.max(110, width * 0.28)) };
    const height = m.top + m.bottom + roadmap.length * rowH;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const total = roadmap.reduce((s, p) => s + p.items.length, 0);
    let cursor = 0;
    const data = roadmap.map((p) => {
      const start = cursor;
      cursor += p.items.length;
      return { ...p, start, end: cursor };
    });

    const x = d3.scaleLinear().domain([0, total]).range([m.left, width - m.right]);
    const y = d3
      .scaleBand<string>()
      .domain(data.map((d) => d.phase))
      .range([m.top, height - m.bottom])
      .padding(0.4);

    g.selectAll("rect")
      .data(data)
      .join("rect")
      .attr("class", (_d, i) => (i % 2 === 0 ? "fill-primary stroke-ink" : "fill-surface stroke-ink"))
      .attr("stroke-width", 2)
      .attr("x", (d) => x(d.start))
      .attr("y", (d) => y(d.phase) ?? 0)
      .attr("width", (d) => Math.max(4, x(d.end) - x(d.start)))
      .attr("height", y.bandwidth())
      .append("title")
      .text((d) => `${d.phase} (${d.timeframe}): ${d.items.join(", ")}`);

    g.selectAll("text.phase")
      .data(data)
      .join("text")
      .attr("class", `phase ${LABEL}`)
      .attr("x", m.left - 12)
      .attr("y", (d) => (y(d.phase) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr("text-anchor", "end")
      .text((d) => d.phase);

    g.selectAll("text.tf")
      .data(data)
      .join("text")
      .attr("class", `tf ${AXIS}`)
      .attr("x", (d) => Math.max(x(d.end), x(d.start) + 4) + 8)
      .attr("y", (d) => (y(d.phase) ?? 0) + y.bandwidth() / 2 + 3.5)
      .text((d) => d.timeframe);

    g.append("text")
      .attr("class", AXIS)
      .attr("x", m.left)
      .attr("y", height - 10)
      .text("Cumulative workstreams →");
  }, [roadmap, width]);

  return (
    <VizFigure
      number="V3"
      title="Implementation sequence"
      spec={{
        what: "Items are roadmap phases with an ordered key (sequence) and a quantitative attribute (workstreams per phase).",
        why: "Summarise the delivery order and see where the workload concentrates.",
        how: "Gantt-style ranged bars: line marks with length encoding magnitude, aligned on a shared horizontal scale, colour separating phases.",
      }}
    >
      <div ref={ref}>
        <svg ref={svgRef} className="w-full" role="img" aria-label="Roadmap phases and workstreams" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Architecture — layered node-link diagram                         */
/* ------------------------------------------------------------------ */

export function ArchitectureFlow({ project }: { project: Project }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const layers = architectureGraph(project);
    const colW = Math.max(210, (width - 20) / layers.length);
    const innerW = colW * layers.length;
    const maxItems = d3.max(layers, (l) => l.items.length) ?? 1;
    const nodeH = 26;
    const gap = 10;
    const height = 60 + maxItems * (nodeH + gap);

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${innerW} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const nodes = layers.flatMap((l) =>
      l.items.map((item, i) => ({
        id: `${l.depth}-${i}`,
        depth: l.depth,
        index: i,
        label: item,
        x: l.depth * colW + 10,
        y: 52 + i * (nodeH + gap),
        w: colW - 30,
      })),
    );

    const links = layers.slice(0, -1).flatMap((l, d) => {
      const from = nodes.filter((n) => n.depth === d);
      const to = nodes.filter((n) => n.depth === d + 1);
      return from.map((f, i) => ({ source: f, target: to[i % to.length]! }));
    });

    g.selectAll("path")
      .data(links)
      .join("path")
      .attr("class", "stroke-border")
      .attr("fill", "none")
      .attr("stroke-width", 1.5)
      .attr("d", (d) => {
        const x1 = d.source.x + d.source.w;
        const y1 = d.source.y + nodeH / 2;
        const x2 = d.target.x;
        const y2 = d.target.y + nodeH / 2;
        const mid = (x1 + x2) / 2;
        return `M${x1},${y1}C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
      });

    g.selectAll("text.layer")
      .data(layers)
      .join("text")
      .attr("class", `layer ${AXIS}`)
      .attr("x", (d) => d.depth * colW + 10)
      .attr("y", 24)
      .text((d) => d.name);

    const node = g
      .selectAll("g.node")
      .data(nodes)
      .join("g")
      .attr("class", "node")
      .attr("transform", (d) => `translate(${d.x},${d.y})`);

    node
      .append("rect")
      .attr("class", (d) => (d.depth % 2 === 0 ? "fill-background stroke-ink" : "fill-surface stroke-ink"))
      .attr("stroke-width", 2)
      .attr("width", (d) => d.w)
      .attr("height", nodeH);

    node
      .append("text")
      .attr("class", LABEL)
      .attr("x", 8)
      .attr("y", nodeH / 2 + 3.5)
      .text((d) => {
        const max = Math.floor((d.w - 16) / 6.1);
        return d.label.length > max ? `${d.label.slice(0, Math.max(1, max - 1))}…` : d.label;
      })
      .append("title")
      .text((d) => d.label);
  }, [project, width]);

  return (
    <VizFigure
      number="V4"
      title="Solution architecture as a network"
      spec={{
        what: "A node-link network: nodes are architecture components, links are data flow, and layer is a categorical attribute.",
        why: "Explore topology — trace a path from data source to governed output and locate dependencies.",
        how: "Layered node-link layout: rectangle marks positioned by layer, connection marks for flow, greyscale luminance separating adjacent layers.",
      }}
    >
      <div ref={ref} className="overflow-x-auto">
        <svg
          ref={svgRef}
          className="min-w-[720px]"
          role="img"
          aria-label="Layered architecture network"
        />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Business case — magnitude bars                                   */
/* ------------------------------------------------------------------ */

export function BusinessCaseBars({ project }: { project: Project }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rows = (project.businessCase?.calculation ?? [])
    .map((c) => ({ label: c.label, value: parseAmount(c.value), raw: c.value }))
    .filter((r): r is { label: string; value: number; raw: string } => r.value !== null);

  useEffect(() => {
    if (!width || !svgRef.current || rows.length === 0) return;
    const rowH = 34;
    const m = { top: 10, right: 90, bottom: 24, left: Math.min(210, Math.max(120, width * 0.3)) };
    const height = m.top + m.bottom + rows.length * rowH;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const x = d3
      .scaleLinear()
      .domain([0, d3.max(rows, (d) => d.value) ?? 1])
      .nice()
      .range([m.left, width - m.right]);
    const y = d3
      .scaleBand<string>()
      .domain(rows.map((d) => d.label))
      .range([m.top, height - m.bottom])
      .padding(0.3);
    const fmt = d3.format(",.0f");

    g.selectAll("rect")
      .data(rows)
      .join("rect")
      .attr("class", (d) =>
        /cost/i.test(d.label) ? "fill-surface stroke-ink" : "fill-primary stroke-ink",
      )
      .attr("stroke-width", 2)
      .attr("x", m.left)
      .attr("y", (d) => y(d.label) ?? 0)
      .attr("width", (d) => Math.max(2, x(d.value) - m.left))
      .attr("height", y.bandwidth())
      .append("title")
      .text((d) => `${d.label}: ${d.raw}`);

    g.selectAll("text.lab")
      .data(rows)
      .join("text")
      .attr("class", `lab ${LABEL}`)
      .attr("x", m.left - 12)
      .attr("y", (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr("text-anchor", "end")
      .text((d) => d.label);

    g.selectAll("text.val")
      .data(rows)
      .join("text")
      .attr("class", `val ${LABEL}`)
      .attr("x", (d) => x(d.value) + 8)
      .attr("y", (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 3.5)
      .text((d) => fmt(d.value));
  }, [rows, width]);

  if (rows.length === 0) return null;

  return (
    <VizFigure
      number="V5"
      title="Business case magnitudes"
      legend={
        <VizLegend
          items={[
            { label: "Value", className: "bg-primary" },
            { label: "Cost", className: "bg-surface" },
          ]}
        />
      }
      spec={{
        what: "Items are lines of the business-case model; one quantitative attribute (amount, in SEK per year)."
        ,
        why: "Compare the size of savings against the size of cost, and judge whether the net value is robust.",
        how: "Bar chart: line marks with length on a common aligned scale — the most accurate channel for magnitude — colour separating cost from value.",
      }}
    >
      <div ref={ref}>
        <svg ref={svgRef} className="w-full" role="img" aria-label="Business case amounts" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Portfolio — capability heatmap across projects                   */
/* ------------------------------------------------------------------ */

export function PortfolioMatrix({ projects }: { projects: Listing[] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const categories = Array.from(new Set(projects.flatMap((p) => p.categories))).sort();
    const chartWidth = Math.max(700, width);
    const m = { top: 125, right: 90, bottom: 16, left: Math.min(300, chartWidth * 0.34) };
    const cell = Math.min(72, (chartWidth - m.left - m.right) / categories.length);
    const rowH = 40;
    const height = m.top + m.bottom + projects.length * rowH;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${chartWidth} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g");

    const y = d3
      .scaleBand<string>()
      .domain(projects.map((p) => p.cardTitle))
      .range([m.top, height - m.bottom])
      .padding(0.15);

    categories.forEach((c, ci) => {
      g.append("text")
        .attr("class", AXIS)
        .attr(
          "transform",
          `translate(${m.left + ci * cell + cell / 2},${m.top - 12}) rotate(-40)`,
        )
        .text(c);
    });

    projects.forEach((p) => {
      g.append("text")
        .attr("class", LABEL)
        .attr("x", m.left - 12)
        .attr("y", (y(p.cardTitle) ?? 0) + y.bandwidth() / 2 + 3.5)
        .attr("text-anchor", "end")
        .text(() => {
          const max = Math.floor((m.left - 20) / 6.1);
          return p.cardTitle.length > max ? `${p.cardTitle.slice(0, Math.max(1, max - 1))}…` : p.cardTitle;
        });

      categories.forEach((c, ci) => {
        const on = p.categories.includes(c);
        g.append("rect")
          .attr("class", on ? "fill-primary stroke-ink" : "fill-background stroke-border")
          .attr("stroke-width", on ? 2 : 1)
          .attr("x", m.left + ci * cell + 2)
          .attr("y", (y(p.cardTitle) ?? 0) + 2)
          .attr("width", cell - 4)
          .attr("height", y.bandwidth() - 4)
          .append("title")
          .text(`${p.cardTitle} — ${c}: ${on ? "covered" : "not covered"}`);
      });
    });
  }, [projects, width]);

  return (
    <VizFigure
      number="V0"
      title="Coverage matrix — projects × capabilities"
      spec={{
        what: "A table of items (projects) against a categorical set (capabilities), with one binary attribute per cell.",
        why: "Look up and compare coverage across the portfolio; spot gaps at a glance.",
        how: "Heatmap: area marks in a matrix layout, position by row and column key, colour as the single value channel.",
      }}
    >
      <div ref={ref} className="overflow-x-auto">
        <svg ref={svgRef} className="w-full min-w-[700px]" role="img" aria-label="Project capability matrix" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* Composed section used inside a case study                           */
/* ------------------------------------------------------------------ */

export function ProjectVisuals({ project }: { project: Project }) {
  const scatter = priorityScatter(project.tables);
  return (
    <div className="grid gap-8">
      {scatter && <PriorityScatter items={scatter.items} />}
      <RiskDotPlot risks={project.risks} />
      <RoadmapChart roadmap={project.roadmap} />
      <ArchitectureFlow project={project} />
      <BusinessCaseBars project={project} />
      <DepthRadar project={project} />
      <RadialRoadmap roadmap={project.roadmap} />
      <ArchitectureTreemap project={project} />
    </div>
  );
}

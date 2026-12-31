import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Listing, Project } from "@/data/projects";
import { useMeasure } from "@/lib/viz";
import { VizFigure, VizLegend } from "./VizFigure";

const AXIS = "font-mono text-[10px] uppercase fill-current text-muted-foreground";
const LABEL = "font-mono text-[10px] fill-current text-foreground";

function truncate(text: string, maxPx: number, perChar = 6.1) {
  const max = Math.max(3, Math.floor(maxPx / perChar));
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/* ------------------------------------------------------------------ */
/* Radar / spider — depth profile of the engagement                    */
/* ------------------------------------------------------------------ */

export function DepthRadar({ project }: { project: Project }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;

    const dims = [
      { axis: "Discovery", value: project.discovery.length },
      { axis: "Objectives", value: project.objectives.length },
      { axis: "Architecture", value: project.architecture.layers.reduce((n, l) => n + l.items.length, 0) },
      { axis: "Delivery", value: project.roadmap.reduce((n, p) => n + p.items.length, 0) },
      { axis: "Risk & control", value: project.risks.length },
      { axis: "Measurement", value: project.metrics.reduce((n, m) => n + m.items.length, 0) },
      { axis: "Deliverables", value: project.deliverables.length },
    ];

    const size = Math.min(Math.max(width, 320), 520);
    const height = size;
    const cx = width / 2;
    const cy = height / 2;
    const radius = size / 2 - 96;
    const maxValue = Math.max(4, d3.max(dims, (d) => d.value) ?? 4);

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${cx},${cy})`);

    const angle = (i: number) => (i / dims.length) * 2 * Math.PI - Math.PI / 2;
    const r = d3.scaleLinear().domain([0, maxValue]).range([0, radius]);
    const rings = d3.ticks(0, maxValue, 4).filter((t) => t > 0);

    // grid: concentric rings + spokes
    g.selectAll("circle.ring")
      .data(rings)
      .join("circle")
      .attr("class", "ring fill-none stroke-border")
      .attr("stroke-dasharray", "2 3")
      .attr("r", (d) => r(d));

    g.selectAll("text.ring")
      .data(rings)
      .join("text")
      .attr("class", `ring ${AXIS}`)
      .attr("x", 4)
      .attr("y", (d) => -r(d) - 3)
      .text((d) => d);

    g.selectAll("line.spoke")
      .data(dims)
      .join("line")
      .attr("class", "spoke stroke-border")
      .attr("x2", (_d, i) => Math.cos(angle(i)) * radius)
      .attr("y2", (_d, i) => Math.sin(angle(i)) * radius);

    const line = d3
      .lineRadial<{ value: number }>()
      .angle((_d, i) => (i / dims.length) * 2 * Math.PI)
      .radius((d) => r(d.value))
      .curve(d3.curveLinearClosed);

    g.append("path")
      .attr("d", line(dims) as string)
      .attr("class", "fill-primary stroke-ink")
      .attr("fill-opacity", 0.28)
      .attr("stroke-width", 2);

    g.selectAll("circle.pt")
      .data(dims)
      .join("circle")
      .attr("class", "pt fill-primary stroke-ink")
      .attr("stroke-width", 2)
      .attr("r", 4)
      .attr("cx", (d, i) => Math.cos(angle(i)) * r(d.value))
      .attr("cy", (d, i) => Math.sin(angle(i)) * r(d.value))
      .append("title")
      .text((d) => `${d.axis}: ${d.value} documented items`);

    g.selectAll("text.axis")
      .data(dims)
      .join("text")
      .attr("class", `axis ${LABEL}`)
      .attr("x", (_d, i) => Math.cos(angle(i)) * (radius + 16))
      .attr("y", (_d, i) => Math.sin(angle(i)) * (radius + 16) + 3.5)
      .attr("text-anchor", (_d, i) => {
        const c = Math.cos(angle(i));
        return c > 0.2 ? "start" : c < -0.2 ? "end" : "middle";
      })
      .text((d) => `${d.axis} ${d.value}`);
  }, [project, width]);

  return (
    <VizFigure
      number="V6"
      title="Engagement depth profile — radar"
      legend={<VizLegend items={[{ label: "Documented items", className: "bg-primary" }]} />}
      spec={{
        what: "One item (this project) with seven quantitative attributes: the number of documented artefacts per workstream.",
        why: "Summarise the shape of the engagement and compare workstreams — which parts are deep and which are thin.",
        how: "Radar/star plot: line and point marks, angle channel for the attribute key, radial distance for magnitude.",
      }}
    >
      <div ref={ref} className="mx-auto max-w-[560px]">
        <svg ref={svgRef} role="img" aria-label="Engagement depth radar chart" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* Circular barplot — roadmap workload by phase                        */
/* ------------------------------------------------------------------ */

export function RadialRoadmap({ roadmap }: { roadmap: Project["roadmap"] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;

    const data = roadmap.map((p, i) => ({
      phase: p.phase,
      timeframe: p.timeframe,
      value: p.items.length,
      order: i,
    }));

    const size = Math.min(Math.max(width, 320), 540);
    const height = size;
    const inner = size * 0.16;
    const outer = size / 2 - 70;
    const maxValue = d3.max(data, (d) => d.value) ?? 1;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);

    const x = d3
      .scaleBand<string>()
      .domain(data.map((d) => d.phase))
      .range([0, 2 * Math.PI])
      .padding(0.12);
    const y = d3.scaleRadial().domain([0, maxValue]).range([inner, outer]);

    g.selectAll("circle.ring")
      .data(d3.ticks(0, maxValue, 3).filter((t) => t > 0))
      .join("circle")
      .attr("class", "ring fill-none stroke-border")
      .attr("stroke-dasharray", "2 3")
      .attr("r", (d) => y(d));

    const arc = d3
      .arc<(typeof data)[number]>()
      .innerRadius(inner)
      .outerRadius((d) => y(d.value))
      .startAngle((d) => x(d.phase) ?? 0)
      .endAngle((d) => (x(d.phase) ?? 0) + x.bandwidth())
      .padAngle(0.02);

    g.selectAll("path.bar")
      .data(data)
      .join("path")
      .attr("class", (d) => `bar stroke-ink ${d.order % 2 === 0 ? "fill-primary" : "fill-surface"}`)
      .attr("stroke-width", 2)
      .attr("d", (d) => arc(d) as string)
      .append("title")
      .text((d) => `${d.phase} · ${d.timeframe} · ${d.value} workstream items`);

    g.selectAll("g.lab")
      .data(data)
      .join("g")
      .attr("class", "lab")
      .attr("transform", (d) => {
        const a = ((x(d.phase) ?? 0) + x.bandwidth() / 2) * (180 / Math.PI) - 90;
        return `rotate(${a}) translate(${y(d.value) + 10},0)`;
      })
      .append("text")
      .attr("class", LABEL)
      .attr("transform", (d) => {
        const a = ((x(d.phase) ?? 0) + x.bandwidth() / 2) * (180 / Math.PI) - 90;
        return a > 90 || a < -90 ? "rotate(180)" : null;
      })
      .attr("text-anchor", (d) => {
        const a = ((x(d.phase) ?? 0) + x.bandwidth() / 2) * (180 / Math.PI) - 90;
        return a > 90 || a < -90 ? "end" : "start";
      })
      .attr("y", 3.5)
      .text((d) => `${d.phase} · ${d.timeframe}`);

    g.append("text")
      .attr("class", AXIS)
      .attr("text-anchor", "middle")
      .attr("y", 4)
      .text(`${d3.sum(data, (d) => d.value)} items`);
  }, [roadmap, width]);

  return (
    <VizFigure
      number="V7"
      title="Roadmap workload — circular barplot"
      legend={<VizLegend items={[{ label: "Workstream items", className: "bg-primary" }]} />}
      spec={{
        what: "Items are roadmap phases with one ordered key (sequence) and one quantitative attribute (workstream items).",
        why: "Compare how much work each phase carries and see the cycle of delivery as a whole.",
        how: "Circular barplot: arc marks, angle for the ordered phase key, radial length for magnitude.",
      }}
    >
      <div ref={ref} className="mx-auto max-w-[560px]">
        <svg ref={svgRef} role="img" aria-label="Circular roadmap workload chart" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* Treemap — architecture composition                                  */
/* ------------------------------------------------------------------ */

export function ArchitectureTreemap({ project }: { project: Project }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current) return;
    const height = Math.max(280, Math.min(420, width * 0.5));

    const root = d3
      .hierarchy<{ name: string; children?: { name: string; value?: number }[]; value?: number }>({
        name: project.cardTitle,
        children: project.architecture.layers.map((l) => ({
          name: l.name,
          children: l.items.map((i) => ({ name: i, value: 1 })),
        })),
      })
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    d3.treemap<never>().size([width, height]).paddingOuter(2).paddingTop(22).paddingInner(3).round(true)(
      root as never,
    );

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();

    const layer = svg
      .selectAll("g.layer")
      .data(root.children ?? [])
      .join("g")
      .attr("class", "layer");

    layer
      .append("rect")
      .attr("class", "fill-surface stroke-ink")
      .attr("stroke-width", 2)
      .attr("x", (d) => (d as never as { x0: number }).x0)
      .attr("y", (d) => (d as never as { y0: number }).y0)
      .attr("width", (d) => (d as never as { x0: number; x1: number }).x1 - (d as never as { x0: number }).x0)
      .attr("height", (d) => (d as never as { y0: number; y1: number }).y1 - (d as never as { y0: number }).y0);

    layer
      .append("text")
      .attr("class", "font-display text-[11px] font-extrabold uppercase fill-current text-foreground")
      .attr("x", (d) => (d as never as { x0: number }).x0 + 6)
      .attr("y", (d) => (d as never as { y0: number }).y0 + 15)
      .text((d) => {
        const w = (d as never as { x0: number; x1: number }).x1 - (d as never as { x0: number }).x0;
        return truncate(d.data.name, w - 14, 8.2);
      });

    const leaf = svg
      .selectAll("g.leaf")
      .data(root.leaves())
      .join("g")
      .attr("class", "leaf")
      .attr(
        "transform",
        (d) => `translate(${(d as never as { x0: number }).x0},${(d as never as { y0: number }).y0})`,
      );

    leaf
      .append("rect")
      .attr("class", "fill-primary stroke-ink")
      .attr("stroke-width", 1.5)
      .attr("fill-opacity", 0.85)
      .attr("width", (d) => (d as never as { x0: number; x1: number }).x1 - (d as never as { x0: number }).x0)
      .attr("height", (d) => (d as never as { y0: number; y1: number }).y1 - (d as never as { y0: number }).y0)
      .append("title")
      .text((d) => `${d.parent?.data.name} → ${d.data.name}`);

    leaf
      .append("text")
      .attr("class", LABEL)
      .attr("x", 5)
      .attr("y", 13)
      .text((d) => {
        const w = (d as never as { x0: number; x1: number }).x1 - (d as never as { x0: number }).x0;
        const h = (d as never as { y0: number; y1: number }).y1 - (d as never as { y0: number }).y0;
        return h < 18 ? "" : truncate(d.data.name, w - 10);
      });
  }, [project, width]);

  return (
    <VizFigure
      number="V8"
      title="Architecture composition — treemap"
      legend={<VizLegend items={[{ label: "Component", className: "bg-primary" }, { label: "Layer", className: "bg-surface" }]} />}
      spec={{
        what: "A hierarchy: architecture layers containing components, each component counting as one unit.",
        why: "See where the system's weight sits — which layers hold the most moving parts.",
        how: "Treemap: containment for the hierarchy, area marks sized by component count, nested rectangles for layers.",
      }}
    >
      <div ref={ref}>
        <svg ref={svgRef} role="img" aria-label="Architecture treemap" />
      </div>
    </VizFigure>
  );
}

/* ------------------------------------------------------------------ */
/* Chord — projects x capabilities across the portfolio                */
/* ------------------------------------------------------------------ */

export function CapabilityChord({ projects }: { projects: Listing[] }) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!width || !svgRef.current || projects.length === 0) return;

    const caps = Array.from(new Set(projects.flatMap((p) => p.categories))).sort();
    const names = [...projects.map((p) => p.cardTitle), ...caps];
    const n = names.length;
    const matrix = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    projects.forEach((p, i) => {
      p.categories.forEach((c) => {
        const j = projects.length + caps.indexOf(c);
        matrix[i]![j] = 1;
        matrix[j]![i] = 1;
      });
    });

    const size = Math.min(Math.max(width, 520), 620);
    const height = size;
    const outer = size / 2 - 130;
    const inner = outer - 12;

    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${size} ${height}`);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${size / 2},${height / 2})`);

    const chords = d3.chord().padAngle(0.05).sortSubgroups(d3.descending)(matrix);
    const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
    const ribbon = d3.ribbon().radius(inner) as unknown as (d: d3.Chord) => string;

    g.selectAll("path.grp")
      .data(chords.groups)
      .join("path")
      .attr("class", (d) => `grp stroke-ink ${d.index < projects.length ? "fill-ink" : "fill-primary"}`)
      .attr("stroke-width", 1.5)
      .attr("d", (d) => arc(d) as string)
      .append("title")
      .text((d) => names[d.index] ?? "");

    g.selectAll("path.rib")
      .data(chords)
      .join("path")
      .attr("class", "rib fill-primary stroke-ink")
      .attr("fill-opacity", 0.35)
      .attr("stroke-width", 1)
      .attr("d", (d) => ribbon(d))
      .on("mouseenter", function () {
        d3.select(this).attr("fill-opacity", 0.85);
      })
      .on("mouseleave", function () {
        d3.select(this).attr("fill-opacity", 0.35);
      })
      .append("title")
      .text((d) => `${names[d.source.index]} ↔ ${names[d.target.index]}`);

    g.selectAll("g.lab")
      .data(chords.groups)
      .join("g")
      .attr("class", "lab")
      .attr("transform", (d) => {
        const a = (((d.startAngle + d.endAngle) / 2) * 180) / Math.PI - 90;
        return `rotate(${a}) translate(${outer + 8},0)`;
      })
      .append("text")
      .attr("class", LABEL)
      .attr("y", 3.5)
      .attr("transform", (d) => {
        const a = (d.startAngle + d.endAngle) / 2;
        return a > Math.PI ? "rotate(180)" : null;
      })
      .attr("text-anchor", (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? "end" : "start"))
      .text((d) => truncate(names[d.index] ?? "", 120));
  }, [projects, width]);

  return (
    <VizFigure
      number="V0b"
      title="Portfolio relations — chord diagram"
      legend={
        <VizLegend items={[{ label: "Project", className: "bg-ink" }, { label: "Capability", className: "bg-primary" }]} />
      }
      spec={{
        what: "A network: projects and capabilities as nodes, a link wherever a project applies a capability.",
        why: "Trace which capabilities connect the portfolio and which projects share the same practice.",
        how: "Chord diagram: arc marks around a circle for nodes, ribbon marks for links, position by angle.",
      }}
    >
      <div ref={ref} className="mx-auto max-w-[640px] overflow-x-auto">
        <svg ref={svgRef} className="w-full min-w-[520px]" role="img" aria-label="Portfolio chord diagram" />
      </div>
    </VizFigure>
  );
}

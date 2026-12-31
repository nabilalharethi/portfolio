import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, Calculator, ShieldCheck, FileSearch } from "lucide-react";
import { research } from "@/data/research";
import { PageHeader } from "@/components/site/primitives";

export const Route = createFileRoute("/demos/")({
  head: () => ({
    meta: [
      { title: "Live Demos | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Interactive experiments in AI evaluation, visualization, preference learning and human review.",
      },
      { property: "og:title", content: "Live demos | Nabil Al-Harethi" },
      {
        property: "og:description",
        content: "Explore the data and test an AI system in your browser.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: DemosIndex,
});

export const demos = [
  {
    to: "/demos/ai-readiness",
    icon: ClipboardCheck,
    title: "AI Readiness Assessment",
    caseSlug: "ai-readiness-audit-roadmap",
    text: "Score an organisation across five dimensions and get a maturity band plus a sequenced roadmap.",
  },
  {
    to: "/demos/document-review",
    icon: FileSearch,
    title: "Human-in-the-Loop Review Queue",
    caseSlug: "human-in-the-loop-document-review",
    text: "Work a live queue of extracted invoice fields, set the auto-approval threshold and watch throughput change.",
  },
  {
    to: "/demos/roi-calculator",
    icon: Calculator,
    title: "AI ROI Calculator",
    caseSlug: "ai-roi-calculator",
    text: "Model annual savings, payback period and three-year net value for an automation use case.",
  },
  {
    to: "/demos/governance",
    icon: ShieldCheck,
    title: "Responsible AI Governance Dashboard",
    caseSlug: "responsible-ai-governance-dashboard",
    text: "Monitor a model portfolio: risk tier, drift, compliance controls and open incidents.",
  },
] as const;

function DemosIndex() {
  return (
    <>
      <PageHeader
        eyebrow="Prototypes"
        title="Live demos"
        intro="Choose an experiment and try it in your browser. The demos use recorded results, sample data or simulations."
      />
      <div className="container-page grid gap-5 py-14 md:grid-cols-2 md:py-20">
        {research
          .filter((p) => p.demo)
          .map((p) => (
            <article
              key={p.slug}
              className="rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/60"
            >
              <p className="eyebrow">{p.tags.join(" · ")}</p>
              <h2 className="mt-5 text-lg font-bold tracking-tight">{p.cardTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
              <div className="mt-5 flex flex-wrap gap-6 text-sm font-semibold">
                <a href={p.demo} className="text-primary hover:underline">
                  Open demo
                </a>
                <Link to="/projects/$slug" params={{ slug: p.slug }} className="link-underline">
                  Case study
                </Link>
              </div>
            </article>
          ))}
        {demos.map((d) => (
          <Link
            key={d.to}
            to={d.to}
            className="group rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/60"
          >
            <d.icon className="size-6 text-primary" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-bold tracking-tight">{d.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.text}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Open demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

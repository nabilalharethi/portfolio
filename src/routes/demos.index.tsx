import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, Calculator, ShieldCheck, FileSearch } from "lucide-react";
import { PageHeader } from "@/components/site/primitives";

export const Route = createFileRoute("/demos/")({
  head: () => ({
    meta: [
      { title: "Live Demos | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Four working prototypes: an AI readiness assessment, a human-in-the-loop review queue, an AI ROI calculator and a responsible AI governance dashboard.",
      },
      { property: "og:title", content: "Live Demos — AI strategy tools you can try" },
      {
        property: "og:description",
        content:
          "Interactive prototypes of the four portfolio projects: readiness scoring, review queue, ROI model and governance dashboard.",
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
        intro="Each portfolio case study has a working prototype. They run entirely in your browser with realistic sample data — no sign-up, nothing to install."
      />
      <div className="container-page grid gap-5 py-14 md:grid-cols-2 md:py-20">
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

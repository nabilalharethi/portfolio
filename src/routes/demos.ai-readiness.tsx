import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { DemoShell, Panel, Stat, Bar } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { sources } from "@/data/sources";

export const Route = createFileRoute("/demos/ai-readiness")({
  head: () => ({
    meta: [
      { title: "AI Readiness Assessment Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Interactive AI readiness assessment: score strategy, data, technology, people and governance to get a maturity band and a sequenced 12-month roadmap.",
      },
      { property: "og:title", content: "AI Readiness Assessment — interactive demo" },
      {
        property: "og:description",
        content:
          "Score five readiness dimensions and see the maturity band, weakest links and recommended roadmap.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ReadinessDemo,
});

type Dimension = {
  key: string;
  name: string;
  weight: number;
  question: string;
  levels: string[];
  actions: string[];
};

const dimensions: Dimension[] = [
  {
    key: "strategy",
    name: "Strategy & value case",
    weight: 0.25,
    question: "How clearly are AI initiatives tied to measurable business outcomes?",
    levels: [
      "No stated ambition; ideas appear ad hoc",
      "Ambition exists but no prioritised use cases",
      "Prioritised backlog with rough value estimates",
      "Business cases owned and tracked by the business",
      "Portfolio managed against realised value",
    ],
    actions: [
      "Run a use-case discovery workshop and score 10-15 candidates on value and feasibility",
      "Write business cases for the top three with explicit assumptions",
    ],
  },
  {
    key: "data",
    name: "Data foundation",
    weight: 0.25,
    question: "How accessible, documented and trustworthy is the data these use cases need?",
    levels: [
      "Data trapped in systems, no ownership",
      "Extractable with manual effort, quality unknown",
      "Key sources documented with named owners",
      "Governed pipelines with quality monitoring",
      "Reusable, versioned data products",
    ],
    actions: [
      "Map the data required by the top use cases and name an owner per source",
      "Set up quality checks on the three most critical fields before modelling",
    ],
  },
  {
    key: "technology",
    name: "Technology & integration",
    weight: 0.2,
    question: "Can you deploy, integrate and monitor a model in production today?",
    levels: [
      "No platform; experiments on laptops",
      "Cloud access, manual deployment",
      "Shared environment with basic CI/CD",
      "Standard deployment and monitoring pattern",
      "Self-service platform with guardrails",
    ],
    actions: [
      "Pick one reference architecture and deploy a thin end-to-end slice",
      "Add logging and monitoring before scaling the number of use cases",
    ],
  },
  {
    key: "people",
    name: "People & ways of working",
    weight: 0.15,
    question: "Do teams have the skills, time and process to adopt AI in daily work?",
    levels: [
      "No dedicated skills or time",
      "Individual enthusiasts, no mandate",
      "Cross-functional team formed for pilots",
      "Product teams with clear ownership",
      "AI capability embedded across the business",
    ],
    actions: [
      "Form one cross-functional team with a business owner, an engineer and a domain expert",
      "Plan adoption and training as part of delivery, not after it",
    ],
  },
  {
    key: "governance",
    name: "Governance & risk",
    weight: 0.15,
    question: "Are risk, compliance and human oversight defined before deployment?",
    levels: [
      "Nothing defined",
      "Ad hoc legal review per project",
      "Risk classification and review checklist in use",
      "Approval gates, oversight and audit trail in place",
      "Continuous monitoring against a governance framework",
    ],
    actions: [
      "Classify each use case by risk and define required human oversight",
      "Introduce a lightweight approval gate before any production release",
    ],
  },
];

const bands = [
  { min: 0, label: "Exploring", note: "Focus on one narrow pilot with clear value before scaling." },
  { min: 40, label: "Building", note: "Foundations are forming — close the weakest dimension first." },
  { min: 60, label: "Scaling", note: "Standardise delivery so use cases stop being one-offs." },
  { min: 80, label: "Optimising", note: "Manage a portfolio and measure realised value." },
];

function ReadinessDemo() {
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(dimensions.map((d) => [d.key, 2])),
  );

  const total = useMemo(
    () =>
      Math.round(
        dimensions.reduce((sum, d) => sum + ((scores[d.key] ?? 1) - 1) / 4 * d.weight * 100, 0),
      ),
    [scores],
  );

  const band = [...bands].reverse().find((b) => total >= b.min)!;
  const weakest = [...dimensions].sort(
    (a, b) => (scores[a.key] ?? 1) - (scores[b.key] ?? 1) || b.weight - a.weight,
  );

  return (
    <DemoShell
      title="AI Readiness Assessment"
      caseSlug="ai-readiness-audit-roadmap"
      intro="Rate the organisation on five weighted dimensions. The score, maturity band and recommended roadmap update as you move the sliders."
      >
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          {dimensions.map((d) => {
            const value = scores[d.key] ?? 1;
            return (
              <Panel key={d.key}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold tracking-tight">{d.name}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    weight {Math.round(d.weight * 100)}%
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{d.question}</p>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={value}
                  aria-label={d.name}
                  onChange={(e) => setScores((s) => ({ ...s, [d.key]: Number(e.target.value) }))}
                  className="mt-5 w-full accent-[var(--primary)]"
                />
                <div className="mt-2 flex items-center justify-between gap-4">
                  <p className="text-sm font-medium">
                    Level {value} — {d.levels[value - 1]}
                  </p>
                </div>
              </Panel>
            );
          })}
        </div>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Readiness score">
            <Stat label="Weighted score" value={`${total} / 100`} hint={`Band: ${band.label}`} />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{band.note}</p>
            <div className="mt-5 space-y-3">
              {dimensions.map((d) => (
                <div key={d.key}>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{d.name}</span>
                    <span className="font-mono">{scores[d.key]}/5</span>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={((scores[d.key] ?? 1) - 1) / 4 * 100} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Recommended next steps" description="Sequenced from your weakest dimension.">
            <ol className="space-y-4">
              {weakest.slice(0, 3).map((d, i) => (
                <li key={d.key} className="border-l-2 border-primary/40 pl-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                    Phase {i + 1} · {["0-3 months", "3-6 months", "6-12 months"][i]}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{d.name}</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                    {d.actions.map((a) => (
                      <li key={a}>— {a}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
      <Sources items={sources["readiness"]!} />
    </DemoShell>
  );
}

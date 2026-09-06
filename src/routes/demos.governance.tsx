import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { DemoShell, Panel, Stat, Bar } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { sources } from "@/data/sources";

export const Route = createFileRoute("/demos/governance")({
  head: () => ({
    meta: [
      { title: "Responsible AI Governance Dashboard Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Interactive governance dashboard for a model portfolio: risk tiers, drift, required controls, human oversight and open incidents in one view.",
      },
      { property: "og:title", content: "Responsible AI Governance Dashboard — interactive demo" },
      {
        property: "og:description",
        content:
          "Filter a model portfolio by risk tier and see controls, drift and incidents that decide whether a model stays in production.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: GovernanceDemo,
});

type Model = {
  id: string;
  name: string;
  owner: string;
  useCase: string;
  tier: "High" | "Limited" | "Minimal";
  drift: number;
  oversight: string;
  lastReview: string;
  register: string;
  controls: { name: string; done: boolean }[];
  incidents: { date: string; text: string; open: boolean }[];
};

const models: Model[] = [
  {
    id: "36585638",
    name: "Re-examining benefit recipients",
    owner: "Municipality of Rotterdam",
    register: "https://algoritmes.overheid.nl/en/algoritme/36585638",
    useCase: "Selected social welfare recipients for re-examination of their benefit entitlement",
    tier: "High",
    drift: 0.38,
    oversight: "Case worker investigates; the model only selects who is looked at",
    lastReview: "Independent audit published 2023",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Independent external audit published", done: true },
      { name: "Bias testing across protected groups", done: true },
      { name: "Selection criteria judged proportionate", done: false },
      { name: "Model withdrawn pending redesign", done: true },
    ],
    incidents: [
      {
        date: "2023",
        text: "Algorithm Audit found the profiling criteria risked treating selection as suspicion; use was halted.",
        open: false,
      },
    ],
  },
  {
    id: "95794697",
    name: "Smart Check — income support (Slimme check)",
    owner: "Municipality of Amsterdam",
    register: "https://algoritmes.overheid.nl/nl/algoritme/95794697",
    useCase: "Flagged income support applications as worth further investigation",
    tier: "High",
    drift: 0.29,
    oversight: "Employee decides; the model advises only",
    lastReview: "Register entry updated 10 September 2025 — status: out of use",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "DPIA, IAMA and ethics assessment completed", done: true },
      { name: "Bias testing across protected groups", done: true },
      { name: "Fairness sustained in live operation", done: false },
      { name: "Model card published", done: true },
    ],
    incidents: [
      {
        date: "2025-06-11",
        text: "MIT Technology Review, Lighthouse Reports and Trouw documented that bias fixes in testing did not hold in production; the pilot was stopped.",
        open: false,
      },
    ],
  },
  {
    id: "98945854",
    name: "Dynamic waste collection",
    owner: "Municipality of Utrecht",
    register: "https://algoritmes.overheid.nl/en/algoritme/98945854",
    useCase: "Plans waste collection routes from container fill-level data",
    tier: "Minimal",
    drift: 0.07,
    oversight: "Planners review and can override the route proposal",
    lastReview: "Register entry maintained by the municipality",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "No personal data used in the decision", done: true },
      { name: "Human override possible", done: true },
      { name: "Performance monitored against actual collections", done: true },
      { name: "Model card published", done: true },
    ],
    incidents: [],
  },
  {
    id: "chatamsterdam",
    name: "ChatAmsterdam",
    owner: "Municipality of Amsterdam",
    register: "https://algoritmes.overheid.nl/en/algoritme",
    useCase: "Language-model assistant answering resident questions about municipal services",
    tier: "Limited",
    drift: 0.19,
    oversight: "Transparency duty: residents are told they are talking to an AI system",
    lastReview: "Among the most recently updated register entries",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Users informed they interact with AI (AI Act transparency)", done: true },
      { name: "Sources of answers documented", done: true },
      { name: "Personal data handling reviewed", done: true },
      { name: "Answer quality monitored in production", done: false },
    ],
    incidents: [],
  },
  {
    id: "kvk-invoerhulp",
    name: "Invoerhulp Bedrijfsactiviteiten (LLM)",
    owner: "Netherlands Chamber of Commerce (KvK)",
    register: "https://algoritmes.overheid.nl/en/algoritme",
    useCase: "Suggests business activity codes from a free-text description during registration",
    tier: "Limited",
    drift: 0.14,
    oversight: "The registering entrepreneur confirms or changes the suggestion",
    lastReview: "Among the most recently updated register entries",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Suggestion always confirmed by a human", done: true },
      { name: "Classification accuracy monitored", done: false },
      { name: "Fallback to manual entry available", done: true },
      { name: "Model card published", done: true },
    ],
    incidents: [],
  },
];

const tiers = ["All", "High", "Limited", "Minimal"] as const;

const tierClass: Record<Model["tier"], string> = {
  High: "border-destructive/40 bg-destructive/5 text-foreground",
  Limited: "border-primary/40 bg-primary/5 text-foreground",
  Minimal: "border-border bg-surface text-muted-foreground",
};

function GovernanceDemo() {
  const [tier, setTier] = useState<(typeof tiers)[number]>("All");
  const [selected, setSelected] = useState<string>(models[0]!.id);

  const shown = tier === "All" ? models : models.filter((m) => m.tier === tier);
  const model = models.find((m) => m.id === selected)!;

  const portfolio = useMemo(() => {
    const controls = models.flatMap((m) => m.controls);
    const compliance = Math.round((controls.filter((c) => c.done).length / controls.length) * 100);
    const openIncidents = models.reduce(
      (n, m) => n + m.incidents.filter((i) => i.open).length,
      0,
    );
    const overdue = models.filter((m) => m.controls.some((c) => !c.done) && m.tier === "High").length;
    return { compliance, openIncidents, overdue };
  }, []);

  return (
    <DemoShell
      title="Responsible AI Governance Dashboard"
      caseSlug="responsible-ai-governance-dashboard"
      intro="Five real, publicly registered government AI systems from the Dutch national algorithm register, shown in one governance view: what each decides, who owns it, how it is supervised and what went wrong. Control status and drift are an illustrative governance layer applied to the public register data."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Control completion" value={`${portfolio.compliance}%`} hint="Across the whole portfolio" />
        <Stat label="Open incidents" value={`${portfolio.openIncidents}`} hint="Require an owner response" />
        <Stat label="High-risk gaps" value={`${portfolio.overdue}`} hint="High-tier models with missing controls" />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tiers.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTier(t)}
            className={`rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              tier === t ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-surface"
            }`}
          >
            {t === "All" ? "All models" : `${t} risk`}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Panel title={`Model register (${shown.length})`}>
          <ul className="space-y-3">
            {shown.map((m) => {
              const done = m.controls.filter((c) => c.done).length;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(m.id)}
                    className={`w-full rounded-lg border p-4 text-left transition-colors ${
                      selected === m.id ? "border-primary" : "border-border hover:bg-surface"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">
                        {m.name}{" "}
                        <span className="font-mono text-[11px] font-normal text-muted-foreground">
                          {m.id}
                        </span>
                      </p>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierClass[m.tier]}`}>
                        {m.tier} risk
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{m.useCase}</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          Controls {done}/{m.controls.length}
                        </p>
                        <div className="mt-1.5">
                          <Bar value={(done / m.controls.length) * 100} />
                        </div>
                      </div>
                      <div>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          Drift {Math.round(m.drift * 100)}%
                        </p>
                        <div className="mt-1.5">
                          <Bar value={m.drift * 100} />
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title={model.name} description={`Owned by ${model.owner} · last review ${model.lastReview}`}>
            <a
              href={model.register}
              target="_blank"
              rel="noreferrer noopener"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View the public register entry
            </a>
            <p className="mt-4 text-sm leading-relaxed">
              <span className="font-semibold">Human oversight: </span>
              {model.oversight}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {model.controls.map((c) => (
                <li key={c.name} className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      c.done ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {c.done ? "✓" : "!"}
                  </span>
                  <span className={c.done ? "" : "font-medium"}>{c.name}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Incidents">
            {model.incidents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No incidents recorded for this model.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {model.incidents.map((i) => (
                  <li key={i.date} className="rounded-lg border border-border p-3">
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {i.date} · {i.open ? "Open" : "Closed"}
                    </p>
                    <p className="mt-1">{i.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
      <Sources items={sources["governance"]!} />
    </DemoShell>
  );
}

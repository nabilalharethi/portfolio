import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { BubbleMatrix, Heatmap, LineChart } from "@/components/viz/AnalyticsCharts";
import { sources } from "@/data/sources";
import { downloadCsv } from "@/lib/download";
import {
  DRIFT_MONTHS,
  type Model,
  type Tier,
  categories,
  completion,
  driftAlerts,
  driftSeries,
  gapReport,
  heatmap,
  inherent,
  portfolio,
  residual,
  riskLabel,
  withOverrides,
} from "@/lib/governance/model";

export const Route = createFileRoute("/demos/governance")({
  head: () => ({
    meta: [
      { title: "Responsible AI Governance Dashboard Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Governance dashboard for a real model portfolio: risk matrix, controls heatmap, drift alerts, what-if control completion and an exportable gap report.",
      },
      { property: "og:title", content: "Responsible AI Governance Dashboard — risk matrix, drift alerts and gap report" },
      {
        property: "og:description",
        content: "See which model needs attention first, simulate closing a control, and export a remediation plan.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: GovernanceDemo,
});

type Tab = "register" | "matrix" | "controls" | "drift" | "gaps";
const tabs: { id: Tab; label: string }[] = [
  { id: "register", label: "Register" },
  { id: "matrix", label: "Risk matrix" },
  { id: "controls", label: "Controls heatmap" },
  { id: "drift", label: "Drift monitoring" },
  { id: "gaps", label: "Gap report" },
];

const tiers = ["All", "High", "Limited", "Minimal"] as const;

const tierClass: Record<Tier, string> = {
  High: "border-destructive/40 bg-destructive/5 text-foreground",
  Limited: "border-primary/40 bg-primary/5 text-foreground",
  Minimal: "border-border bg-surface text-muted-foreground",
};
const tierDot: Record<Tier, string> = { High: "fill-risk", Limited: "fill-primary", Minimal: "fill-muted-foreground" };
const lineColors = ["stroke-primary", "stroke-risk", "stroke-foreground", "stroke-success", "stroke-warning"];
const pct = (n: number) => `${Math.round(n * 100)}%`;

function GovernanceDemo() {
  const [tier, setTier] = useState<(typeof tiers)[number]>("All");
  const [tab, setTab] = useState<Tab>("register");
  const [selected, setSelected] = useState("36585638");
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [threshold, setThreshold] = useState(0.25);
  const [busy, setBusy] = useState(false);

  const models = useMemo(() => withOverrides(overrides), [overrides]);
  const base = useMemo(() => portfolio(withOverrides({})), []);
  const p = useMemo(() => portfolio(models), [models]);
  const shown = tier === "All" ? models : models.filter((m) => m.tier === tier);
  const model = models.find((m) => m.id === selected) ?? models[0]!;
  const changes = Object.keys(overrides).length;

  const toggle = (m: Model, control: string) => {
    const key = `${m.id}|${control}`;
    const current = m.controls.find((c) => c.name === control)!.done;
    const original = withOverrides({}).find((x) => x.id === m.id)!.controls.find((c) => c.name === control)!.done;
    setOverrides((o) => {
      const next = { ...o };
      if (!current === original) delete next[key];
      else next[key] = !current;
      return next;
    });
  };

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { buildGovernancePdf } = await import("@/lib/governance/pdf");
      buildGovernancePdf(shown, threshold);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DemoShell
      title="Responsible AI Governance Dashboard"
      caseSlug="responsible-ai-governance-dashboard"
      intro="Five real, publicly registered government AI systems from the Dutch national algorithm register, in one governance view. Rank them by residual risk, see which control themes are weak, watch drift against an alert threshold, then tick a missing control to see how the portfolio risk changes. Control status and drift are an illustrative governance layer on the public register data."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Control completion" value={pct(p.compliance)} hint={changes ? `${pct(base.compliance)} before your changes` : "Across the whole portfolio"} />
        <Stat label="Average residual risk" value={`${Math.round(p.avgResidual)} / 100`} hint={changes ? `${Math.round(base.avgResidual)} before your changes` : riskLabel(p.avgResidual)} />
        <Stat label="High-risk gaps" value={`${p.highGaps}`} hint="High-tier models with missing controls" />
        <Stat label="Open incidents" value={`${p.openIncidents}`} hint="Require an owner response" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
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
        {changes > 0 ? (
          <button
            type="button"
            onClick={() => setOverrides({})}
            className="ml-auto inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-1.5 text-sm font-medium hover:bg-surface"
          >
            <RotateCcw className="size-4" />
            Undo {changes} what-if change{changes === 1 ? "" : "s"}
          </button>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Views">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
              tab === t.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "register" && <RegisterTab shown={shown} model={model} selected={selected} setSelected={setSelected} toggle={toggle} />}
        {tab === "matrix" && <MatrixTab shown={shown} selected={selected} setSelected={setSelected} />}
        {tab === "controls" && <ControlsTab shown={shown} />}
        {tab === "drift" && <DriftTab shown={shown} threshold={threshold} setThreshold={setThreshold} />}
        {tab === "gaps" && <GapsTab models={shown} exportPdf={exportPdf} busy={busy} />}
      </div>

      <Sources items={sources["governance"]!} />
    </DemoShell>
  );
}

function RegisterTab({
  shown,
  model,
  selected,
  setSelected,
  toggle,
}: {
  shown: Model[];
  model: Model;
  selected: string;
  setSelected: (id: string) => void;
  toggle: (m: Model, control: string) => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <Panel title={`Model register (${shown.length})`}>
        <ul className="space-y-3">
          {shown.map((m) => {
            const done = m.controls.filter((c) => c.done).length;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setSelected(m.id)}
                  className={`w-full rounded-lg border p-4 text-left transition-colors ${selected === m.id ? "border-primary" : "border-border hover:bg-surface"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {m.name} <span className="font-mono text-[11px] font-normal text-muted-foreground">{m.id}</span>
                    </p>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierClass[m.tier]}`}>{m.tier} risk</span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{m.useCase}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Controls {done}/{m.controls.length}
                      </p>
                      <div className="mt-1.5">
                        <Bar value={(done / m.controls.length) * 100} />
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] text-muted-foreground">Drift {pct(m.drift)}</p>
                      <div className="mt-1.5">
                        <Bar value={m.drift * 100} />
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Residual risk {Math.round(residual(m))} · {riskLabel(residual(m))}
                      </p>
                      <div className="mt-1.5">
                        <Bar value={residual(m)} />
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
          <a href={model.register} target="_blank" rel="noreferrer noopener" className="text-sm font-semibold text-primary hover:underline">
            View the public register entry
          </a>
          <p className="mt-4 text-sm leading-relaxed">
            <span className="font-semibold">Human oversight: </span>
            {model.oversight}
          </p>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">What if? Click a control to flip it</p>
          <ul className="mt-2 space-y-2 text-sm">
            {model.controls.map((c) => (
              <li key={c.name}>
                <button type="button" onClick={() => toggle(model, c.name)} className="flex w-full items-start gap-2.5 rounded-md p-1.5 text-left hover:bg-surface">
                  <span
                    className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      c.done ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {c.done ? "✓" : "!"}
                  </span>
                  <span className={c.done ? "" : "font-medium"}>{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            Residual risk: <span className="font-semibold text-foreground">{Math.round(residual(model))} / 100</span> ({riskLabel(residual(model))})
          </p>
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
  );
}

function MatrixTab({ shown, selected, setSelected }: { shown: Model[]; selected: string; setSelected: (id: string) => void }) {
  const ranking = [...shown].sort((a, b) => residual(b) - residual(a));
  const points = shown.map((m) => ({
    id: m.id,
    label: m.short,
    x: completion(m) * 100,
    y: inherent[m.tier],
    r: 7 + m.drift * 26,
    className: tierDot[m.tier],
  }));
  return (
    <div className="space-y-5">
      <Panel
        title="Risk matrix"
        description="Inherent risk (from the register tier) against how many controls are in place. Bubble size is drift. The top-left corner is where to act first."
      >
        <BubbleMatrix points={points} selected={selected} onSelect={setSelected} />
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
          {(["High", "Limited", "Minimal"] as Tier[]).map((t) => (
            <li key={t} className="flex items-center gap-2">
              <svg width="10" height="10" aria-hidden="true">
                <circle cx="5" cy="5" r="5" className={tierDot[t]} />
              </svg>
              {t} risk
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">Models with identical scores are nudged apart sideways so their labels stay readable; the table below has the exact figures.</p>
      </Panel>
      <Panel title="Ranked by residual risk" description="Residual risk = inherent risk reduced by the controls in place and raised by drift.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-4 font-medium">#</th>
                <th className="py-2 pr-4 font-medium">Model</th>
                <th className="py-2 pr-4 font-medium">Tier</th>
                <th className="py-2 pr-4 text-right font-medium">Controls</th>
                <th className="py-2 pr-4 text-right font-medium">Drift</th>
                <th className="py-2 text-right font-medium">Residual</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((m, i) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4 font-mono text-xs text-muted-foreground">{i + 1}</td>
                  <td className="py-2.5 pr-4 font-medium">{m.short}</td>
                  <td className="py-2.5 pr-4">{m.tier}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{pct(completion(m))}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{pct(m.drift)}</td>
                  <td className={`py-2.5 text-right font-semibold tabular-nums ${residual(m) >= 40 ? "text-risk" : ""}`}>
                    {Math.round(residual(m))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function ControlsTab({ shown }: { shown: Model[] }) {
  const cells = heatmap(shown);
  const weakest = categories
    .map((c, j) => {
      const vals = cells.map((r) => r[j]).filter((v): v is number => v !== null);
      return { c, avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null };
    })
    .filter((x): x is { c: (typeof categories)[number]; avg: number } => x.avg !== null)
    .sort((a, b) => a.avg - b.avg)[0];
  return (
    <Panel
      title="Controls by governance theme"
      description="Every control is grouped into one of six themes. Red cells are themes where the model is missing what it needs; a dash means the register lists no control in that theme."
    >
      <Heatmap rows={shown.map((m) => m.short)} cols={[...categories]} cells={cells} caption="Controls in place by model and governance theme" />
      {weakest ? (
        <p className="mt-5 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed">
          Weakest theme across these models: <span className="font-semibold">{weakest.c}</span> ({pct(weakest.avg)} of controls in place). A portfolio-wide fix there usually closes more gaps than model-by-model work.
        </p>
      ) : null}
    </Panel>
  );
}

function DriftTab({ shown, threshold, setThreshold }: { shown: Model[]; threshold: number; setThreshold: (n: number) => void }) {
  const xs = Array.from({ length: DRIFT_MONTHS }, (_, i) => i - (DRIFT_MONTHS - 1));
  const rows = shown.map((m, i) => ({ m, s: driftSeries(m), a: null as ReturnType<typeof driftAlerts> | null, cls: lineColors[i % lineColors.length]! }));
  for (const r of rows) r.a = driftAlerts(r.s, threshold);
  return (
    <div className="space-y-5">
      <Panel
        title="Drift over the last 12 months"
        description="Drift is how far live behaviour has moved from the behaviour that was approved. Set the alert threshold and see which models would have raised an alarm. The monthly series are illustrative and end at each model's current drift."
      >
        <label className="mb-5 block max-w-sm">
          <span className="flex justify-between text-sm font-medium">
            Alert threshold
            <span className="font-mono text-xs">{pct(threshold)}</span>
          </span>
          <input
            type="range"
            min={5}
            max={50}
            step={1}
            value={Math.round(threshold * 100)}
            onChange={(e) => setThreshold(Number(e.target.value) / 100)}
            className="mt-2 w-full accent-[var(--primary)]"
          />
        </label>
        <LineChart
          label="Drift per model over 12 months"
          xs={xs}
          xTicks={[-11, -8, -5, -2, 0]}
          xFmt={(n) => (n === 0 ? "now" : `${n}m`)}
          yFmt={(n) => pct(n)}
          yLo={0}
          yHi={Math.max(0.5, ...rows.flatMap((r) => r.s)) + 0.05}
          hlines={[{ y: threshold, label: "alert threshold" }]}
          series={rows.map((r) => ({ label: r.m.short, ys: r.s, className: r.cls }))}
        />
      </Panel>
      <Panel title="Alert summary">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Model</th>
                <th className="py-2 pr-4 text-right font-medium">Months above</th>
                <th className="py-2 pr-4 text-right font-medium">First breach</th>
                <th className="py-2 text-right font-medium">Status now</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ m, a }) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{m.short}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{a!.months} / {DRIFT_MONTHS}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{a!.first === -1 ? "never" : `${DRIFT_MONTHS - 1 - a!.first} months ago`}</td>
                  <td className={`py-2.5 text-right font-semibold ${a!.now ? "text-risk" : "text-success"}`}>{a!.now ? "Alert" : "Within limit"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function GapsTab({ models, exportPdf, busy }: { models: Model[]; exportPdf: () => void; busy: boolean }) {
  const gaps = gapReport(models);
  const exportCsv = () =>
    downloadCsv("governance-gaps.csv", [
      ["severity", "model", "owner", "control", "theme", "action", "due"],
      ...gaps.map((g) => [g.severity, g.model.name, g.model.owner, g.control, g.category, g.action, g.due]),
    ]);
  return (
    <Panel
      title={`Remediation plan (${gaps.length} open gap${gaps.length === 1 ? "" : "s"})`}
      description="Each missing control becomes an action with a due date. Critical gaps sit on high-risk models and have 30 days, major 60, minor 90."
    >
      {gaps.length === 0 ? (
        <p className="text-sm text-muted-foreground">No open gaps for the models in view: every control is in place.</p>
      ) : (
        <ul className="space-y-3">
          {gaps.map((g) => (
            <li key={`${g.model.id}-${g.control}`} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">
                  <span className={g.severity === "Critical" ? "text-risk" : g.severity === "Major" ? "text-warning" : "text-muted-foreground"}>{g.severity}</span>
                  {" · "}
                  {g.model.short}: {g.control}
                </p>
                <span className="font-mono text-[11px] text-muted-foreground">due {g.due}</span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{g.category}.</span> {g.action}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportPdf}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          <Download className="size-4" />
          {busy ? "Building PDF…" : "Download gap report (PDF)"}
        </button>
        <button
          type="button"
          onClick={exportCsv}
          disabled={gaps.length === 0}
          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-surface disabled:opacity-50"
        >
          <FileSpreadsheet className="size-4" />
          Export CSV
        </button>
      </div>
    </Panel>
  );
}

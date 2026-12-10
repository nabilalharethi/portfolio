import { createFileRoute } from "@tanstack/react-router";
import { Check, Download, FileSpreadsheet, Pencil, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { LineChart } from "@/components/viz/AnalyticsCharts";
import { sources } from "@/data/sources";
import { downloadCsv } from "@/lib/download";
import {
  type AuditEntry,
  type Decision,
  type Econ,
  HOURS_PER_REVIEWER,
  baselineEcon,
  evaluateTau,
  minConfidence,
  population,
  queue,
  sweep,
} from "@/lib/review/model";
import { fmt } from "@/lib/roi/model";

export const Route = createFileRoute("/demos/document-review")({
  head: () => ({
    meta: [
      { title: "Human-in-the-Loop Review Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Find the cost-optimal auto-approval threshold for an AI document pipeline: throughput, errors, reviewer capacity and a downloadable policy brief, plus a hands-on review queue with an audit log.",
      },
      { property: "og:title", content: "Human-in-the-Loop Review — threshold optimiser and review queue" },
      {
        property: "og:description",
        content: "Trade straight-through processing against errors reaching the ledger, and see which threshold costs least.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ReviewDemo,
});

type Tab = "policy" | "queue" | "audit";
const tabs: { id: Tab; label: string }[] = [
  { id: "policy", label: "Policy simulator" },
  { id: "queue", label: "Hands-on queue" },
  { id: "audit", label: "Audit log" },
];

const pct = (n: number) => `${Math.round(n * 100)}%`;

type Field = { key: keyof Econ; label: string; suffix: string; step: number; scale?: number };
const fields: Field[] = [
  { key: "volume", label: "Documents per month", suffix: "docs", step: 500 },
  { key: "minutes", label: "Minutes per human review", suffix: "min", step: 0.5 },
  { key: "hourly", label: "Reviewer cost per hour", suffix: "SEK/h", step: 20 },
  { key: "errorCost", label: "Cost of one error in the ledger", suffix: "SEK", step: 100 },
  { key: "miss", label: "Errors a reviewer misses", suffix: "%", step: 1, scale: 100 },
  { key: "over", label: "Model over-confidence", suffix: "pts", step: 1, scale: 100 },
  { key: "reviewers", label: "Reviewers in the team", suffix: "people", step: 1 },
];

function ReviewDemo() {
  const [econ, setEcon] = useState<Econ>(baselineEcon);
  const [tau, setTau] = useState(0.9);
  const [seed] = useState(7);
  const [tab, setTab] = useState<Tab>("policy");
  const [log, setLog] = useState<AuditEntry[]>([]);
  const [busy, setBusy] = useState(false);

  const pop = useMemo(() => population(seed), [seed]);
  const s = useMemo(() => sweep(pop, econ), [pop, econ]);
  const cur = useMemo(() => evaluateTau(pop, tau, econ), [pop, tau, econ]);
  const saving = s.reviewAll.total - cur.total;

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { buildReviewPdf } = await import("@/lib/review/pdf");
      buildReviewPdf(econ, tau, seed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DemoShell
      title="Human-in-the-Loop Review Queue"
      caseSlug="human-in-the-loop-document-review"
      intro="Extraction is only half the product. The other half is deciding what a person must see. This demo finds the auto-approval threshold that costs least once reviewer time and the cost of mistakes are both counted, shows what your review team can absorb, and lets you work a real review queue with an audit trail. Records in the queue come from open document datasets (CORD, RVL-CDIP, FUNSD and the Thoughtworks benchmark)."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Panel
          title="Policy settings"
          description="The threshold is the policy. Everything else is the economics around it: change them and the best threshold moves."
        >
          <label className="block">
            <span className="flex justify-between text-sm font-medium">
              Auto-approval threshold
              <span className="font-mono text-xs">{Math.round(tau * 100)}%</span>
            </span>
            <input
              type="range"
              min={0.5}
              max={1}
              step={0.01}
              value={tau}
              aria-label="Auto-approval confidence threshold"
              onChange={(e) => setTau(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--primary)]"
            />
            <span className="mt-1 flex justify-between font-mono text-[11px] text-muted-foreground">
              <span>50% · approve almost all</span>
              <span>100% · review all</span>
            </span>
          </label>
          <button
            type="button"
            onClick={() => setTau(s.best.tau)}
            className="mt-4 inline-flex items-center gap-2 rounded-md border border-primary/50 bg-primary/10 px-3.5 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
          >
            <Sparkles className="size-4" />
            Apply the cost-optimal threshold ({Math.round(s.best.tau * 100)}%)
          </button>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm font-medium">{f.label}</span>
                <span className="mt-1 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step={f.step}
                    value={Math.round(econ[f.key] * (f.scale ?? 1) * 100) / 100}
                    onChange={(e) => setEcon((v) => ({ ...v, [f.key]: Math.max(0, Number(e.target.value)) / (f.scale ?? 1) }))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm tabular-nums outline-none focus:border-primary"
                  />
                  <span className="w-14 font-mono text-[11px] text-muted-foreground">{f.suffix}</span>
                </span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setEcon(baselineEcon)}
            className="mt-6 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
          >
            Reset economics
          </button>
        </Panel>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Monthly impact at this threshold">
            <div className="grid gap-3">
              <Stat label="Straight-through rate" value={pct(cur.stp)} hint="Share approved without a human" />
              <Stat label="Reviewer time" value={`${fmt(cur.hours)} h`} hint={`${pct(cur.utilisation)} of a ${econ.reviewers}-person team`} />
              <Stat label="Errors reaching the ledger" value={`${cur.errorsPer1000.toFixed(1)} per 1000`} hint={`${fmt(cur.errors, 1)} per month`} />
              <Stat
                label="Total monthly cost"
                value={`${fmt(cur.total)} SEK`}
                hint={saving >= 0 ? `${fmt(saving)} SEK less than reviewing everything` : `${fmt(-saving)} SEK more than reviewing everything`}
              />
            </div>
            <button
              type="button"
              onClick={exportPdf}
              disabled={busy}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Download className="size-4" />
              {busy ? "Building PDF…" : "Download policy brief (PDF)"}
            </button>
          </Panel>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="Views">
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
            {t.id === "audit" && log.length > 0 ? ` (${log.length})` : ""}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "policy" && <PolicyTab s={s} tau={tau} econ={econ} cur={cur} />}
        {tab === "queue" && <QueueTab tau={tau} log={log} setLog={setLog} />}
        {tab === "audit" && <AuditTab log={log} clear={() => setLog([])} />}
      </div>

      <Panel title="How the simulation works" className="mt-6">
        <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <li>
            <span className="font-semibold text-foreground">Population:</span> 4 000 synthetic documents with a realistic confidence
            spread (most confident, a long tail not) and 6% flagged by business rules, scaled to your monthly volume.
          </li>
          <li>
            <span className="font-semibold text-foreground">Errors:</span> the chance a document is wrong grows as confidence falls and as
            the model gets more over-confident. Reviewers fix errors except for the share they miss.
          </li>
          <li>
            <span className="font-semibold text-foreground">Cost:</span> review hours × reviewer cost, plus errors reaching the ledger ×
            cost per error. The cheapest threshold is where the next review costs more than the error it prevents.
          </li>
          <li>
            <span className="font-semibold text-foreground">Limits:</span> this illustrates the trade-off. Calibrate the confidence-to-error
            relationship on a labelled sample of your own documents before setting a production threshold.
          </li>
        </ul>
      </Panel>

      <Sources items={sources["documents"]!} />
    </DemoShell>
  );
}

function PolicyTab({
  s,
  tau,
  econ,
  cur,
}: {
  s: ReturnType<typeof sweep>;
  tau: number;
  econ: Econ;
  cur: ReturnType<typeof evaluateTau>;
}) {
  const xs = s.points.map((p) => p.tau);
  const need = Math.ceil(cur.hours / HOURS_PER_REVIEWER);
  const over = cur.utilisation > 1;
  const common = {
    xs,
    xFmt: (n: number) => `${Math.round(n * 100)}%`,
    xTicks: [0.5, 0.6, 0.7, 0.8, 0.9, 1],
    xLabel: "auto-approval threshold",
    markers: [
      { x: tau, label: "now" },
      { x: s.best.tau, label: "best", className: "stroke-primary" },
    ],
    height: 240,
  };
  return (
    <div className="space-y-5">
      <Panel
        title="Cost against threshold"
        description="Review cost falls as you approve more automatically; error cost rises. Their sum has a minimum, and that is the threshold to defend."
      >
        <LineChart
          {...common}
          label="Monthly cost against threshold"
          yFmt={(n) => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}k`)}
          series={[
            { label: "Review cost", ys: s.points.map((p) => p.reviewCost), className: "stroke-muted-foreground", dashed: true },
            { label: "Error cost", ys: s.points.map((p) => p.errorCost), className: "stroke-risk", dashed: true },
            { label: "Total", ys: s.points.map((p) => p.total), className: "stroke-primary" },
          ]}
        />
        <p className="mt-4 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed">
          Cheapest at <span className="font-semibold">{Math.round(s.best.tau * 100)}%</span>: {pct(s.best.stp)} straight through,{" "}
          {s.best.errorsPer1000.toFixed(1)} errors per 1000, {fmt(s.best.total)} SEK a month. Reviewing everything costs{" "}
          {fmt(s.reviewAll.total)} SEK; approving everything without a human costs about {fmt(s.noHumanCost)} SEK once errors are counted.
        </p>
      </Panel>

      <div className="grid gap-5 md:grid-cols-2">
        <Panel title="Straight-through rate">
          <LineChart
            {...common}
            label="Straight-through rate against threshold"
            yFmt={(n) => `${Math.round(n * 100)}%`}
            yLo={0}
            yHi={1}
            series={[{ label: "Straight-through", ys: s.points.map((p) => p.stp), className: "stroke-primary" }]}
          />
        </Panel>
        <Panel title="Errors reaching the ledger">
          <LineChart
            {...common}
            label="Errors per 1000 documents against threshold"
            yFmt={(n) => n.toFixed(1)}
            series={[{ label: "Errors per 1000", ys: s.points.map((p) => p.errorsPer1000), className: "stroke-risk" }]}
          />
        </Panel>
      </div>

      <Panel
        title="Can your team absorb it?"
        description={`Reviewing takes ${fmt(cur.hours)} hours a month at this threshold. A reviewer has about ${HOURS_PER_REVIEWER} productive hours.`}
      >
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">Team utilisation ({econ.reviewers} reviewers)</span>
          <span className={`font-mono text-xs ${over ? "text-risk" : "text-muted-foreground"}`}>{pct(cur.utilisation)}</span>
        </div>
        <div className="mt-2">
          <Bar value={Math.min(100, cur.utilisation * 100)} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {over
            ? `The queue grows every month: you need about ${need} reviewers, or a lower threshold, or fewer minutes per review.`
            : `Capacity is enough. Roughly ${need} reviewer${need === 1 ? "" : "s"} would do, leaving room for sampling automated decisions.`}
        </p>
      </Panel>
    </div>
  );
}

function QueueTab({
  tau,
  log,
  setLog,
}: {
  tau: number;
  log: AuditEntry[];
  setLog: (f: (l: AuditEntry[]) => AuditEntry[]) => void;
}) {
  const auto = queue.filter((d) => !d.flag && minConfidence(d) >= tau);
  const needsHuman = queue.filter((d) => d.flag || minConfidence(d) < tau);
  const decisions = useMemo(() => {
    const m: Record<string, Decision> = {};
    for (const e of [...log].reverse()) m[e.docId] = e.decision;
    return m;
  }, [log]);

  const decide = (docId: string, decision: Decision) => {
    const d = queue.find((x) => x.id === docId)!;
    setLog((l) => [
      {
        at: new Date().toLocaleTimeString("sv-SE"),
        docId,
        decision,
        threshold: tau,
        minConfidence: minConfidence(d),
        flag: d.flag ?? "",
      },
      ...l,
    ]);
  };

  return (
    <div className="space-y-5">
      <Panel
        title={`Human review queue (${needsHuman.length})`}
        description="Lowest-confidence field and any policy flag come first, so the reviewer decides in seconds. Every decision is written to the audit log."
      >
        <ul className="space-y-4">
          {needsHuman.map((d) => {
            const decision = decisions[d.id];
            return (
              <li key={d.id} className={`rounded-lg border p-4 ${decision ? "border-border bg-surface" : "border-border"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {d.id} · {d.vendor}
                  </p>
                  <span className="font-mono text-[11px] text-muted-foreground">lowest confidence {Math.round(minConfidence(d) * 100)}%</span>
                </div>
                {d.flag ? <p className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs">{d.flag}</p> : null}
                <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                  {d.fields.map((f) => (
                    <div key={f.name} className="flex items-baseline justify-between gap-3 rounded-md bg-surface px-3 py-2">
                      <div>
                        <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{f.name}</dt>
                        <dd className="text-sm font-medium tabular-nums">{f.value}</dd>
                      </div>
                      <span className={`font-mono text-[11px] ${f.confidence < tau ? "text-destructive" : "text-muted-foreground"}`}>
                        {Math.round(f.confidence * 100)}%
                      </span>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(
                    [
                      ["approved", "Approve", Check],
                      ["corrected", "Correct & approve", Pencil],
                      ["rejected", "Send back", X],
                    ] as const
                  ).map(([key, label, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => decide(d.id, key)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        decision === key ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-surface"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {label}
                    </button>
                  ))}
                  {decision ? (
                    <span className="self-center font-mono text-[11px] text-muted-foreground">logged with time, threshold and reason</span>
                  ) : null}
                </div>
              </li>
            );
          })}
          {needsHuman.length === 0 ? (
            <li className="text-sm text-muted-foreground">
              Nothing needs a human at this threshold, which is exactly when you should sample automated decisions to check the model still
              deserves the trust.
            </li>
          ) : null}
        </ul>
      </Panel>

      <Panel title={`Auto-approved (${auto.length})`} description="Posted straight through, fully logged and reversible.">
        <ul className="divide-y divide-border text-sm">
          {auto.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
              <span>
                {d.id} · {d.vendor}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">{Math.round(minConfidence(d) * 100)}%</span>
            </li>
          ))}
          {auto.length === 0 ? <li className="py-2 text-muted-foreground">Nothing clears this threshold, so every item costs review time.</li> : null}
        </ul>
      </Panel>
    </div>
  );
}

function AuditTab({ log, clear }: { log: AuditEntry[]; clear: () => void }) {
  const exportCsv = () =>
    downloadCsv("review-audit-log.csv", [
      ["time", "document", "decision", "threshold", "lowest_confidence", "policy_flag"],
      ...log.map((e) => [e.at, e.docId, e.decision, `${Math.round(e.threshold * 100)}%`, `${Math.round(e.minConfidence * 100)}%`, e.flag]),
    ]);
  return (
    <Panel
      title="Audit log"
      description="Who decided what, when, at which threshold and why it reached a person. This is what an auditor or the AI Act's record-keeping duty asks for."
    >
      {log.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No decisions yet. Approve, correct or send back an item in the Hands-on queue and it appears here.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Time</th>
                  <th className="py-2 pr-4 font-medium">Document</th>
                  <th className="py-2 pr-4 font-medium">Decision</th>
                  <th className="py-2 pr-4 text-right font-medium">Threshold</th>
                  <th className="py-2 text-right font-medium">Lowest conf.</th>
                </tr>
              </thead>
              <tbody>
                {log.map((e, i) => (
                  <tr key={`${e.docId}-${i}`} className="border-b border-border last:border-0">
                    <td className="py-2.5 pr-4 font-mono text-xs">{e.at}</td>
                    <td className="py-2.5 pr-4">{e.docId}</td>
                    <td className="py-2.5 pr-4 capitalize">{e.decision}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">{Math.round(e.threshold * 100)}%</td>
                    <td className="py-2.5 text-right tabular-nums">{Math.round(e.minConfidence * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
            >
              <FileSpreadsheet className="size-4" />
              Export CSV
            </button>
            <button type="button" onClick={clear} className="rounded-md px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground">
              Clear log
            </button>
          </div>
        </>
      )}
    </Panel>
  );
}

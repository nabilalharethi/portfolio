import { createFileRoute } from "@tanstack/react-router";
import { Download, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { LineChart, Radar, type RadarSeries } from "@/components/viz/AnalyticsCharts";
import { sources } from "@/data/sources";
import {
  type Scores,
  HORIZON,
  archetypes,
  bandOf,
  bands,
  defaultScores,
  defaultWeights,
  dimensions,
  firstMonthAtLeast,
  normalised,
  plan,
  score,
  trajectory,
  weightStability,
} from "@/lib/readiness/model";

export const Route = createFileRoute("/demos/ai-readiness")({
  head: () => ({
    meta: [
      { title: "AI Readiness Assessment Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Score five readiness dimensions, compare against a target and archetypes, generate a sequenced roadmap with a score trajectory, test how much the weights matter, and download a PDF report.",
      },
      { property: "og:title", content: "AI Readiness Assessment — gap analysis, roadmap and PDF report" },
      {
        property: "og:description",
        content: "Radar profile, prioritised gaps, a roadmap with parallel workstreams and a weight-robustness check.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ReadinessDemo,
});

type Tab = "profile" | "roadmap" | "robust";
const tabs: { id: Tab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "roadmap", label: "Roadmap" },
  { id: "robust", label: "Robustness" },
];

const teamColors = ["bg-primary", "bg-muted-foreground", "bg-warning"];

function ReadinessDemo() {
  const [scores, setScores] = useState<Scores>(defaultScores);
  const [weights, setWeights] = useState(defaultWeights);
  const [target, setTarget] = useState(4);
  const [teams, setTeams] = useState(2);
  const [tab, setTab] = useState<Tab>("profile");
  const [compare, setCompare] = useState("none");
  const [snapshot, setSnapshot] = useState<Scores | null>(null);
  const [busy, setBusy] = useState(false);

  const total = useMemo(() => score(scores, weights), [scores, weights]);
  const band = bandOf(total);
  const tasks = useMemo(() => plan(scores, target, teams, weights), [scores, target, teams, weights]);
  const traj = useMemo(() => trajectory(scores, tasks, weights), [scores, tasks, weights]);
  const goal = traj[traj.length - 1]!;
  const finishMonth = tasks.reduce((m, t) => Math.max(m, t.end), 0);
  const nw = normalised(weights);

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { buildReadinessPdf } = await import("@/lib/readiness/pdf");
      buildReadinessPdf(scores, weights, target, teams);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DemoShell
      title="AI Readiness Assessment"
      caseSlug="ai-readiness-audit-roadmap"
      intro="Rate the organisation on five weighted dimensions, then go beyond a score: see the gap to a target, a roadmap sequenced by value gained per month of effort, how the score climbs over 24 months, and whether the conclusion survives a different weighting. A PDF report is one click away."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-5">
          {dimensions.map((d) => {
            const value = scores[d.key] ?? 1;
            return (
              <Panel key={d.key}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold tracking-tight">{d.name}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">weight {Math.round(nw[d.key]! * 100)}%</span>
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
                <p className="mt-2 text-sm font-medium">
                  Level {value} — {d.levels[value - 1]}
                </p>
              </Panel>
            );
          })}

          <Panel title="Weights" description="Different organisations weigh the dimensions differently. Change them and watch the score and the Robustness tab respond.">
            <div className="grid gap-5 sm:grid-cols-2">
              {dimensions.map((d) => (
                <label key={d.key} className="block">
                  <span className="flex justify-between text-sm font-medium">
                    {d.short}
                    <span className="font-mono text-xs text-muted-foreground">{Math.round(nw[d.key]! * 100)}%</span>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={Math.round((weights[d.key] ?? 0) * 100)}
                    onChange={(e) => setWeights((w) => ({ ...w, [d.key]: Number(e.target.value) / 100 }))}
                    className="mt-2 w-full accent-[var(--primary)]"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setWeights(defaultWeights)}
              className="mt-5 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
            >
              Reset weights
            </button>
          </Panel>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Readiness score">
            <Stat label="Weighted score" value={`${Math.round(total)} / 100`} hint={`Band: ${band.label}`} />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{band.note}</p>
            <div className="mt-5 space-y-3">
              {dimensions.map((d) => (
                <div key={d.key}>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{d.name}</span>
                    <span className="font-mono">{scores[d.key]}/5</span>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={(((scores[d.key] ?? 1) - 1) / 4) * 100} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-3">
              <Stat label={`Target: level ${target} everywhere`} value={`${Math.round(goal)} / 100`} hint={`${Math.round(finishMonth)} months with ${teams} workstream${teams === 1 ? "" : "s"}`} />
            </div>
            <button
              type="button"
              onClick={exportPdf}
              disabled={busy}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Download className="size-4" />
              {busy ? "Building PDF…" : "Download report (PDF)"}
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
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "profile" && (
          <ProfileTab
            scores={scores}
            weights={weights}
            target={target}
            setTarget={setTarget}
            compare={compare}
            setCompare={setCompare}
            snapshot={snapshot}
            saveSnapshot={() => setSnapshot(scores)}
            tasks={tasks}
          />
        )}
        {tab === "roadmap" && <RoadmapTab tasks={tasks} traj={traj} teams={teams} setTeams={setTeams} target={target} />}
        {tab === "robust" && <RobustTab scores={scores} weights={weights} />}
      </div>

      <Sources items={sources["readiness"]!} />
    </DemoShell>
  );
}

function ProfileTab({
  scores,
  weights,
  target,
  setTarget,
  compare,
  setCompare,
  snapshot,
  saveSnapshot,
  tasks,
}: {
  scores: Scores;
  weights: Record<string, number>;
  target: number;
  setTarget: (n: number) => void;
  compare: string;
  setCompare: (s: string) => void;
  snapshot: Scores | null;
  saveSnapshot: () => void;
  tasks: ReturnType<typeof plan>;
}) {
  const axes = dimensions.map((d) => d.short);
  const cmp: Scores | null =
    compare === "snapshot" ? snapshot : (archetypes.find((a) => a.name === compare)?.scores ?? null);
  const series: RadarSeries[] = [
    { label: "Current", values: dimensions.map((d) => (scores[d.key] ?? 1) / 5), stroke: "stroke-primary", fill: "fill-primary/25" },
    { label: `Target (level ${target})`, values: dimensions.map(() => target / 5), stroke: "stroke-muted-foreground", fill: "fill-transparent", dashed: true },
  ];
  if (cmp) {
    series.push({
      label: compare === "snapshot" ? "Saved snapshot" : compare,
      values: dimensions.map((d) => (cmp[d.key] ?? 1) / 5),
      stroke: "stroke-warning",
      fill: "fill-warning/10",
      dashed: true,
    });
  }
  const cmpScore = cmp ? score(cmp, weights) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Maturity profile" description="Where you are against where you want to be. Pick a comparison to see how your shape differs.">
        <Radar axes={axes} series={series} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="flex justify-between text-sm font-medium">
              Target level
              <span className="font-mono text-xs">{target}</span>
            </span>
            <input
              type="range"
              min={3}
              max={5}
              step={1}
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--primary)]"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Compare with</span>
            <select
              value={compare}
              onChange={(e) => setCompare(e.target.value)}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value="none">Nothing</option>
              {archetypes.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name}
                </option>
              ))}
              {snapshot ? <option value="snapshot">My saved snapshot</option> : null}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={saveSnapshot}
          className="mt-4 inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
        >
          <Save className="size-4" />
          Save current scores as a snapshot
        </button>
        {cmpScore !== null ? (
          <p className="mt-4 text-sm text-muted-foreground">
            The comparison scores <span className="font-semibold text-foreground">{Math.round(cmpScore)} / 100</span> with your weights.
            {compare !== "snapshot" ? " Archetypes are illustrative profiles, not survey statistics." : ""}
          </p>
        ) : null}
      </Panel>

      <Panel title="Where the gap is largest" description="Ranked by score gained per month of effort, so quick, valuable wins come first.">
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every dimension is already at or above the target level.</p>
        ) : (
          <ol className="space-y-4">
            {tasks.map((t, i) => (
              <li key={t.dim.key} className="border-l-2 border-primary/40 pl-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  Priority {i + 1} · +{t.weighted.toFixed(1)} points · {t.months.toFixed(0)} months
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {t.dim.name}: level {t.from} to {t.to}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {t.dim.actions.map((a) => (
                    <li key={a}>— {a}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}

function RoadmapTab({
  tasks,
  traj,
  teams,
  setTeams,
  target,
}: {
  tasks: ReturnType<typeof plan>;
  traj: number[];
  teams: number;
  setTeams: (n: number) => void;
  target: number;
}) {
  const scaling = firstMonthAtLeast(traj, 60);
  const optimising = firstMonthAtLeast(traj, 80);
  const effort = tasks.reduce((s, t) => s + t.months, 0);
  const xs = traj.map((_, t) => t);
  return (
    <div className="space-y-5">
      <Panel
        title="Roadmap"
        description={`Closing every gap up to level ${target}. More parallel workstreams finish sooner but need more people at once.`}
      >
        <label className="block max-w-xs">
          <span className="flex justify-between text-sm font-medium">
            Parallel workstreams
            <span className="font-mono text-xs">{teams}</span>
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={1}
            value={teams}
            onChange={(e) => setTeams(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--primary)]"
          />
        </label>
        {tasks.length === 0 ? (
          <p className="mt-5 text-sm text-muted-foreground">Nothing to schedule: you are already at the target.</p>
        ) : (
          <div className="mt-6 space-y-2" role="img" aria-label="Roadmap bars by dimension over 24 months">
            <div className="ml-32 flex justify-between font-mono text-[10px] text-muted-foreground">
              {[0, 6, 12, 18, 24].map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            {tasks.map((t) => (
              <div key={t.dim.key} className="flex items-center gap-3">
                <span className="w-28 shrink-0 text-right text-xs">{t.dim.short}</span>
                <div className="relative h-6 flex-1 rounded-md bg-surface">
                  <div
                    className={`absolute top-0 h-6 rounded-md ${teamColors[t.team]} text-[10px] font-semibold text-primary-foreground`}
                    style={{ left: `${(t.start / HORIZON) * 100}%`, width: `${Math.max(2, ((t.end - t.start) / HORIZON) * 100)}%` }}
                    title={`${t.dim.short}: month ${t.start.toFixed(0)} to ${t.end.toFixed(0)}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-5 text-sm text-muted-foreground">
          Total effort {effort.toFixed(0)} team-months. Workstream colours: yellow is team 1, grey team 2, amber team 3.
        </p>
      </Panel>

      <Panel
        title="Score over time"
        description={`The score climbs as each dimension moves up. ${
          scaling === null ? "The plan does not reach the Scaling band within 24 months." : `It reaches Scaling in month ${scaling}${optimising !== null ? ` and Optimising in month ${optimising}` : ""}.`
        }`}
      >
        <LineChart
          label="Readiness score over 24 months"
          xs={xs}
          xTicks={[0, 6, 12, 18, 24]}
          xLabel="months"
          yFmt={(n) => String(Math.round(n))}
          yLo={0}
          yHi={100}
          hlines={bands.slice(2).map((b) => ({ y: b.min, label: b.label }))}
          series={[{ label: "Readiness score", ys: traj, className: "stroke-primary" }]}
        />
      </Panel>
    </div>
  );
}

function RobustTab({ scores, weights }: { scores: Scores; weights: Record<string, number> }) {
  const st = useMemo(() => weightStability(scores, weights), [scores, weights]);
  const band = bandOf(score(scores, weights));
  return (
    <Panel
      title="Does the answer survive a different weighting?"
      description="Each weight is changed at random by up to ±50%, 2 000 times, and the assessment is re-scored. If the band barely moves, the conclusion does not hinge on how you weighted the dimensions."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Same band" value={`${Math.round(st.sameBand * 100)}%`} hint={`of weightings give ${band.label}`} />
        <Stat label="Score range" value={`${Math.round(st.min)} to ${Math.round(st.max)}`} hint="Across all draws" />
        <Stat label="Middle 80%" value={`${Math.round(st.p10)} to ${Math.round(st.p90)}`} hint="Where most weightings land" />
      </div>
      <div className="mt-6 space-y-3">
        {st.bandShare.map((b) => (
          <div key={b.label}>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{b.label}</span>
              <span className="font-mono">{Math.round(b.share * 100)}%</span>
            </div>
            <div className="mt-1.5">
              <Bar value={b.share * 100} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed">
        {st.sameBand >= 0.9
          ? "The conclusion is robust: the band is the same under almost every plausible weighting, so the debate should be about actions, not weights."
          : "The band depends on the weights. Agree the weighting with stakeholders first, because a different weighting would tell a different story."}
      </p>
    </Panel>
  );
}

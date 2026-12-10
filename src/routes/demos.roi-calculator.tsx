import { createFileRoute } from "@tanstack/react-router";
import { Download, RefreshCw, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { CashFlowChart, Histogram, Tornado } from "@/components/viz/RoiCharts";
import { sources } from "@/data/sources";
import {
  baseline,
  evaluate,
  fmt,
  monteCarlo,
  ranges,
  scenario,
  tornado,
  type Inputs,
  type Key,
  type ScenarioName,
} from "@/lib/roi/model";

export const Route = createFileRoute("/demos/roi-calculator")({
  head: () => ({
    meta: [
      { title: "AI ROI Calculator Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Business-case model for an AI automation with scenarios, Monte Carlo risk simulation, sensitivity analysis and a downloadable PDF.",
      },
      { property: "og:title", content: "AI ROI Calculator — scenarios, Monte Carlo and PDF export" },
      {
        property: "og:description",
        content:
          "Model payback, NPV and IRR, test pessimistic and optimistic scenarios, and see the probability that the case holds.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: RoiDemo,
});

type Field = { key: Key; label: string; suffix: string; step: number; help: string };

const fields: Field[] = [
  { key: "volume", label: "Items handled per month", suffix: "items", step: 100, help: "Invoices, tickets, applications." },
  { key: "minutes", label: "Manual handling time per item", suffix: "min", step: 1, help: "Average today, including rework." },
  { key: "cost", label: "Fully loaded hourly cost", suffix: "SEK/h", step: 25, help: "Salary plus overhead." },
  { key: "automation", label: "Share handled without a human", suffix: "%", step: 5, help: "Straight-through rate at full ramp." },
  { key: "review", label: "Review time on automated items", suffix: "min", step: 1, help: "Spot checks and exceptions." },
  { key: "build", label: "One-off build cost", suffix: "SEK", step: 25000, help: "Design, integration, testing, change." },
  { key: "run", label: "Running cost per month", suffix: "SEK", step: 2500, help: "Licences, inference, hosting, upkeep." },
  { key: "ramp", label: "Ramp-up to full automation", suffix: "months", step: 1, help: "Adoption is never instant." },
  { key: "growth", label: "Volume growth per year", suffix: "%", step: 5, help: "0 if volume is flat." },
  { key: "discount", label: "Discount rate per year", suffix: "%", step: 1, help: "Your cost of capital." },
];

type Tab = "cash" | "scenarios" | "risk" | "sensitivity";
const tabs: { id: Tab; label: string }[] = [
  { id: "cash", label: "Cash flow" },
  { id: "scenarios", label: "Scenarios" },
  { id: "risk", label: "Risk simulation" },
  { id: "sensitivity", label: "Sensitivity" },
];

const scenarioNames: ScenarioName[] = ["Pessimistic", "Base", "Optimistic"];
const scenarioClass: Record<ScenarioName, string> = {
  Pessimistic: "stroke-risk",
  Base: "stroke-foreground",
  Optimistic: "stroke-success",
};

const monthsText = (n: number) => (Number.isFinite(n) ? `${n.toFixed(1)} months` : "Beyond 36 months");
const pct = (p: number) => `${Math.round(p * 100)}%`;

function RoiDemo() {
  const [v, setV] = useState<Inputs>(baseline);
  const [tab, setTab] = useState<Tab>("cash");
  const [snapshot, setSnapshot] = useState<{ at: string; inputs: Inputs } | null>(null);
  const [uncertainty, setUncertainty] = useState(0.3);
  const [runs, setRuns] = useState(10000);
  const [seed, setSeed] = useState(42);
  const [busy, setBusy] = useState(false);

  const r = useMemo(() => evaluate(v), [v]);
  const positive = r.npv > 0 && Number.isFinite(r.payback);

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { buildRoiPdf } = await import("@/lib/roi/pdf");
      buildRoiPdf(v, { uncertainty, runs, seed });
    } finally {
      setBusy(false);
    }
  };

  return (
    <DemoShell
      title="AI ROI Calculator"
      caseSlug="ai-roi-calculator"
      intro="A business-case model you can defend in a steering group. Baseline assumptions are anchored in published document-automation cases, then stress-tested: ramp-up and discounting, pessimistic and optimistic scenarios, a Monte Carlo simulation of what could go wrong, and a one-click PDF. Amounts in SEK."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Panel title="Assumptions" description="Every number is an input. Change one and everything below recalculates.">
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm font-medium">{f.label}</span>
                <span className="mt-1 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step={f.step}
                    value={v[f.key]}
                    onChange={(e) => setV((s) => ({ ...s, [f.key]: Math.max(0, Number(e.target.value)) }))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm tabular-nums outline-none focus:border-primary"
                  />
                  <span className="w-12 font-mono text-[11px] text-muted-foreground">{f.suffix}</span>
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">{f.help}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setV(baseline)}
            className="mt-6 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
          >
            Reset to baseline
          </button>
        </Panel>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Outcome">
            <div className="grid gap-3">
              <Stat label="Annual run-rate saving" value={`${fmt(r.annualRunRate)} SEK`} hint="At month 12, after running cost" />
              <Stat label="Payback" value={monthsText(r.payback)} hint={`Build cost ${fmt(v.build)} SEK`} />
              <Stat label="3-year net value" value={`${fmt(r.threeYear)} SEK`} hint="Undiscounted, after the build" />
              <Stat
                label={`NPV at ${v.discount}%`}
                value={`${fmt(r.npv)} SEK`}
                hint={r.irr === null ? "IRR not defined at these inputs" : `IRR ${Math.round(r.irr * 100)}% per year`}
              />
            </div>
            <p
              className={`mt-5 rounded-lg border p-4 text-sm leading-relaxed ${
                positive ? "border-primary/30 bg-primary/5" : "border-destructive/40 bg-destructive/5"
              }`}
            >
              {positive
                ? `The base case holds: payback in ${r.payback.toFixed(1)} months and about ${fmt(r.breakEvenVolume)} items per month to break even. Now check how fragile it is in the Risk simulation tab.`
                : "At these assumptions the case does not hold. Volume may be too low, the automated share too small, or the running cost may eat the saving."}
            </p>
            <button
              type="button"
              onClick={exportPdf}
              disabled={busy}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Download className="size-4" />
              {busy ? "Building PDF…" : "Download business case (PDF)"}
            </button>
          </Panel>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="Analysis views">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
              tab === t.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "cash" && (
          <Panel
            title="Cumulative cash flow, 36 months"
            description={`Starts at minus the build cost and climbs as automation ramps up over ${v.ramp} months. It crosses zero at the payback point.`}
          >
            <CashFlowChart series={[{ label: "Base case", values: r.cum, className: "stroke-primary" }]} />
          </Panel>
        )}

        {tab === "scenarios" && (
          <ScenariosTab
            v={v}
            snapshot={snapshot}
            onSave={() => setSnapshot({ at: new Date().toLocaleTimeString("sv-SE"), inputs: v })}
            onClear={() => setSnapshot(null)}
          />
        )}

        {tab === "risk" && (
          <RiskTab
            v={v}
            uncertainty={uncertainty}
            setUncertainty={setUncertainty}
            runs={runs}
            setRuns={setRuns}
            seed={seed}
            reseed={() => setSeed(Math.floor(Math.random() * 1e9))}
          />
        )}

        {tab === "sensitivity" && <SensitivityTab v={v} />}
      </div>

      <Panel title="How the model works" className="mt-6">
        <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <li>
            <span className="font-semibold text-foreground">Monthly saving</span> = manual cost today, minus the cost after
            automation (automated items only cost review time), minus running cost. Automation ramps up linearly.
          </li>
          <li>
            <span className="font-semibold text-foreground">NPV and IRR</span> discount monthly flows at your annual rate;
            the build cost is paid in month 0.
          </li>
          <li>
            <span className="font-semibold text-foreground">Monte Carlo</span> draws each uncertain input from a triangular
            distribution, skewed towards cost overruns and weaker adoption, and repeats the whole model thousands of times.
            The same seed gives the same result, so the numbers are reproducible.
          </li>
          <li>
            <span className="font-semibold text-foreground">Limits:</span> the baseline is illustrative. Replace it with your
            own measured volumes and costs before you use any figure in a decision.
          </li>
        </ul>
      </Panel>

      <Sources items={sources["roi"]!} />
    </DemoShell>
  );
}

function ScenariosTab({
  v,
  snapshot,
  onSave,
  onClear,
}: {
  v: Inputs;
  snapshot: { at: string; inputs: Inputs } | null;
  onSave: () => void;
  onClear: () => void;
}) {
  const rows = useMemo(() => {
    const list = scenarioNames.map((n) => ({ name: n as string, r: evaluate(scenario(v, n)), cls: scenarioClass[n] }));
    if (snapshot) list.push({ name: `Saved ${snapshot.at}`, r: evaluate(snapshot.inputs), cls: "stroke-warning" });
    return list;
  }, [v, snapshot]);

  return (
    <div className="space-y-5">
      <Panel
        title="Scenario comparison"
        description="Pessimistic and optimistic move every assumption together: volume, adoption, build and running cost, ramp-up. Save the current inputs as a snapshot to compare your own alternative."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Scenario</th>
                <th className="py-2 pr-4 text-right font-medium">Run-rate / year</th>
                <th className="py-2 pr-4 text-right font-medium">Payback</th>
                <th className="py-2 pr-4 text-right font-medium">3-year net</th>
                <th className="py-2 text-right font-medium">NPV</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ name, r }) => (
                <tr key={name} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4 font-medium">{name}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{fmt(r.annualRunRate)}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {Number.isFinite(r.payback) ? `${r.payback.toFixed(1)} mo` : "> 36 mo"}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">{fmt(r.threeYear)}</td>
                  <td className={`py-3 text-right tabular-nums ${r.npv < 0 ? "text-risk" : ""}`}>{fmt(r.npv)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
          >
            <Save className="size-4" />
            Save current inputs as snapshot
          </button>
          {snapshot ? (
            <button type="button" onClick={onClear} className="rounded-md px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground">
              Clear snapshot
            </button>
          ) : null}
        </div>
      </Panel>
      <Panel title="Cash flow by scenario">
        <CashFlowChart series={rows.map(({ name, r, cls }) => ({ label: name, values: r.cum, className: cls, dashed: name !== "Base" }))} />
      </Panel>
    </div>
  );
}

function RiskTab({
  v,
  uncertainty,
  setUncertainty,
  runs,
  setRuns,
  seed,
  reseed,
}: {
  v: Inputs;
  uncertainty: number;
  setUncertainty: (n: number) => void;
  runs: number;
  setRuns: (n: number) => void;
  seed: number;
  reseed: () => void;
}) {
  const mc = useMemo(() => monteCarlo(v, { uncertainty, runs, seed }), [v, uncertainty, runs, seed]);
  const rg = useMemo(() => ranges(v, uncertainty), [v, uncertainty]);
  const base = useMemo(() => evaluate(v), [v]);

  const verdict =
    mc.probPositive >= 0.8
      ? "Robust: the project creates value in most simulated futures."
      : mc.probPositive >= 0.5
        ? "Positive more often than not, but a meaningful share of futures destroy value."
        : "More likely to lose money than make it under these uncertainties.";

  return (
    <div className="space-y-5">
      <Panel
        title="Monte Carlo risk simulation"
        description="Single-number forecasts hide risk. This runs the model thousands of times with each uncertain input drawn from a range, then shows how often the case pays off."
      >
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block sm:col-span-2">
            <span className="flex justify-between text-sm font-medium">
              Uncertainty in the inputs
              <span className="font-mono text-xs text-muted-foreground">{Math.round(uncertainty * 100)}%</span>
            </span>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={Math.round(uncertainty * 100)}
              onChange={(e) => setUncertainty(Number(e.target.value) / 100)}
              className="mt-3 w-full accent-[var(--primary)]"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Simulations</span>
            <select
              value={runs}
              onChange={(e) => setRuns(Number(e.target.value))}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value={2000}>2 000</option>
              <option value={10000}>10 000</option>
              <option value={50000}>50 000</option>
            </select>
          </label>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Chance NPV is positive" value={pct(mc.probPositive)} hint={verdict} />
          <Stat label="Median NPV" value={`${fmt(mc.p50)} SEK`} hint={`Base case: ${fmt(base.npv)} SEK`} />
          <Stat label="P10 (bad luck)" value={`${fmt(mc.p10)} SEK`} hint="9 in 10 futures are better" />
          <Stat label="P90 (good luck)" value={`${fmt(mc.p90)} SEK`} hint="1 in 10 futures is better" />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Payback within 12 months: <span className="font-semibold text-foreground">{pct(mc.probPayback12)}</span>, within 24
          months: <span className="font-semibold text-foreground">{pct(mc.probPayback24)}</span>, within 36 months:{" "}
          <span className="font-semibold text-foreground">{pct(mc.probPayback36)}</span>.
        </p>
      </Panel>

      <Panel title="Distribution of net present value" description="Red bars are futures where the project loses money.">
        <Histogram mc={mc} />
      </Panel>

      <Panel title="Cash flow fan" description="The shaded band holds the middle 80% of simulated futures; the line is the median.">
        <CashFlowChart
          band={mc.band}
          series={[
            { label: "Median", values: mc.band.p50, className: "stroke-primary" },
            { label: "Base case", values: base.cum, className: "stroke-foreground", dashed: true },
          ]}
        />
      </Panel>

      <Panel title="Assumed ranges" description="Triangular distributions: minimum, most likely, maximum. Costs skew upwards and adoption skews downwards, because that is how projects usually go.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Input</th>
                <th className="py-2 pr-4 text-right font-medium">Min</th>
                <th className="py-2 pr-4 text-right font-medium">Likely</th>
                <th className="py-2 text-right font-medium">Max</th>
              </tr>
            </thead>
            <tbody>
              {rg.map((x) => (
                <tr key={x.key} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4">{x.label}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{fmt(x.min, x.mode < 20 ? 1 : 0)}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{fmt(x.mode, x.mode < 20 ? 1 : 0)}</td>
                  <td className="py-2.5 text-right tabular-nums">{fmt(x.max, x.mode < 20 ? 1 : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={reseed}
          className="mt-5 inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
        >
          <RefreshCw className="size-4" />
          Re-run with a new random seed
        </button>
        <span className="ml-3 font-mono text-[11px] text-muted-foreground">seed {seed}</span>
      </Panel>
    </div>
  );
}

function SensitivityTab({ v }: { v: Inputs }) {
  const t = useMemo(() => tornado(v), [v]);
  const top = t.rows[0];
  return (
    <Panel
      title="What moves the result most"
      description="Each input is moved 20% down and up on its own while everything else stays put. The longest bars are where to spend your effort on getting the number right."
    >
      <Tornado base={t.base} rows={t.rows} />
      {top ? (
        <p className="mt-4 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed">
          <span className="font-semibold">{top.label}</span> carries the most risk: a 20% move changes NPV by{" "}
          {fmt(top.swing)} SEK. Validate that assumption first, with measured data rather than an estimate.
        </p>
      ) : null}
    </Panel>
  );
}

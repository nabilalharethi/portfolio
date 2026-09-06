import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { sources } from "@/data/sources";

export const Route = createFileRoute("/demos/roi-calculator")({
  head: () => ({
    meta: [
      { title: "AI ROI Calculator Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Model the business case for an AI automation: annual savings, payback period, three-year net value and a break-even volume, with every assumption visible.",
      },
      { property: "og:title", content: "AI ROI Calculator — interactive demo" },
      {
        property: "og:description",
        content:
          "Enter volumes, handling time and cost to see savings, payback and three-year net value in SEK.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: RoiDemo,
});

type Field = { key: string; label: string; suffix: string; step: number; help: string };

const fields: Field[] = [
  { key: "volume", label: "Items handled per month", suffix: "items", step: 100, help: "Invoices, tickets, applications — whatever the process handles." },
  { key: "minutes", label: "Manual handling time per item", suffix: "min", step: 1, help: "Average today, including rework." },
  { key: "cost", label: "Fully loaded hourly cost", suffix: "SEK/h", step: 25, help: "Salary plus overhead." },
  { key: "automation", label: "Share handled without a human", suffix: "%", step: 5, help: "Realistic straight-through rate after go-live." },
  { key: "review", label: "Review time on automated items", suffix: "min", step: 1, help: "Spot checks and exception handling still cost time." },
  { key: "build", label: "One-off build cost", suffix: "SEK", step: 25000, help: "Design, integration, testing and change management." },
  { key: "run", label: "Running cost per month", suffix: "SEK", step: 2500, help: "Licences, inference, hosting and maintenance." },
];

const initial: Record<string, number> = {
  volume: 4000,
  minutes: 9,
  cost: 480,
  automation: 65,
  review: 2,
  build: 750000,
  run: 25000,
};

const fmt = (n: number) =>
  new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 0 }).format(Math.round(n));

function RoiDemo() {
  const [v, setV] = useState(initial);

  const r = useMemo(() => {
    const automated = v["volume"]! * (v["automation"]! / 100);
    const manualCostNow = ((v["volume"]! * v["minutes"]!) / 60) * v["cost"]!;
    const costAfter =
      (((v["volume"]! - automated) * v["minutes"]! + automated * v["review"]!) / 60) * v["cost"]! + v["run"]!;
    const monthlyGross = manualCostNow - (costAfter - v["run"]!);
    const monthlyNet = manualCostNow - costAfter;
    const annualNet = monthlyNet * 12;
    const payback = monthlyNet > 0 ? v["build"]! / monthlyNet : Infinity;
    const threeYear = annualNet * 3 - v["build"]!;
    const hours = ((automated * (v["minutes"]! - v["review"]!)) / 60) * 12;
    const breakEvenVolume =
      monthlyNet > 0
        ? Math.max(
            0,
            (v["run"]! * 12 + v["build"]! / 3) /
              (((v["automation"]! / 100) * (v["minutes"]! - v["review"]!)) / 60) /
              v["cost"]! /
              12,
          )
        : Infinity;
    return { monthlyGross, monthlyNet, annualNet, payback, threeYear, hours, breakEvenVolume };
  }, [v]);

  const positive = r.annualNet > 0 && Number.isFinite(r.payback);

  return (
    <DemoShell
      title="AI ROI Calculator"
      caseSlug="ai-roi-calculator"
      intro="Baseline assumptions are anchored in published document-automation cases — a California county recorder reporting USD 1.4M annual savings and the French Ministry of Economy and Finance reporting EUR 2M — not in vendor claims. A transparent business case model. Change any assumption and the savings, payback period and three-year net value recalculate immediately. Amounts in SEK."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Panel title="Assumptions" description="Every number here is an input you can defend in a steering group.">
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
                    onChange={(e) =>
                      setV((s) => ({ ...s, [f.key]: Math.max(0, Number(e.target.value)) }))
                    }
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm tabular-nums outline-none focus:border-primary"
                  />
                  <span className="font-mono text-[11px] text-muted-foreground">{f.suffix}</span>
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">{f.help}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setV(initial)}
            className="mt-6 rounded-md border border-border px-3.5 py-2 text-sm font-medium hover:bg-surface"
          >
            Reset to baseline
          </button>
        </Panel>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Outcome">
            <div className="grid gap-3">
              <Stat
                label="Net annual saving"
                value={`${fmt(r.annualNet)} SEK`}
                hint={`${fmt(r.monthlyNet)} SEK per month after running cost`}
              />
              <Stat
                label="Payback period"
                value={Number.isFinite(r.payback) ? `${r.payback.toFixed(1)} months` : "No payback"}
                hint={`Build cost ${fmt(v["build"]!)} SEK`}
              />
              <Stat
                label="3-year net value"
                value={`${fmt(r.threeYear)} SEK`}
                hint="Net savings over three years minus the build"
              />
              <Stat
                label="Hours released per year"
                value={`${fmt(r.hours)} h`}
                hint="Capacity moved to higher-value work"
              />
            </div>
            <p
              className={`mt-5 rounded-lg border p-4 text-sm leading-relaxed ${
                positive
                  ? "border-primary/30 bg-primary/5 text-foreground"
                  : "border-destructive/40 bg-destructive/5 text-foreground"
              }`}
            >
              {positive
                ? `The case holds: the build pays back in ${r.payback.toFixed(1)} months and needs roughly ${fmt(r.breakEvenVolume)} items per month to break even. Below that volume, fix the process before automating it.`
                : "At these assumptions the case does not hold. Either the volume is too low, the automated share too small, or the running cost eats the saving. Change one assumption at a time and see which one carries the case."}
            </p>
          </Panel>
        </div>
      </div>
      <Sources items={sources["roi"]!} />
    </DemoShell>
  );
}

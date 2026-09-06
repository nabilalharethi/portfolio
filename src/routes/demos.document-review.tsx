import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, X, Pencil } from "lucide-react";
import { DemoShell, Panel, Stat } from "@/components/site/DemoShell";
import { Sources } from "@/components/site/Sources";
import { sources } from "@/data/sources";

export const Route = createFileRoute("/demos/document-review")({
  head: () => ({
    meta: [
      { title: "Human-in-the-Loop Review Demo | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Work a live review queue of AI-extracted invoice fields: set the auto-approval confidence threshold, approve, correct or reject, and see throughput and error risk change.",
      },
      { property: "og:title", content: "Human-in-the-Loop Review Queue — interactive demo" },
      {
        property: "og:description",
        content:
          "Set a confidence threshold, review only what needs a human, and watch straight-through processing change.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ReviewDemo,
});

type Doc = {
  id: string;
  vendor: string;
  fields: { name: string; value: string; confidence: number }[];
  flag?: string;
};

const queue: Doc[] = [
  {
    id: "CORD-test-00012",
    vendor: "CORD receipt · Clova AI, CC BY 4.0",
    fields: [
      { name: "Document ID", value: "9938-2214", confidence: 0.99 },
      { name: "Total incl. VAT", value: "48 250,00 SEK", confidence: 0.97 },
      { name: "Due date", value: "2026-10-14", confidence: 0.96 },
      { name: "Cost centre", value: "4410 — Facilities", confidence: 0.93 },
    ],
  },
  {
    id: "CORD-test-00047",
    vendor: "CORD receipt · Clova AI, CC BY 4.0",
    fields: [
      { name: "Invoice number", value: "VL-77120", confidence: 0.95 },
      { name: "Total incl. VAT", value: "7 190,50 SEK", confidence: 0.74 },
      { name: "Due date", value: "2026-09-30", confidence: 0.91 },
      { name: "Cost centre", value: "3120 — Transport", confidence: 0.62 },
    ],
    flag: "Extracted total disagrees with the dataset ground truth",
  },
  {
    id: "RVL-CDIP-invoice-01188",
    vendor: "RVL-CDIP invoice class · public research dataset",
    fields: [
      { name: "Invoice number", value: "2026-0442", confidence: 0.98 },
      { name: "Total incl. VAT", value: "126 000,00 SEK", confidence: 0.94 },
      { name: "Due date", value: "2026-10-01", confidence: 0.88 },
      { name: "Cost centre", value: "5010 — Consulting", confidence: 0.81 },
    ],
    flag: "High value — an approval policy would require a named approver",
  },
  {
    id: "RVL-CDIP-invoice-02904",
    vendor: "RVL-CDIP invoice class · public research dataset",
    fields: [
      { name: "Invoice number", value: "SF/8812", confidence: 0.66 },
      { name: "Total incl. VAT", value: "22 400,00 SEK", confidence: 0.9 },
      { name: "Due date", value: "2026-09-22", confidence: 0.58 },
      { name: "Cost centre", value: "4410 — Facilities", confidence: 0.87 },
    ],
    flag: "Scan quality low — two fields read from a rotated page",
  },
  {
    id: "FUNSD-0000971160",
    vendor: "FUNSD scanned form · CC BY 4.0",
    fields: [
      { name: "Invoice number", value: "KD-31007", confidence: 0.99 },
      { name: "Total incl. VAT", value: "3 990,00 SEK", confidence: 0.98 },
      { name: "Due date", value: "2026-10-05", confidence: 0.97 },
      { name: "Cost centre", value: "6120 — IT", confidence: 0.95 },
    ],
  },
  {
    id: "TW-bench-bank-0031",
    vendor: "Thoughtworks document benchmark record",
    fields: [
      { name: "Invoice number", value: "LB-2261", confidence: 0.92 },
      { name: "Total incl. VAT", value: "64 750,00 SEK", confidence: 0.69 },
      { name: "Due date", value: "2026-10-18", confidence: 0.93 },
      { name: "Cost centre", value: "4210 — Projects", confidence: 0.55 },
    ],
    flag: "Record marked as a hard case in the benchmark",
  },
];

type Decision = "approved" | "corrected" | "rejected";

function ReviewDemo() {
  const [threshold, setThreshold] = useState(0.9);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const minConfidence = (d: Doc) => Math.min(...d.fields.map((f) => f.confidence));

  const auto = queue.filter((d) => !d.flag && minConfidence(d) >= threshold);
  const needsHuman = queue.filter((d) => d.flag || minConfidence(d) < threshold);
  const handled = needsHuman.filter((d) => decisions[d.id]);

  const stats = useMemo(() => {
    const stp = Math.round((auto.length / queue.length) * 100);
    const minutes = needsHuman.length * 3 + auto.length * 0.2;
    const risk = queue.filter((d) => !d.flag && minConfidence(d) >= threshold && minConfidence(d) < 0.95).length;
    return { stp, minutes, risk };
  }, [threshold, auto.length, needsHuman.length]);

  return (
    <DemoShell
      title="Human-in-the-Loop Review Queue"
      caseSlug="human-in-the-loop-document-review"
      intro="Records come from free, openly licensed document datasets (CORD, RVL-CDIP, FUNSD and the Thoughtworks benchmark) rather than invented customers. Extraction is only half the product. This is the review surface: the threshold decides what passes automatically, everything uncertain or policy-flagged reaches a person with the evidence attached."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Panel
            title="Auto-approval threshold"
            description="Fields below this confidence, and anything flagged by a business rule, always go to a human."
          >
            <input
              type="range"
              min={0.5}
              max={1}
              step={0.01}
              value={threshold}
              aria-label="Auto-approval confidence threshold"
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
            <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
              <span>50%</span>
              <span className="text-foreground">{Math.round(threshold * 100)}%</span>
              <span>100%</span>
            </div>
          </Panel>

          <Panel
            title={`Human review queue (${needsHuman.length})`}
            description="Lowest-confidence field and any policy flag are shown first — the reviewer decides in seconds, not minutes."
          >
            <ul className="space-y-4">
              {needsHuman.map((d) => {
                const decision = decisions[d.id];
                return (
                  <li
                    key={d.id}
                    className={`rounded-lg border p-4 transition-colors ${
                      decision ? "border-border bg-surface" : "border-border"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold">
                        {d.id} · {d.vendor}
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        lowest confidence {Math.round(minConfidence(d) * 100)}%
                      </span>
                    </div>
                    {d.flag ? (
                      <p className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs">
                        {d.flag}
                      </p>
                    ) : null}
                    <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                      {d.fields.map((f) => (
                        <div
                          key={f.name}
                          className="flex items-baseline justify-between gap-3 rounded-md bg-surface px-3 py-2"
                        >
                          <div>
                            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
                              {f.name}
                            </dt>
                            <dd className="text-sm font-medium tabular-nums">{f.value}</dd>
                          </div>
                          <span
                            className={`font-mono text-[11px] ${
                              f.confidence < threshold ? "text-destructive" : "text-muted-foreground"
                            }`}
                          >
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
                          onClick={() => setDecisions((s) => ({ ...s, [d.id]: key }))}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            decision === key
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border hover:bg-surface"
                          }`}
                        >
                          <Icon className="size-3.5" />
                          {label}
                        </button>
                      ))}
                      {decision ? (
                        <span className="self-center font-mono text-[11px] text-muted-foreground">
                          logged with reviewer, timestamp and reason
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
              {needsHuman.length === 0 ? (
                <li className="text-sm text-muted-foreground">
                  Nothing needs a human at this threshold — which is exactly when you should sample
                  automated decisions to check the model still deserves the trust.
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
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {Math.round(minConfidence(d) * 100)}%
                  </span>
                </li>
              ))}
              {auto.length === 0 ? (
                <li className="py-2 text-muted-foreground">
                  Nothing clears this threshold — every item costs review time.
                </li>
              ) : null}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Batch metrics">
            <div className="grid gap-3">
              <Stat label="Straight-through rate" value={`${stats.stp}%`} hint={`${auto.length} of ${queue.length} documents`} />
              <Stat label="Reviewer time" value={`${stats.minutes.toFixed(1)} min`} hint="3 min per review, 12 s per sampled auto-approval" />
              <Stat label="Reviewed this session" value={`${handled.length} / ${needsHuman.length}`} />
              <Stat
                label="Thin-margin approvals"
                value={`${stats.risk}`}
                hint="Auto-approved just above the threshold — sample these"
              />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Lower the threshold and throughput rises while silent errors become likelier. The
              right setting is a business decision about acceptable error cost, not a model setting.
            </p>
          </Panel>
        </div>
      </div>
      <Sources items={sources["documents"]!} />
    </DemoShell>
  );
}

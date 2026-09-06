import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { insights } from "@/data/insights";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: [
      { title: "Insights on AI Strategy, Governance and Adoption | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Research-backed articles on why AI projects fail, human-in-the-loop oversight, AI ROI effect sizes, EU AI Act readiness, and change management for AI adoption.",
      },
      { property: "og:title", content: "Insights on AI Strategy, Governance and Adoption" },
      {
        property: "og:description",
        content:
          "Long-form notes on AI adoption, responsible AI governance, business cases and UX for fallible systems — each grounded in published research.",
      },
    ],
  }),
  component: Insights,
});

function Insights() {
  const totalSources = insights.reduce((sum, a) => sum + a.references.length, 0);

  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Insights"
        intro="Long-form articles on the parts of AI adoption that decide whether a project creates value. Every claim is traced to a published study, regulation or standard — not to vendor material."
      />

      <Section>
        <p className="mb-10 border-y-2 border-border py-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {insights.length} articles · {totalSources} sources cited · peer-reviewed research,
          regulation and public standards
        </p>

        <div className="grid gap-px border-2 border-border bg-border md:grid-cols-2">
          {insights.map((a) => (
            <article
              key={a.slug}
              className="group flex flex-col bg-background p-7 transition-colors hover:bg-surface md:p-9"
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="eyebrow text-primary">{a.category}</p>
                <p className="font-mono text-xs uppercase text-muted-foreground">
                  {a.minutes} min · {a.references.length} refs
                </p>
              </div>

              <h2 className="mt-5 font-display text-xl font-extrabold uppercase leading-[1.05] tracking-tight md:text-2xl">
                <Link
                  to="/insights/$slug"
                  params={{ slug: a.slug }}
                  preload="intent"
                  reloadDocument
                >
                  {a.title}
                </Link>
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{a.standfirst}</p>

              <p className="mt-5 flex-1 border-l-2 border-primary pl-4 text-sm font-semibold leading-relaxed">
                {a.takeaway}
              </p>

              <Link
                to="/insights/$slug"
                params={{ slug: a.slug }}
                preload="intent"
                reloadDocument
                className="mt-7 inline-flex items-center gap-2 self-start font-mono text-xs font-bold uppercase tracking-wider text-foreground"
              >
                Read article
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}

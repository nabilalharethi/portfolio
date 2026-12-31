import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { portfolioFilters, projects } from "@/data/projects";
import { PageHeader, ProjectCard, Section } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { PortfolioMatrix } from "@/components/viz/charts";
import { CapabilityChord } from "@/components/viz/advanced";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Applied AI Portfolio | Nabil Al-Harethi" },
      {
        name: "description",
        content: "Research projects, live experiments and case studies by Nabil Al-Harethi.",
      },
      { property: "og:title", content: "Applied AI Portfolio | Nabil Al-Harethi" },
      {
        property: "og:description",
        content: "Try PlotWitness, TransitMind, Clayform and other interactive AI systems.",
      },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const [filter, setFilter] = useState<string>("All");
  const visible =
    filter === "All" ? projects : projects.filter((p) => p.categories.includes(filter));

  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Portfolio"
        intro="Try the experiments, inspect the data or read the case studies. Each project explores a decision someone makes with AI."
      />

      <Section>
        <div className="flex flex-wrap gap-2">
          {portfolioFilters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-accent",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <details className="mt-7">
          <summary className="cursor-pointer text-sm font-medium">
            Compare projects by capability
          </summary>
          <div className="mt-8">
            <PortfolioMatrix projects={visible.length ? visible : projects} />
          </div>

          <div className="mt-8">
            <CapabilityChord projects={visible.length ? visible : projects} />
          </div>
        </details>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visible.map((p) => (
            <ProjectCard key={p.slug} project={p} detailed />
          ))}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 text-sm text-muted-foreground">
            No projects in this category yet. Choose another filter.
          </p>
        )}
      </Section>
    </>
  );
}

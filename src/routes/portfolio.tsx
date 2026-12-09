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
      { title: "Projects | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Selected full-stack and AI-integration projects, including a personal AI-powered HR app, a large-scale data pipeline, a bachelor's thesis, and internship work.",
      },
      { property: "og:title", content: "Projects | Nabil Al-Harethi" },
      {
        property: "og:description",
        content:
          "Case studies covering full-stack development, LLM integration, data engineering, and research.",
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
        title="Projects"
        intro="Selected projects demonstrating full-stack development, AI integration, data engineering, and research."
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

        <div className="mt-10">
          <PortfolioMatrix projects={visible.length ? visible : projects} />
        </div>

        <div className="mt-8">
          <CapabilityChord projects={visible.length ? visible : projects} />
        </div>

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

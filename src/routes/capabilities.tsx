import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { capabilities } from "@/data/site";
import { BulletList, PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/capabilities")({
  head: () => ({
    meta: [
      { title: "Capabilities | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Full-stack development, machine learning, interactive visualization and AI evaluation.",
      },
      { property: "og:title", content: "Capabilities | Nabil Al-Harethi" },
      {
        property: "og:description",
        content:
          "Full-stack development, machine learning, interactive visualization and AI evaluation.",
      },
    ],
  }),
  component: Capabilities,
});

function Capabilities() {
  return (
    <>
      <PageHeader
        eyebrow="Capabilities"
        title="Capabilities"
        intro="I work across the model, the interface and the services that connect them. These are the skills I use in my projects."
      />

      <Section>
        <div className="space-y-6">
          {capabilities.map((c, i) => (
            <div
              key={c.title}
              className="grid gap-8 rounded-2xl border border-border bg-card p-7 shadow-card md:grid-cols-[1.3fr_1fr] md:p-9"
            >
              <div>
                <span className="font-mono text-xs text-primary">
                  Area {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-3 text-2xl font-bold">{c.title}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-6">
                <p className="eyebrow">Deliverables</p>
                <div className="mt-4">
                  <BulletList items={c.deliverables} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 text-sm font-semibold text-ink-foreground hover:bg-ink/90"
          >
            Explore the projects
            <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-accent"
          >
            Discuss a project
          </Link>
        </div>
      </Section>
    </>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getProject, projects } from "@/data/projects";
import { demos } from "@/data/demos";
import { heroFor } from "@/data/heroes";
import { BulletList, DataTable, Diagram, Section, Tag } from "@/components/site/primitives";
import { ResearchPage } from "@/components/site/ResearchPage";
import { ProjectVisuals } from "@/components/viz/charts";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    const index = projects.findIndex((p) => p.slug === project.slug);
    const next = projects[(index + 1) % projects.length]!;
    return { project, next };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Case study not found" }, { name: "robots", content: "noindex" }] };
    }
    const { project } = loaderData;
    const canonical = `https://www.nabil.se/projects/${project.slug}`;
    return {
      links: [{ rel: "canonical", href: canonical }],
      meta: [
        { title: `${project.cardTitle} | Nabil Al-Harethi` },
        { name: "description", content: project.summary },
        { property: "og:title", content: project.cardTitle },
        { property: "og:description", content: project.summary },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonical },
        ...(project.slug === "afterclass"
          ? [
              { property: "og:image", content: "https://www.nabil.se/work/AfterClass.webp" },
              { property: "og:image:alt", content: "Simulated students walking to study spaces on a 3D map of the Växjö campus." },
            ]
          : []),
        ...(project.slug === "transitmind"
          ? [
              { property: "og:image", content: "https://www.nabil.se/work/TransitMind.jpg" },
              { property: "og:image:alt", content: "Two bus routes meeting at Växjö station in the TransitMind simulator." },
            ]
          : []),
        ...(project.slug === "plotwitness"
          ? [
              { property: "og:image", content: "https://www.nabil.se/work/plotwitness-share.png" },
              { property: "og:image:alt", content: "PlotWitness compared two layouts. Each scored 277 out of 1,024, with 516 cases changing correctness." },
            ]
          : []),
      ],
    };
  },
  component: CaseStudy,
});

function Block({
  step,
  title,
  children,
}: {
  step: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-12">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="font-mono text-xs text-primary">{step}</p>
          <h2 className="mt-2 text-xl font-bold leading-snug">{title}</h2>
        </div>
        <div className="min-w-0 max-w-3xl">{children}</div>
      </div>
    </section>
  );
}

function CaseStudy() {
  const { project, next } = Route.useLoaderData();
  if ("method" in project) return <ResearchPage project={project} next={next} />;

  return (
    <>
      <header className="relative isolate overflow-hidden border-b border-border">
        {heroFor(project.slug) && (
          <>
            <img
              src={heroFor(project.slug)}
              alt=""
              className="absolute inset-0 -z-20 size-full object-cover opacity-55"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/75 to-background/20" />
          </>
        )}
        <div className="container-page pt-32 pb-14 md:pt-44 md:pb-20">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Portfolio
          </Link>
          <h1 className="mt-8 max-w-4xl break-words text-4xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-6xl">
            {project.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {project.summary}
          </p>
          <Link
            to={demos.find((d) => d.caseSlug === project.slug)?.to ?? "/demos"}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
          >
            Try the live demo
            <ArrowRight className="size-4" />
          </Link>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>

          <dl className="mt-10 grid gap-6 border-t border-border pt-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="eyebrow">Role</dt>
              <dd className="mt-1.5 font-medium">{project.role}</dd>
            </div>
            <div>
              <dt className="eyebrow">Project type</dt>
              <dd className="mt-1.5 font-medium">{project.projectType}</dd>
            </div>
            <div>
              <dt className="eyebrow">Duration</dt>
              <dd className="mt-1.5 font-medium">{project.duration}</dd>
            </div>
            <div>
              <dt className="eyebrow">Tools</dt>
              <dd className="mt-1.5 font-medium">{project.tools.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="container-page">
        <Block step="01" title="Executive Summary">
          <p className="text-base leading-relaxed text-muted-foreground">
            {project.executiveSummary}
          </p>
        </Block>

        <Block step="02" title="Business Problem">
          <p className="text-base leading-relaxed text-muted-foreground">{project.problem}</p>
        </Block>

        <Block step="03" title="Stakeholders">
          <BulletList items={project.stakeholders} columns={2} />
        </Block>

        <Block step="04" title="Discovery and Research">
          <BulletList items={project.discovery} columns={2} />
        </Block>

        <Block step="05" title="Objectives">
          <BulletList items={project.objectives} />
        </Block>

        <Block step="06" title="Proposed Solution">
          <p className="text-base leading-relaxed text-muted-foreground">{project.solution}</p>
        </Block>

        <Block step="V" title="Visual analysis (D3)">
          <p className="text-base leading-relaxed text-muted-foreground">
            Every figure below is generated with D3 from this case study&rsquo;s own data and is
            annotated using Tamara Munzner&rsquo;s what / why / how framework: the data abstraction,
            the abstract task it supports, and the visual idiom with its marks and channels.
          </p>
          <div className="mt-8">
            <ProjectVisuals project={project} />
          </div>
        </Block>

        <Block step="07" title="System Architecture">
          <Diagram content={project.architecture.diagram} />
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {project.architecture.layers.map((l) => (
              <div key={l.name} className="rounded-lg border border-border bg-card p-6">
                <h3 className="text-sm font-semibold">{l.name}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {l.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        {project.ux && (
          <Block step="08" title="UX Design">
            <p className="text-base leading-relaxed text-muted-foreground">{project.ux.intro}</p>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface p-6">
                <p className="eyebrow">Screens</p>
                <div className="mt-4">
                  <BulletList items={project.ux.screens} />
                </div>
              </div>
              <div className="rounded-lg border border-border bg-surface p-6">
                <p className="eyebrow">Key UX elements</p>
                <div className="mt-4">
                  <BulletList items={project.ux.elements} />
                </div>
              </div>
            </div>
          </Block>
        )}

        {project.businessCase && (
          <Block step="09" title="Business Case and ROI">
            <div className="rounded-lg border border-border bg-surface p-6">
              <p className="eyebrow">Assumptions</p>
              <div className="mt-4">
                <BulletList items={project.businessCase.assumptions} />
              </div>
            </div>
            <dl className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
              {project.businessCase.calculation.map((c) => (
                <div
                  key={c.label}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-6 py-4"
                >
                  <dt className="text-sm font-medium">{c.label}</dt>
                  <dd className="font-mono text-sm text-muted-foreground">{c.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {project.businessCase.conclusion}
            </p>
          </Block>
        )}

        {project.tables?.map((t, i) => (
          <Block key={t.title} step={`1${i}`} title={t.title}>
            <DataTable table={t} />
          </Block>
        ))}

        <Block step="R1" title="Risk Analysis">
          <DataTable
            table={{
              title: "Risk matrix",
              headers: ["Risk", "Impact", "Mitigation"],
              rows: project.risks.map((r) => [r.risk, r.impact, r.mitigation]),
            }}
          />
        </Block>

        <Block step="R2" title="Implementation Roadmap">
          <ol className="relative space-y-8 border-l border-border pl-8">
            {project.roadmap.map((p) => (
              <li key={p.phase} className="relative">
                <span className="absolute -left-[2.15rem] mt-1.5 size-3 rounded-full border-2 border-background bg-primary" />
                <p className="font-mono text-xs text-muted-foreground">{p.timeframe}</p>
                <h3 className="mt-1 text-base font-semibold">{p.phase}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {p.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Block>

        {project.changeManagement && (
          <Block step="R3" title="Change Management">
            <BulletList items={project.changeManagement} columns={2} />
          </Block>
        )}

        <Block step="R4" title="Success Metrics">
          <div className="grid gap-6 md:grid-cols-3">
            {project.metrics.map((m) => (
              <div key={m.group} className="rounded-lg border border-border bg-card p-6">
                <h3 className="text-sm font-semibold">{m.group}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {m.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        <Block step="R5" title="Deliverables">
          <BulletList items={project.deliverables} columns={2} />
        </Block>
      </div>

      <Section>
        <div className="rounded-2xl border border-border bg-ink p-8 text-ink-foreground md:p-12">
          <p className="max-w-2xl text-xl font-semibold leading-snug md:text-2xl">
            &ldquo;{project.insight}&rdquo;
          </p>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          <div>
            <p className="eyebrow">Next project</p>
            <p className="mt-2 text-lg font-semibold">{next.cardTitle}</p>
          </div>
          <Link
            to="/projects/$slug"
            params={{ slug: next.slug }}
            className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-accent"
          >
            View Case Study
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </Section>
    </>
  );
}

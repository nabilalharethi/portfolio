import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, Linkedin } from "lucide-react";
import { education, focusCards, profile, skillGroups } from "@/data/site";
import { projects } from "@/data/projects";
import { ProjectCard, Section, Tag } from "@/components/site/primitives";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nabil Al-Harethi | AI Strategy Consultant & Technical Product Manager" },
      {
        name: "description",
        content:
          "AI strategy, product thinking, and technical execution. Case studies in AI readiness, human-in-the-loop product design, AI ROI modelling, and responsible AI governance.",
      },
      {
        property: "og:title",
        content: "Nabil Al-Harethi | AI Strategy Consultant & Technical Product Manager",
      },
      {
        property: "og:description",
        content:
          "I help organizations design responsible AI systems, evaluate business impact, and bridge technical teams and business stakeholders.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <section className="border-b-2 border-border bg-background">
        <div className="container-page py-20 md:py-28">
          <span className="inline-flex items-center gap-2 border-2 border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em]">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            {profile.badge}
          </span>

          <h1 className="mt-10 display-xl">
            AI Strategy
            <br />
            <span className="text-muted-foreground">Architect</span>
          </h1>

          <div className="mt-12 grid items-end gap-10 md:grid-cols-2">
            <p className="max-w-lg text-xl leading-tight md:text-2xl">
              I help organizations design responsible AI systems, evaluate business impact, and
              bridge the gap between technical teams and business stakeholders.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 bg-ink px-8 py-4 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                View Portfolio
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 border-2 border-border px-8 py-4 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-ink-foreground"
              >
                Resume
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid border-b-2 border-border md:grid-cols-2">
        <div className="border-b-2 border-border p-8 md:border-b-0 md:border-r-2 md:p-14">
          <p className="eyebrow text-primary">{profile.name}</p>
          <h2 className="mt-4 max-w-md font-display text-xl font-extrabold uppercase leading-tight tracking-tight md:text-2xl">
            {profile.title}
          </h2>

        </div>
        <div className="flex flex-col justify-center p-8 md:p-14">
          <p className="text-lg leading-relaxed text-muted-foreground">{profile.headline}</p>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t-2 border-border pt-6 text-sm">
            <div>
              <dt className="eyebrow">Based in</dt>
              <dd className="mt-1.5 font-semibold">{profile.location}</dd>
            </div>
            <div>
              <dt className="eyebrow">Currently</dt>
              <dd className="mt-1.5 font-semibold">MSc Interactive AI Systems</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="grid border-b-2 border-border md:grid-cols-3">
        {focusCards.map((c, i) => (
          <div
            key={c.title}
            className="group border-b-2 border-border p-8 transition-colors duration-300 last:border-b-0 hover:bg-ink hover:text-ink-foreground md:border-b-0 md:border-r-2 md:last:border-r-0 md:p-10"
          >
            <span className="block font-display text-5xl font-extrabold text-primary">
              0{i + 1}
            </span>
            <h3 className="mt-6 font-display text-xl font-extrabold uppercase tracking-tight">
              {c.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed opacity-70 transition-opacity group-hover:opacity-100">
              {c.body}
            </p>
          </div>
        ))}
      </section>

      <div>
        <Section
          eyebrow="Selected Projects"
          title="Case studies with strategy, design, and numbers"
          intro="Each project documents the business problem, the proposed solution, the architecture, the business case, the risks, and the roadmap."
        >
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
          <div className="mt-10">
            <Link
              to="/portfolio"
              className="link-underline inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]"
            >
              See the full portfolio
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Section>
      </div>


      <Section eyebrow="Core Capabilities" title="Skills snapshot">
        <div className="grid gap-8 md:grid-cols-3">
          {skillGroups.map((g) => (
            <div key={g.group} className="border-t-2 border-border pt-5">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-tight">
                {g.group}
              </h3>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div className="border-y-2 border-border bg-surface">
        <Section eyebrow="Education and Specialization" title="Where the method comes from">
          <div className="grid gap-6 lg:grid-cols-3">
            {education.map((e) => (
              <div key={e.degree} className="border-2 border-border bg-card p-7">
                <p className="font-mono text-xs text-muted-foreground">{e.period}</p>
                <h3 className="mt-3 font-display text-lg font-extrabold uppercase leading-tight tracking-tight">
                  {e.degree}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{e.school}</p>
                <p className="mt-5 eyebrow">{e.label}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {e.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <section className="bg-ink px-6 py-24 text-center text-ink-foreground md:py-32">
        <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl">
          Let&rsquo;s Connect
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-foreground/70">
          I am open to roles and projects within AI strategy, technical product management, digital
          transformation, and AI solutions.
        </p>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 bg-ink-foreground px-8 py-4 text-[11px] font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-primary"
          >
            <Mail className="size-4" />
            Email Me
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border-2 border-ink-foreground/30 px-8 py-4 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors hover:border-primary hover:text-primary"
          >
            <Linkedin className="size-4" />
            LinkedIn
          </a>
          <Link
            to="/resume"
            className="inline-flex items-center gap-2 border-2 border-ink-foreground/30 px-8 py-4 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors hover:border-primary hover:text-primary"
          >
            Resume
          </Link>
        </div>
      </section>

    </>
  );
}

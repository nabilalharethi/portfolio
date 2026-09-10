import { createFileRoute } from "@tanstack/react-router";
import { profile, whatIBring, workMethod } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Nabil Al-Harethi | Full Stack Developer" },
      {
        name: "description",
        content:
          "Full-stack developer based in Växjö, Sweden, building web applications across React, Next.js, and Angular, with hands-on LLM and AI integration experience.",
      },
      {
        property: "og:title",
        content: "About Nabil Al-Harethi | Full Stack Developer",
      },
      {
        property: "og:description",
        content:
          "Background in full-stack software development, AI integration, and an MSc in Interactive AI Systems.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="About Me"
        intro={`I'm a full-stack developer based in ${profile.location}. My work spans React, Next.js, and Angular on the frontend, backend APIs and databases, and integrating LLM-powered features into real products.`}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr]">
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              I like taking a project from idea to production — sketching the data model, building
              the API, wiring up the frontend, and iterating from there. I'm equally comfortable
              picking up an existing codebase and fixing what's broken as I am starting from a
              blank repo.
            </p>
            <p>
              Lately that's meant a lot of work at the intersection of full-stack development and
              AI: integrating LLMs into real workflows, not just prototypes, and thinking carefully
              about what an AI feature should and shouldn't be trusted to do on its own.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-7">
            <p className="eyebrow">In short</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{profile.intro}</p>
          </div>
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="Background" title="From coursework to production">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              "I studied Computer Science at Linnaeus University — algorithms, data structures, software architecture, databases, and software development — and started building full-stack projects and taking on internships alongside my degree.",
              "Through internships at SITA.dev and RedRiver Consulting, I've shipped real features in production codebases: AI-powered HR platform work, real-time collaboration with SignalR, and fixing the kind of bugs that only show up once real users are on a system.",
              "I'm now doing an MSc in Interactive AI Systems, going deeper into machine learning, human-computer interaction, and intelligent system design — while continuing to build full-stack projects on the side.",
            ].map((p, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-7">
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section eyebrow="What I Bring" title="Four things I bring to a team">
        <div className="grid gap-6 sm:grid-cols-2">
          {whatIBring.map((b) => (
            <div key={b.title} className="rounded-xl border border-border bg-card p-7 shadow-card">
              <h3 className="text-lg font-semibold">{b.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="How I Work" title="A five-step method">
          <ol className="relative space-y-8 border-l border-border pl-8">
            {workMethod.map((s) => (
              <li key={s.step} className="relative">
                <span className="absolute -left-[2.3rem] flex size-7 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-semibold text-ink-foreground">
                  {s.step}
                </span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </>
  );
}

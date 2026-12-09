import { createFileRoute } from "@tanstack/react-router";
import { profile, whatIBring, workMethod } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Nabil Al-Harethi | AI Strategy and Digital Transformation" },
      {
        name: "description",
        content:
          "From full-stack developer to AI strategist: how I combine business analysis, responsible AI governance, and human-centered product design in Växjö, Sweden.",
      },
      {
        property: "og:title",
        content: "About Nabil Al-Harethi | AI Strategy and Digital Transformation",
      },
      {
        property: "og:description",
        content:
          "Background in software development, interactive AI systems, AI and data strategy, digital transformation, and business studies.",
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
        intro={`I am an AI strategy and technology professional based in ${profile.location}. My background combines software development, interactive AI systems, AI and data strategy, digital transformation, and business studies.`}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr]">
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              I am especially interested in the space between technology and business. Many AI
              projects fail not because the technology is impossible, but because the organization
              lacks a clear strategy, users do not trust the system, or the solution does not fit
              real business processes.
            </p>
            <p>My goal is to help organizations adopt AI in a way that is practical, responsible, and valuable.</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-7">
            <p className="eyebrow">In short</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{profile.intro}</p>
          </div>
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="My Story" title="From Developer to AI Strategist">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              "I started with software development because I wanted to understand how technology is built. Through full-stack projects and internships, I gained experience with React, Next.js, TypeScript, ASP.NET Core, databases, APIs, and LLM-powered features.",
              "However, I realized that building technology is only one part of the problem. The bigger challenge is deciding what should be built, why it should be built, how it creates business value, and how people will actually use it.",
              "This led me to specialize in AI strategy, digital transformation, organizational change, AI innovation management, and UX design for AI.",
            ].map((p, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-7">
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section eyebrow="What I Bring" title="Four perspectives on every AI decision">
        <div className="grid gap-6 sm:grid-cols-2">
          {whatIBring.map((b) => (
            <div key={b.title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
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

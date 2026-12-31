import { createFileRoute } from "@tanstack/react-router";
import { profile, whatIBring, workMethod } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "AI product engineer and full-stack developer studying Interactive AI Systems at Linnaeus University in Växjö, Sweden.",
      },
      { property: "og:title", content: "About | Nabil Al-Harethi" },
      {
        property: "og:description",
        content:
          "AI product engineer and full-stack developer studying Interactive AI Systems at Linnaeus University in Växjö, Sweden.",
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
        title="About me"
        intro="I’m Nabil, an AI product engineer based in Växjö, Sweden. I like the part of engineering where a model’s answer becomes someone’s decision."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr]">
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              At SITA.dev I worked on an AI recruiting platform, from React interfaces to the data
              behind interview transcripts. At RedRiver I built web features and real-time updates
              in a .NET team.
            </p>
            <p>
              Today I’m studying Interactive AI Systems at Linnaeus University. I’m particularly
              interested in what an interface should show when a model is unsure.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-7">
            <p className="eyebrow">In short</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{profile.intro}</p>
          </div>
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="My Story" title="From software to interactive AI">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              "In my computer science degree I studied how software behaves. My thesis looked at 806 websites and the gap between a written rule and the access it allows.",
              "Working on real products taught me to follow a feature across the interface, the API and the database. A change to one field can affect the whole workflow.",
              "In my current research I use visualization to make model mistakes easier to find. PlotWitness lets you trace a change in accuracy all the way back to an individual answer.",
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

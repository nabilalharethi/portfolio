import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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

const questions = [
  { label: "Question 01", text: "Is our data actually ready for AI?", to: "/demos/ai-readiness" },
  { label: "Question 02", text: "What will this cost, and what does it return?", to: "/demos/roi-calculator" },
  { label: "Question 03", text: "Who checks the model before a customer sees it?", to: "/demos/document-review" },
  { label: "Question 04", text: "Can we prove it is governed and safe?", to: "/demos/governance" },
] as const;

function QuestionStack() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % questions.length), 3200);
    return () => clearInterval(id);
  }, []);
  const q = questions[i]!;
  return (
    <div className="relative mx-auto h-[88px] w-[min(92vw,380px)]">
      <div className="glass absolute inset-x-4 top-3 h-full rounded-2xl opacity-40" />
      <div className="glass absolute inset-x-2 top-1.5 h-full rounded-2xl opacity-70" />
      <Link
        key={q.label}
        to={q.to}
        className="glass motion-safe-anim absolute inset-0 flex items-center gap-3 rounded-2xl p-3 pr-4 [animation:card-in_500ms_ease-out_both]"
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-sm font-medium text-primary-foreground">
          0{i + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <span>{q.label}</span>
            <span>now</span>
          </span>
          <span className="mt-1.5 block text-[15px] font-medium leading-snug">{q.text}</span>
        </span>
      </Link>
    </div>
  );
}

const statement = [
  "You already know the difference:",
  "between AI that gets adopted and AI that gets shelved.",
  "Most projects don\u2019t fail on technology. They fail on strategy, trust, and fit with real work.",
  "I build the bridge: business case, human-centered design, and a technical plan that can actually ship.",
];

function Home() {
  const skills = skillGroups.flatMap((g) => g.items);
  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <video
          className="absolute inset-0 -z-20 size-full object-cover opacity-50 motion-reduce:hidden"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/hero-poster.jpg"
        >
          <source src="/hero.webm" type="video/webm" />
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <img
          src="/hero-poster.jpg"
          alt=""
          className="absolute inset-0 -z-20 hidden size-full object-cover opacity-50 motion-reduce:block"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/60 via-transparent to-background" />
        <div className="dither absolute inset-0 -z-10" />

        <p className="mt-24 max-w-xs px-5 text-[13px] leading-snug md:mt-28 md:px-8">
          AI strategy that feels like it was built for you.
          <br />
          <span className="text-muted-foreground">
            Responsible, measurable, and shipped with the people who use it.
          </span>
        </p>

        <div className="flex flex-1 flex-col items-center justify-center gap-10 px-5 pb-6 pt-10">
          <div className="flex flex-col items-center gap-4">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_0_60px_-10px] shadow-primary/70 transition-transform hover:scale-105"
            >
              Enter portfolio
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/resume"
              className="font-mono text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              or read the resume
            </Link>
          </div>
          <QuestionStack />
        </div>

        <h1
          aria-label="AI Strategy"
          className="display-xl select-none whitespace-nowrap px-4 pb-[0.12em] text-center leading-[0.95]"
        >
          ai<span className="text-primary">*</span>
          <span className="text-foreground/90">strategy</span>
        </h1>
        <p className="absolute right-5 top-28 hidden text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground md:right-8 md:block">
          {profile.location} · {profile.name}
        </p>
      </section>

      {/* STATEMENT */}
      <section className="container-page py-28 md:py-44">
        <div className="max-w-3xl font-display text-2xl font-medium leading-[1.12] tracking-[-0.025em] md:text-[2.6rem]">
          {statement.map((line, i) => (
            <p
              key={line}
              className="mt-5 first:mt-0"
              style={{ opacity: 1 - i * 0.22 }}
            >
              {i === 0 ? (
                <>
                  You already know the <em className="font-normal">difference:</em>
                </>
              ) : (
                line
              )}
            </p>
          ))}
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-border py-6" aria-hidden>
        <div className="motion-safe-anim flex w-max gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-wider text-muted-foreground [animation:marquee_60s_linear_infinite]">
          {[...skills, ...skills].map((s, i) => (
            <span key={i} className="inline-flex items-center gap-10">
              {s}
              <span className="text-primary">*</span>
            </span>
          ))}
        </div>
      </div>

      {/* WORK */}
      <Section
        eyebrow="Selected work"
        title="Case studies with strategy, design, and numbers"
        intro="Each project documents the problem, the solution, the architecture, the business case, the risks, and the roadmap."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p, i) => (
            <div key={p.slug} className={i % 2 === 1 ? "md:mt-16" : ""}>
              <ProjectCard project={p} />
            </div>
          ))}
        </div>
        <div className="mt-14">
          <Link
            to="/portfolio"
            className="link-underline inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider"
          >
            See the full portfolio
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </Section>

      {/* FOCUS */}
      <section className="container-page pb-20">
        <div className="grid gap-4 md:grid-cols-3">
          {focusCards.map((c, i) => (
            <div
              key={c.title}
              className="group rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/60 md:p-8"
            >
              <span className="font-mono text-xs text-primary">0{i + 1}</span>
              <h3 className="mt-10 font-display text-2xl font-semibold tracking-[-0.03em]">
                {c.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SKILLS */}
      <Section eyebrow="Core capabilities" title="Skills snapshot">
        <div className="grid gap-8 md:grid-cols-3">
          {skillGroups.map((g) => (
            <div key={g.group} className="border-t border-border pt-5">
              <h3 className="font-display text-lg font-semibold tracking-tight">{g.group}</h3>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* EDUCATION */}
      <Section eyebrow="Education and specialization" title="Where the method comes from">
        <div className="grid gap-4 lg:grid-cols-3">
          {education.map((e) => (
            <div key={e.degree} className="rounded-2xl border border-border bg-card p-7">
              <p className="font-mono text-xs text-muted-foreground">{e.period}</p>
              <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight">
                {e.degree}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{e.school}</p>
              <p className="eyebrow mt-5">{e.label}</p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {e.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

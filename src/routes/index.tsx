import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { insights } from "@/data/insights";
import { experience, education, focusCards, profile, skillGroups } from "@/data/site";
import { projects } from "@/data/projects";
import { ProjectCard, Section, Tag } from "@/components/site/primitives";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nabil Al-Harethi | AI Product Engineer" },
      {
        name: "description",
        content:
          "Nabil Al-Harethi, a full-stack engineer and MSc student in Interactive AI Systems in Växjö, Sweden. Explore applied AI projects and demos.",
      },
      {
        property: "og:title",
        content: "Nabil Al-Harethi | AI Product Engineer",
      },
      {
        property: "og:description",
        content: "I build interactive AI tools that people can test, question and correct.",
      },
    ],
  }),
  component: Home,
});

const questions = [
  {
    label: "Question 01",
    text: "Can a score stay the same while 516 answers flip?",
    slug: "plotwitness",
  },
  {
    label: "Question 02",
    text: "Should Line 4 wait for a late bus in Växjö?",
    slug: "transitmind",
  },
  { label: "Question 03", text: "Can eight choices teach a model your taste?", slug: "clayform" },
  { label: "Question 04", text: "How early can a cursor reveal your intent?", slug: "glide" },
  { label: "Question 05", text: "Which paper actually supports the answer?", slug: "papertrail" },
] as const;

function QuestionStack() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % questions.length), 3200);
    return () => clearInterval(id);
  }, [paused]);
  const q = questions[i]!;
  return (
    <div
      className="hero-questions relative mx-auto h-[88px] w-[min(92vw,380px)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={(e) => setPaused(e.currentTarget.contains(document.activeElement))}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="glass absolute inset-x-4 top-3 h-full rounded-2xl opacity-40" />
      <div className="glass absolute inset-x-2 top-1.5 h-full rounded-2xl opacity-70" />
      <Link
        key={q.label}
        to="/projects/$slug"
        params={{ slug: q.slug }}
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
  "I’m interested in the moment",
  "when a model’s answer becomes someone’s decision.",
  "What should a person see before trusting it?",
  "I build tools that let people inspect the evidence, change the assumptions and check the result.",
];

function Home() {
  const skills = skillGroups.flatMap((g) => g.items);
  return (
    <>
      {/* HERO */}
      <section className="site-hero relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <p className="mt-24 max-w-xs px-5 text-[13px] leading-snug md:mt-28 md:px-8">
          I’m Nabil, an AI product engineer in Sweden.
          <br />
          <span className="text-muted-foreground">
            I build interactive AI tools that people can test, question and correct.
          </span>
        </p>

        <div className="hero-stage flex flex-1 flex-col items-center justify-center gap-10 px-5 pb-6 pt-10">
          <video
            aria-hidden="true"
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
          <div className="hero-shade absolute inset-0 -z-10 bg-gradient-to-b from-background/60 via-transparent to-background" />
          <div className="dither absolute inset-0 -z-10" />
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
              className="hero-resume font-mono text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              or read the resume
            </Link>
          </div>
          <QuestionStack />
        </div>

        <h1
          aria-label="Applied AI"
          className="display-xl select-none whitespace-nowrap px-4 pb-[0.12em] text-center leading-[0.95]"
        >
          applied<span className="text-primary">*</span>
          <span className="text-foreground/90">ai</span>
        </h1>
        <p className="absolute right-5 top-28 hidden text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground md:right-8 md:block">
          {profile.location} · {profile.name}
        </p>
      </section>

      {/* STATEMENT */}
      <section className="container-page py-28 md:py-44">
        <div className="max-w-3xl font-display text-2xl font-medium leading-[1.12] tracking-[-0.025em] md:text-[2.6rem]">
          {statement.map((line, i) => (
            <p key={line} className="mt-5 first:mt-0" style={{ opacity: 1 - i * 0.13 }}>
              {i === 0 ? (
                <>
                  I’m interested in the <em className="font-normal">moment</em>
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
        title="Interactive AI systems"
        intro="Start with a question. Try the experiment, then inspect the decisions behind it."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {projects.slice(0, 6).map((p, i) => (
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
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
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

      <Section eyebrow="Experience" title="From interface to database">
        <div className="grid gap-6 md:grid-cols-2">
          {experience.map((job) => (
            <div key={job.company} className="rounded-2xl border border-border bg-card p-7">
              <p className="eyebrow">{job.dates}</p>
              <h3 className="mt-4 text-xl">{job.company}</h3>
              <p className="mt-2 text-sm font-medium">{job.title}</p>
              <p className="mt-4 text-muted-foreground">{job.work[0]}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section eyebrow="Writing" title="Notes from the work">
        {["ux-for-fallible-ai", "ai-demo-vs-ai-product", "human-in-the-loop-oversight"].map(
          (slug) => {
            const item = insights.find((a) => a.slug === slug)!;
            return (
              <Link
                key={slug}
                to="/insights/$slug"
                params={{ slug }}
                className="flex items-center justify-between gap-6 border-t border-border py-5 font-display text-xl hover:text-primary"
              >
                {item.title}
                <ArrowUpRight className="size-5 shrink-0" />
              </Link>
            );
          },
        )}
      </Section>
      {/* EDUCATION */}
      <Section eyebrow="Education and specialization" title="What I study">
        <div className="grid gap-4 lg:grid-cols-2">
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

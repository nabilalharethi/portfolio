import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Github, Linkedin, Mail } from "lucide-react";
import { education, profile, skillGroups, experience, highlights } from "@/data/site";
import { PageHeader, Section, Tag } from "@/components/site/primitives";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "Résumé | Nabil Al-Harethi" },
      {
        name: "description",
        content: "AI product engineering experience, projects and education in Sweden.",
      },
      { property: "og:title", content: "Résumé | Nabil Al-Harethi" },
      {
        property: "og:description",
        content: "AI product engineering experience, projects and education in Sweden.",
      },
    ],
  }),
  component: Resume,
});

function Resume() {
  return (
    <>
      <PageHeader
        eyebrow="Resume"
        title="Resume"
        intro={profile.name + " · " + profile.title + " · " + profile.location}
      />

      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={profile.cv}
            download
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <FileText className="size-5 text-primary" />
            Download CV
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Linkedin className="size-5 text-primary" />
            LinkedIn
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Github className="size-5 text-primary" />
            GitHub
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Mail className="size-5 text-primary" />
            Email
          </a>
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="Profile" title="Summary">
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {profile.intro}
          </p>
        </Section>
      </div>

      <Section eyebrow="Experience" title="Engineering internships">
        {experience.map((job) => (
          <article
            key={job.company}
            className="grid gap-6 border-t border-border py-8 md:grid-cols-[1fr_1.7fr]"
          >
            <div>
              <p className="eyebrow">{job.dates}</p>
              <h3 className="mt-4 text-xl">{job.title}</h3>
              <p className="mt-2 text-muted-foreground">{job.company} · Remote, Sweden</p>
            </div>
            <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
              {job.work.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </Section>
      <Section eyebrow="Projects" title="Selected engineering work">
        <div className="grid gap-5 md:grid-cols-2">
          {highlights.map(([name, tools, summary]) => (
            <article className="rounded-2xl border border-border bg-card p-7" key={name}>
              <p className="eyebrow">{tools}</p>
              <h3 className="mt-4 text-xl">{name}</h3>
              <p className="mt-3 text-muted-foreground">{summary}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section eyebrow="Education" title="Education and specialization">
        <div className="grid gap-6 lg:grid-cols-2">
          {education.map((e) => (
            <div key={e.degree} className="rounded-2xl border border-border bg-card p-7">
              <p className="font-mono text-xs text-muted-foreground">{e.period}</p>
              <h3 className="mt-3 text-base font-semibold leading-snug">{e.degree}</h3>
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

      <Section eyebrow="Capabilities" title="Core skills">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((g) => (
            <div key={g.group}>
              <h3 className="text-sm font-semibold">{g.group}</h3>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12">
          <Link
            to="/portfolio"
            className="inline-flex rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-accent"
          >
            View case studies
          </Link>
        </div>
      </Section>
    </>
  );
}

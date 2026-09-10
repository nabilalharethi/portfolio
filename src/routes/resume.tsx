import { createFileRoute, Link } from "@tanstack/react-router";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { education, profile, skillGroups, workExperience } from "@/data/site";
import { PageHeader, Section, Tag } from "@/components/site/primitives";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "Resume | Nabil Al-Harethi, Full Stack Developer" },
      {
        name: "description",
        content:
          "Resume of Nabil Al-Harethi — full-stack developer with experience in React, Next.js, Angular, and AI integration, based in Växjö, Sweden.",
      },
      { property: "og:title", content: "Resume | Nabil Al-Harethi" },
      {
        property: "og:description",
        content:
          "Profile summary, work experience, education, and core skills for a full-stack developer.",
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
        intro="Nabil Al-Harethi is a full-stack developer with production experience building user-facing web applications and integrating LLM-powered functionality."
      />

      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Linkedin className="size-5 text-primary" />
            LinkedIn
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Github className="size-5 text-primary" />
            GitHub
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Mail className="size-5 text-primary" />
            Email
          </a>
          <a
            href={`tel:${profile.phone.replace(/\s+/g, "")}`}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm font-semibold transition-colors hover:bg-accent"
          >
            <Phone className="size-5 text-primary" />
            {profile.phone}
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

      <Section eyebrow="Experience" title="Work experience">
        <div className="space-y-6">
          {workExperience.map((w) => (
            <div key={w.role + w.company} className="rounded-xl border border-border bg-card p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold leading-snug">{w.role}</h3>
                <p className="font-mono text-xs text-muted-foreground">{w.period}</p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {w.company} · {w.location}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                {w.items.map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-[0.5rem] size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {w.tools.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="Education" title="Education and specialization">
          <div className="grid gap-6 lg:grid-cols-3">
            {education.map((e) => (
              <div key={e.degree} className="rounded-xl border border-border bg-card p-7">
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
      </div>

      <Section eyebrow="Skills" title="Core skills">
        <div className="grid gap-8 md:grid-cols-3">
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
      </Section>

      <div className="bg-surface py-2">
        <Section eyebrow="Languages" title="Languages">
          <div className="flex flex-wrap gap-6">
            {profile.languages.map((l) => (
              <div key={l.name} className="text-sm">
                <span className="font-semibold">{l.name}:</span>{" "}
                <span className="text-muted-foreground">{l.level}</span>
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
      </div>
    </>
  );
}

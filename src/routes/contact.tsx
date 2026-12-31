import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Github, FileText, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Nabil Al-Harethi" },
      {
        name: "description",
        content:
          "Contact Nabil Al-Harethi about applied AI engineering, visualization and research collaborations.",
      },
      { property: "og:title", content: "Contact | Nabil Al-Harethi" },
      {
        property: "og:description",
        content:
          "Contact Nabil Al-Harethi about applied AI engineering, visualization and research collaborations.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });

  const field =
    "mt-2 w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/25";

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Contact"
        intro="Get in touch about applied AI engineering, full-stack development or a research collaboration. I’m based in Växjö, Sweden."
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-2xl border border-border bg-card p-7 shadow-card md:p-9">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const subject = "Portfolio inquiry from " + form.name;
                const body = [
                  form.message,
                  "",
                  [form.name, form.company].filter(Boolean).join(" · "),
                  form.email,
                ].join("\n");
                window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              }}
              className="space-y-5"
            >
              <div>
                <label htmlFor="name" className="text-sm font-medium">
                  Name
                </label>
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="company" className="text-sm font-medium">
                  Company
                </label>
                <input
                  id="company"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="message" className="text-sm font-medium">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className={field}
                />
              </div>
              <button
                type="submit"
                className="inline-flex rounded-md bg-ink px-5 py-3 text-sm font-semibold text-ink-foreground transition-colors hover:bg-ink/90"
              >
                Open email draft
              </button>
              <p className="text-xs text-muted-foreground">
                This opens your email app. Review the draft there and press Send. You can also use
                the email address on this page.
              </p>
            </form>
          </div>

          <div className="space-y-4">
            <a
              href={`mailto:${profile.email}`}
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <Mail className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">Email</span>
                <span className="mt-1 block text-sm text-muted-foreground">{profile.email}</span>
              </span>
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <Linkedin className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">LinkedIn</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Connect and message me directly
                </span>
              </span>
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <Github className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">GitHub</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Browse the source code
                </span>
              </span>
            </a>
            <Link
              to="/resume"
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <FileText className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">Resume</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Profile summary and capabilities
                </span>
              </span>
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Calendar, FileText, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Nabil Al-Harethi | AI Strategy and Product Roles" },
      {
        name: "description",
        content:
          "Get in touch about AI strategy, technical product management, digital transformation, and AI solutions roles or projects in Sweden.",
      },
      { property: "og:title", content: "Contact Nabil Al-Harethi | AI Strategy and Product Roles" },
      {
        property: "og:description",
        content: "Email, LinkedIn, and a short message form.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });

  const field =
    "mt-2 w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/25";

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Contact"
        intro="I am open to opportunities within AI strategy, technical product management, digital transformation, and AI solutions. If you want to discuss a role, project, or collaboration, feel free to contact me."
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-2xl border border-border bg-card p-7 shadow-card md:p-9">
            {sent ? (
              <div>
                <h2 className="text-xl font-semibold">Thank you for your message.</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  I will reply as soon as possible.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", company: "", message: "" });
                  }}
                  className="mt-6 rounded-md border border-border px-4 py-2.5 text-sm font-semibold hover:bg-accent"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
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
                  Send Message
                </button>
                <p className="text-xs text-muted-foreground">
                  This form confirms your message on screen. Connect it to email delivery whenever
                  you want messages to reach your inbox automatically.
                </p>
              </form>
            )}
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
              href={profile.calendar}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <Calendar className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">Book a call</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  30 minutes to discuss a role or project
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

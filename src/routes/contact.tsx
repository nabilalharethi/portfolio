import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Calendar, FileText, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/site";
import { PageHeader, Section } from "@/components/site/primitives";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Nabil Al-Harethi | Full Stack Developer" },
      {
        name: "description",
        content:
          "Get in touch about full-stack developer roles or AI-integration projects in Sweden.",
      },
      { property: "og:title", content: "Contact Nabil Al-Harethi | Full Stack Developer" },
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
        intro="I am open to full-stack developer roles and AI-integration projects. If you want to discuss a role, project, or collaboration, feel free to contact me."
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">

          <div className="space-y-4">
            <a
              href={`mailto:${profile.email}`}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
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
              className="flex items-start gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
            >
              <Linkedin className="mt-0.5 size-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">LinkedIn</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Connect and message me directly
                </span>
              </span>
            </a>
  
            <Link
              to="/resume"
              className="flex items-start gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:bg-accent"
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

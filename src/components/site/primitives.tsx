import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Project, SimpleTable } from "@/data/projects";

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="border-b-2 border-border bg-background">
      <div className="container-page py-16 md:py-24">
        {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
        <h1 className="mt-5 max-w-4xl font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
        )}
      </div>
    </section>
  );
}

export function Section({
  eyebrow,
  title,
  intro,
  children,
  className,
}: {
  eyebrow?: string;
  title?: string;
  intro?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("container-page py-14 md:py-20", className)}>
      {(eyebrow || title) && (
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
          {title && (
            <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tighter md:text-5xl">
              {title}
            </h2>
          )}
          {intro && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{intro}</p>}
        </div>
      )}
      {children && <div className={cn(title || eyebrow ? "mt-10" : "")}>{children}</div>}
    </section>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center border border-border bg-background px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
      {children}
    </span>
  );
}


export function BulletList({ items, columns = 1 }: { items: string[]; columns?: 1 | 2 }) {
  return (
    <ul
      className={cn(
        "grid gap-x-8 gap-y-2.5 text-sm leading-relaxed text-muted-foreground",
        columns === 2 && "sm:grid-cols-2",
      )}
    >
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-[0.5rem] size-1.5 shrink-0 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function DataTable({ table }: { table: SimpleTable }) {
  return (
    <figure className="overflow-hidden border-2 border-border bg-card">
      <figcaption className="border-b-2 border-border px-5 py-3.5 font-display text-sm font-extrabold uppercase tracking-tight">
        {table.title}
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead>
            <tr className="bg-surface text-left">
              {table.headers.map((h) => (
                <th
                  key={h}
                  className="border-b-2 border-border px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-foreground"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join("|")} className="align-top">
                {row.map((cell, i) => (
                  <td
                    key={i}
                    className={cn(
                      "border-b border-border/20 px-5 py-3",
                      i === 0 ? "font-semibold text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && (
        <p className="px-5 py-3 text-xs leading-relaxed text-muted-foreground">{table.note}</p>
      )}
    </figure>
  );
}

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-border bg-card p-5">
      <p className="font-display text-3xl font-extrabold tracking-tighter text-foreground">
        {value}
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function ProjectCard({ project, detailed = false }: { project: Project; detailed?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden border-2 border-border bg-card transition-colors hover:bg-surface">
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        className="block aspect-[16/9] overflow-hidden border-b-2 border-border bg-surface"
      >
        <img
          src={project.image}
          alt={`${project.cardTitle} case study preview`}
          loading="lazy"
          width={1280}
          height={800}
          className="size-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
        />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-extrabold uppercase leading-tight tracking-tight">
          <Link to="/projects/$slug" params={{ slug: project.slug }}>
            {project.cardTitle}
          </Link>
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>

        {detailed && (
          <dl className="mt-5 space-y-3 border-t-2 border-border pt-5 text-sm">
            <div>
              <dt className="eyebrow">Role</dt>
              <dd className="mt-1 text-muted-foreground">{project.role}</dd>
            </div>
            <div>
              <dt className="eyebrow">Deliverables</dt>
              <dd className="mt-1 text-muted-foreground">
                {project.deliverables.slice(0, 4).join(", ")}
              </dd>
            </div>
          </dl>
        )}

        <Link
          to="/projects/$slug"
          params={{ slug: project.slug }}
          className="mt-6 inline-flex items-center gap-2 self-start bg-ink px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          View Case Study
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}


export function Diagram({ content }: { content: string }) {
  return (
    <pre className="overflow-x-auto border-2 border-border bg-ink p-6 font-mono text-[12.5px] leading-relaxed text-ink-foreground">

      {content}
    </pre>
  );
}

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
    <section className="relative border-b border-border">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="container-page relative pt-36 pb-16 md:pt-44 md:pb-24">
        {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
        <h1 className="mt-5 max-w-4xl font-display text-5xl font-semibold leading-[0.92] tracking-[-0.045em] md:text-8xl">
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
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[0.98] tracking-[-0.04em] md:text-5xl">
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
    <span className="inline-flex items-center rounded-full border border-border bg-foreground/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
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
    <figure className="overflow-hidden rounded-2xl border border-border bg-card">
      <figcaption className="border-b border-border px-5 py-3.5 font-display text-sm font-semibold tracking-tight">
        {table.title}
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead>
            <tr className="bg-surface text-left">
              {table.headers.map((h) => (
                <th
                  key={h}
                  className="border-b border-border px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-wider text-foreground"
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
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="font-display text-3xl font-semibold tracking-tighter text-primary">
        {value}
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function ProjectCard({ project, detailed = false }: { project: Project; detailed?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/30">
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        className="relative block aspect-[4/3] overflow-hidden bg-surface"
      >
        {/* Replace the image files in src/assets with your new artwork (see prompts). */}
        <img
          src={project.image}
          alt={`${project.cardTitle} case study preview`}
          loading="lazy"
          width={1280}
          height={960}
          className="size-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
          <h3 className="max-w-[16ch] font-display text-2xl font-semibold leading-[1.02] tracking-[-0.03em]">
            {project.cardTitle}
          </h3>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 transition-all duration-300 group-hover:opacity-100">
            <ArrowRight className="size-4 -rotate-45" />
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>

        {detailed && (
          <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
            <div>
              <dt className="eyebrow">Role</dt>
              <dd className="mt-1.5 text-muted-foreground">{project.role}</dd>
            </div>
            <div>
              <dt className="eyebrow">Deliverables</dt>
              <dd className="mt-1.5 text-muted-foreground">
                {project.deliverables.slice(0, 4).join(", ")}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </article>
  );
}


export function Diagram({ content }: { content: string }) {
  return (
    <pre className="overflow-x-auto rounded-2xl border border-border bg-card p-6 font-mono text-[12.5px] leading-relaxed text-foreground/85">

      {content}
    </pre>
  );
}

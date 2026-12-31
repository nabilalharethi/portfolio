import type { ReactNode } from "react";

export type VizSpec = {
  /** Munzner: what — the data abstraction (items and attributes). */
  what: string;
  /** Munzner: why — the abstract task the reader performs. */
  why: string;
  /** Munzner: how — the idiom, marks and channels. */
  how: string;
};

export function VizFigure({
  number,
  title,
  spec,
  children,
  legend,
}: {
  number: string;
  title: string;
  spec: VizSpec;
  children: ReactNode;
  legend?: ReactNode;
}) {
  return (
    <figure className="min-w-0 border-2 border-border bg-card">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-border px-5 py-4">
        <h3 className="font-display text-sm font-semibold tracking-tight">
          <span className="mr-2 font-mono text-xs font-medium text-primary">{number}</span>
          {title}
        </h3>
        {legend}
      </div>
      <div className="overflow-x-auto px-3 py-5 sm:px-5">
        <div className="min-w-[490px]">{children}</div>
      </div>
      <figcaption className="grid gap-3 border-t-2 border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground sm:grid-cols-3">
        <p>
          <span className="eyebrow block text-foreground">What — data</span>
          {spec.what}
        </p>
        <p>
          <span className="eyebrow block text-foreground">Why — task</span>
          {spec.why}
        </p>
        <p>
          <span className="eyebrow block text-foreground">How — idiom</span>
          {spec.how}
        </p>
      </figcaption>
    </figure>
  );
}

export function VizLegend({ items }: { items: { label: string; className: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-4">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2 font-mono text-[0.7rem] uppercase">
          <span className={`inline-block size-2.5 border border-ink ${i.className}`} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

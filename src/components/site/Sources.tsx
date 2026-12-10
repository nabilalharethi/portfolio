import { ExternalLink } from "lucide-react";
import type { Source } from "@/data/sources";

export function Sources({ items }: { items: Source[] }) {
  return (
    <section className="mt-8 rounded-2xl border border-border bg-surface p-6 md:p-7">
      <h2 className="text-sm font-bold tracking-tight">Sources and data</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        This demo uses freely available public data, registers and published case studies. Nothing
        here is invented client work.
      </p>
      <ul className="mt-5 space-y-4">
        {items.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-start gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {s.title}
              <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            </a>
            <p className="text-xs text-muted-foreground">{s.publisher}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { insights } from "@/data/insights";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const index = insights.findIndex((a) => a.slug === params.slug);
    if (index === -1) throw notFound();
    return {
      article: insights[index]!,
      next: insights[(index + 1) % insights.length]!,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Article not found" }, { name: "robots", content: "noindex" }] };
    }
    const { article } = loaderData;
    return {
      meta: [
        { title: `${article.title} | Nabil Al-Harethi` },
        { name: "description", content: article.standfirst.slice(0, 155) },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.takeaway },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Article,
});

function Article() {
  const { article, next } = Route.useLoaderData();

  return (
    <article>
      <header className="border-b-2 border-border bg-background">
        <div className="container-page py-14 md:py-20">
          <Link
            to="/insights"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            All insights
          </Link>
          <p className="eyebrow mt-8 text-primary">{article.category}</p>
          <h1 className="mt-4 max-w-4xl font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tighter md:text-6xl">
            {article.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {article.standfirst}
          </p>
          <p className="mt-8 font-mono text-xs uppercase text-muted-foreground">
            {article.minutes} min read · {article.references.length} sources cited
          </p>
        </div>
      </header>

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-20">
        <div className="min-w-0">
          <p className="border-l-4 border-primary bg-surface p-5 font-display text-lg font-bold uppercase leading-snug tracking-tight">
            {article.takeaway}
          </p>

          <div className="mt-12 space-y-12">
            {article.sections.map((s, i) => (
              <section key={s.heading}>
                <h2 className="font-display text-xl font-extrabold uppercase leading-tight tracking-tight md:text-2xl">
                  <span className="mr-3 font-mono text-sm font-medium text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.heading}
                </h2>
                <div className="mt-5 space-y-5 text-base leading-relaxed text-muted-foreground">
                  {s.paragraphs.map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                {s.list && (
                  <dl className="mt-6 divide-y-2 divide-border border-2 border-border">
                    {s.list.map((item) => (
                      <div key={item.label} className="grid gap-1 p-4 sm:grid-cols-[180px_1fr] sm:gap-5">
                        <dt className="font-mono text-xs uppercase text-foreground">{item.label}</dt>
                        <dd className="text-sm leading-relaxed text-muted-foreground">{item.text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            ))}
          </div>

          <section className="mt-14">
            <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">
              What the research says
            </h2>
            <div className="mt-5 overflow-x-auto border-2 border-border">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-border bg-surface">
                    <th className="p-3 font-mono text-xs uppercase">Finding</th>
                    <th className="p-3 font-mono text-xs uppercase">Evidence</th>
                    <th className="p-3 font-mono text-xs uppercase">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {article.evidence.map((row) => (
                    <tr key={row.finding} className="border-b border-border last:border-0">
                      <td className="p-3 align-top font-medium">{row.finding}</td>
                      <td className="p-3 align-top text-muted-foreground">{row.detail}</td>
                      <td className="p-3 align-top font-mono text-xs text-muted-foreground">
                        {row.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14 border-2 border-border bg-surface p-6">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-tight">
              How I apply this in practice
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              {article.practice.map((p) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 bg-primary" />
                  {p}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-tight">
              References
            </h2>
            <ol className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
              {article.references.map((r) => (
                <li key={r.id} className="flex gap-3">
                  <span className="font-mono text-xs text-primary">[{r.id}]</span>
                  <span>
                    {r.authors} ({r.year}). <span className="text-foreground">{r.title}</span>.{" "}
                    <em>{r.venue}</em>.{" "}
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-mono text-xs uppercase text-foreground underline decoration-primary decoration-2 underline-offset-4"
                    >
                      Source
                      <ExternalLink className="size-3" />
                    </a>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border-2 border-border p-5">
            <p className="eyebrow text-primary">In this article</p>
            <ol className="mt-4 space-y-2 text-sm">
              {article.sections.map((s, i) => (
                <li key={s.heading} className="flex gap-3 text-muted-foreground">
                  <span className="font-mono text-xs text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.heading}
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 border-2 border-border bg-ink p-5 text-ink-foreground">
            <p className="eyebrow text-primary">Next</p>
            <p className="mt-3 font-display text-base font-bold uppercase leading-snug">
              {next.title}
            </p>
            <Link
              to="/insights/$slug"
              params={{ slug: next.slug }}
              className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase underline decoration-primary decoration-2 underline-offset-4"
            >
              Read next
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-6 border-2 border-border p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              The case studies apply this thinking end to end, from readiness audit to governance
              dashboard.
            </p>
            <Link
              to="/portfolio"
              className="mt-4 inline-flex border-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs uppercase text-ink-foreground hover:bg-primary hover:text-ink"
            >
              View projects
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}

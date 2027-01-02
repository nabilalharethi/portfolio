import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import type { Listing } from "@/data/projects";
import type { Research } from "@/data/research";
import { languages, questions, recorded } from "@/data/recorded";
import { TransferDecision } from "./TransferDecision";
import { Tag } from "./primitives";

const action =
  "inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105";
const secondary =
  "inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent";

function AnswerExperiment() {
  const [layout, setLayout] = useState(3);
  const [language, setLanguage] = useState(0);
  const [question, setQuestion] = useState(0);
  const [highlight, setHighlight] = useState(-1);
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  const colors = ["var(--foreground)", "var(--flip-loss)", "var(--flip-gain)", "var(--flip-off)"];
  const outcomes = ["Right twice", "Lost", "Gained", "Wrong twice"];
  const paths = ["", "", "", ""];
  recorded.forEach((row, i) => {
    questions.forEach((_, j) => {
      const key = row[5 * j];
      const code = (row[5 * j + 1] === key ? 0 : 2) + (row[5 * j + 1 + layout] === key ? 0 : 1);
      counts[code] = counts[code]! + 1;
      paths[code] += `M${j * 12} ${i * 14}h10v12h-10z`;
    });
  });
  const row = recorded[language]!.slice(question * 5, question * 5 + 5);
  const letter = (v: string) => "ABCD"[Number(v) - 1];
  const score = counts[0] + counts[2];
  const flips = counts[1] + counts[2];
  const field = "rounded-lg border border-border bg-background px-2 py-2 text-sm text-foreground";
  return (
    <section className="container-page pb-16">
      <div className="rounded-2xl border border-border bg-card p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="eyebrow">mT0-small · Belebele</p>
            <h2 className="mt-3 text-2xl md:text-4xl">Same questions, different order</h2>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Compare answer layouts">
            {[1, 2, 3].map((n) => (
              <button
                type="button"
                className="rounded-full border border-border px-3 py-2 font-mono text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                aria-pressed={layout === n}
                key={n}
                onClick={() => setLayout(n)}
              >
                1 vs {n + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-3" aria-live="polite">
          {[
            [277, "Layout 1 correct"],
            [score, `Layout ${layout + 1} correct`],
            [flips, "Switched correctness"],
          ].map(([value, label], i) => (
            <div key={label} className="border-t border-border pt-3">
              <strong
                className={`font-display text-4xl font-semibold tracking-tight md:text-6xl ${i === 2 ? "text-primary" : ""}`}
              >
                {value}
              </strong>
              <p className="mt-2 text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
        <p className="mb-5 mt-6 text-sm text-muted-foreground">
          Each square is one answer. Rows show 16 languages and columns show 64 questions. Pick a
          square to inspect the model’s choices.
        </p>
        <svg
          className="w-full cursor-crosshair touch-pan-y"
          viewBox="-3 -3 772 228"
          role="img"
          aria-label={`${flips} of 1,024 answers switched correctness. Select a language and question below for details.`}
          onClick={(e) => {
            const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.getScreenCTM()!.inverse(),
            );
            setLanguage(Math.max(0, Math.min(15, Math.floor(point.y / 14))));
            setQuestion(Math.max(0, Math.min(63, Math.floor(point.x / 12))));
          }}
        >
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={colors[i]}
              opacity={highlight < 0 || highlight === i ? 1 : 0.17}
            />
          ))}
          <rect
            x={question * 12 - 1}
            y={language * 14 - 1}
            width={12}
            height={14}
            fill="none"
            stroke="var(--card)"
            strokeWidth="4"
          />
          <rect
            x={question * 12 - 2}
            y={language * 14 - 2}
            width={14}
            height={16}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.8"
          />
        </svg>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Highlight outcomes">
          {outcomes.map((key, i) => (
            <button
              type="button"
              key={key}
              aria-pressed={highlight === i}
              onClick={() => setHighlight(highlight === i ? -1 : i)}
              className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs hover:bg-accent aria-pressed:border-foreground"
            >
              <span className="size-2.5" style={{ background: colors[i] }} />
              {key} <strong>{counts[i]}</strong>
            </button>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-end gap-3 border-t border-border pt-6">
          <label className="grid gap-1 text-sm">
            Language
            <select
              className={field}
              value={language}
              onChange={(e) => setLanguage(+e.target.value)}
            >
              {languages.map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Question
            <select
              className={field}
              value={question}
              onChange={(e) => setQuestion(+e.target.value)}
            >
              {questions.map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <p className="py-2 text-sm">
            Correct answer <strong>{letter(row[0]!)}</strong>
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
          {[0, 1, 2, 3].map((i) => {
            const choice = row[i + 1]!;
            const hit = choice === row[0];
            return (
              <div
                key={i}
                className={`rounded-lg border p-3 ${i === 0 || layout === i ? "border-foreground/50" : "border-border"}`}
              >
                <span className="eyebrow">Layout {i + 1}</span>
                <p className="mt-2 font-medium">
                  Picked {letter(choice)} · {hit ? "Right" : "Wrong"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Slot {((Number(choice) - 1 - i + 4) % 4) + 1} of 4
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Letters follow the original answer. Slots show where it appeared on screen. Changing the
          selected case keeps the overall counts fixed.
        </p>
      </div>
    </section>
  );
}

function CrawlerData() {
  return (
    <section className="container-page pb-12">
      <h2 className="mb-5 text-2xl">Configurations across 806 domains</h2>
      {["5", "4b", "4a", "3", "2", "1"].map((tier, i) => {
        const n = [163, 7, 0, 69, 4, 563][i]!;
        return (
          <div
            className="grid grid-cols-[4rem_1fr_6rem] items-center gap-4 py-2 text-sm"
            key={tier}
          >
            <span>Tier {tier}</span>
            <div className="h-4 bg-muted">
              <div className="h-full bg-primary" style={{ width: `${(n / 806) * 100}%` }} />
            </div>
            <span className="text-right font-mono">
              {n} · {((n / 806) * 100).toFixed(1)}%
            </span>
          </div>
        );
      })}
    </section>
  );
}

export function ResearchPage({ project: p, next }: { project: Research; next: Listing }) {
  const plot = p.slug === "plotwitness";
  const transit = p.slug === "transitmind";
  const clay = p.slug === "clayform";
  const audit = p.slug === "crawler-audit";
  return (
    <>
      <header className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute -top-40 right-0 -z-10 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="container-page grid items-center gap-10 pb-12 pt-28 md:pt-36 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Portfolio
            </Link>
            <p className="eyebrow mt-9 text-primary">
              {plot || transit || clay || p.slug === "afterclass"
                ? "Independent research project"
                : audit
                  ? "Computer science degree project"
                  : "Interactive prototype"}
            </p>
            <h1 className="mt-4 break-words font-display text-[clamp(2.35rem,8vw,5.75rem)] font-semibold leading-[.98] tracking-[-.05em]">
              {p.cardTitle}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {p.summary}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {p.demo && (
                <a className={action} href={p.demo}>
                  {plot
                    ? "Explore Answer Atlas"
                    : transit || p.slug === "afterclass"
                      ? "Open simulator"
                      : "Try the demo"}
                  <ArrowUpRight className="size-4" />
                </a>
              )}
              {(clay || plot) && (
                <a
                  className={secondary}
                  href={clay ? p.demo + "#design" : "/research/plotwitness/studio.html#research"}
                >
                  {clay ? "Describe a form" : "Research analyst"}
                </a>
              )}
              {clay && p.demo && (
                <a className={secondary} href={p.demo + "#study"}>
                  Try the study
                </a>
              )}
              {p.repository && (
                <a className={p.demo ? secondary : action} href={p.repository}>
                  View on GitHub
                </a>
              )}
              {p.download && (
                <a className={secondary} download href={p.download}>
                  <Download className="size-4" />
                  {plot ? "Offline workspace" : "Source ZIP"}
                </a>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </div>
          {plot ? (
            <div className="border-l border-border py-3 pl-6 md:pl-10">
              <p className="eyebrow">Layout 1 vs 4 · mT0-small</p>
              <p className="mt-4 font-display text-[clamp(2.8rem,6vw,5.8rem)] font-semibold leading-none tracking-[-.05em]">
                277 <span className="text-primary">=</span> 277
              </p>
              <p className="mt-4 max-w-sm text-base leading-relaxed">
                Both layouts scored 277 out of 1,024. Only 19 cases were right in both. The 258
                gains exactly offset the 258 losses.
              </p>
            </div>
          ) : (
            <img
              src={p.image}
              alt={
                transit
                  ? "Line 3 from Linnéuniversitetet connects with Line 4 at Växjö station"
                  : p.cardTitle + " project preview"
              }
              className="w-full rounded-2xl border border-border bg-surface object-contain"
            />
          )}
        </div>
      </header>
      {plot && <AnswerExperiment />}
      {transit && <TransferDecision />}
      {audit && <CrawlerData />}
      <div className="container-page">
        {[
          [p.question, p.method],
          ...(transit
            ? [
                [
                  "How accurate was the forecast?",
                  "On 235,998 held-out forecasts, carrying the latest delay forward gave a mean absolute error of 59.8 seconds. The graph model brought that down to 35.3 seconds, a 41% reduction. This measures departure prediction error. Passenger outcomes are a separate simulation.",
                ],
              ]
            : []),
          ...(p.slug === "afterclass"
            ? [
                [
                  "When will the seats fill?",
                  "I used 4,096 simulated walks to estimate travel times, then sampled 256 possible outcomes for each plan. In 701 snapshots taken while seats were filling and everyone followed the advice, the forecast was off by 1.14 seats on average. A fixed walking speed gave an error of 4.19 seats. These results describe the simulation. Testing on campus is still ahead.",
                ],
              ]
            : []),
          ...(clay
            ? [
                [
                  "Can you describe a shape in words?",
                  "Apply the Tall jade example, then ask “Halve the last change to the opening and add a little twist.” The preview shows each change and explains how the tool calculated it. Hold a feature to protect it or choose an earlier version to try a different idea. Only the current description goes to DeepSeek via OrcaRouter. The study runs separately.",
                ],
                [
                  "Which design would you keep?",
                  "Make eight choices in each of two rounds. One round adapts the questions to your taste. The other draws random pairs after the first question. Pick a final design before you see which method made it. A second study lets you test whether revising choices or focusing on a feature gives you more control. Responses stay in your tab unless you save a file.",
                ],
              ]
            : []),
          [audit ? "What I found" : "What to try", p.tryIt],
          ...(plot
            ? [
                [
                  "How stable is the result?",
                  "I resampled the 64 source questions 5,000 times, keeping each question’s translations together. In layouts 1 and 4, 50.39% of cases switched correctness. The exploratory 95% interval runs from 45.02% to 55.76%. The accuracy change was zero percentage points, with an interval from −11.13 to +11.04.",
                ],
                [
                  "Where did answers change?",
                  "Pick a language to see how many answers went from right to wrong and how many improved. To analyse your own CSV, use the Python tool to load it into SQLite on your computer. Open the small summary file in Answer Atlas to compare groups without loading the raw rows into your browser.",
                ],
                [
                  "Does the result hold?",
                  "French gained eight correct answers from Layout 2 to Layout 4. Start from Layout 1 and Swedish and Arabic tie for the largest gain. The research analyst lets you test both comparisons in one plan. Select any finding to inspect its chart, then save an offline note with the exact values.",
                ],
                [
                  "Ask a question in your language",
                  "Try “Vilket språk ökade mest från Layout 2 till Layout 4?” Review the question, labels and previous operation before sending them to DeepSeek via OrcaRouter. Correct the proposal if needed. PlotWitness calculates the answer on your device. In this example, French went from 11 to 19 correct answers.",
                ],
              ]
            : []),
          ["Limits", p.limits],
          ["My role", p.role + " · " + p.tools.join(", ")],
        ].map(([title, body]) => (
          <section
            key={title}
            className="grid gap-5 border-t border-border py-10 md:grid-cols-[1fr_2fr] md:gap-16"
          >
            <h2 className="text-xl">{title}</h2>
            <div className="max-w-2xl leading-relaxed text-muted-foreground">
              <p>{body}</p>
              {p.slug === "afterclass" && title === "When will the seats fill?" && (
                <div className="mt-4 flex flex-wrap gap-5 text-foreground">
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v2/96/mixed/typical/none/100/coordinated/campus/routes/135/forecast/UB/all"
                    }
                  >
                    Compare forecast and replay
                  </a>
                  <a className="link-underline" href="/research/afterclass/pilot.html">
                    Try the pilot worksheet
                  </a>
                </div>
              )}
              {p.slug === "afterclass" && title === "What to try" && (
                <div className="mt-4 flex flex-wrap gap-5 text-foreground">
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v9/96/mixed/typical/none/100/coordinated/campus/routes/0/K/D/30/any/75/2/auto"
                    }
                  >
                    Plan a study break
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v4/96/mixed/typical/none/100/coordinated/campus/routes/39/31/walk/5/day"
                    }
                  >
                    Follow Student #31
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v5/96/mixed/typical/none/100/coordinated/campus/routes/228/UB/0/warm/0"
                    }
                  >
                    Walk through Lugnet
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v6/96/mixed/typical/none/100/coordinated/campus/routes/228/UB/0/warm/31/across"
                    }
                  >
                    See Student #31 at the desk
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v8/96/mixed/typical/none/100/coordinated/campus/routes/228/UB/0/warm/31/close"
                    }
                  >
                    See Student #31 up close
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v7/96/mixed/typical/none/100/coordinated/campus/routes/228/UB/0/warm/31/typing"
                    }
                  >
                    Watch Student #31 type
                  </a>
                  <a
                    className="link-underline"
                    href={p.demo + "#v3/96/mixed/typical/none/100/coordinated/eye/routes/40/warm/1"}
                  >
                    Watch arrivals at eye level
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.demo +
                      "#v2/96/mixed/typical/none/100/coordinated/campus/routes/85/inside/UB/all"
                    }
                  >
                    See the library floor plans
                  </a>
                </div>
              )}
              {transit && title === "How accurate was the forecast?" && (
                <a
                  className="link-underline mt-4 inline-block text-foreground"
                  href={p.demo + "#report"}
                >
                  Read the model report
                </a>
              )}
              {transit && title === "What to try" && (
                <a
                  className="link-underline mt-4 inline-block text-foreground"
                  href={p.demo + "#live"}
                >
                  Try the Slussen transfer
                </a>
              )}
              {plot && title === "How stable is the result?" && (
                <a
                  href={p.demo + "#uncertainty"}
                  className="link-underline mt-4 inline-block text-foreground"
                >
                  Explore the intervals
                </a>
              )}
              {clay && title === "Can you describe a shape in words?" && (
                <a
                  className="link-underline mt-4 inline-block text-foreground"
                  href={p.demo + "#design"}
                >
                  Preview a design with DeepSeek
                </a>
              )}
              {clay && title === "Which design would you keep?" && (
                <div className="mt-5 flex flex-wrap gap-5 text-foreground">
                  <a className="link-underline" href={p.demo + "#study"}>
                    Compare adaptive and random questions
                  </a>
                  <a className="link-underline" href={p.demo + "#guided"}>
                    Test manual controls
                  </a>
                </div>
              )}
              {plot && title === "Where did answers change?" && (
                <div className="mt-5 flex flex-wrap gap-5 text-foreground">
                  <a className="link-underline" href={p.demo + "#database"}>
                    Compare languages
                  </a>
                  <a
                    className="link-underline"
                    href="https://nabilalharethi.github.io/plotwitness/PlotWitness-Data.zip"
                  >
                    Download the SQLite tool and example
                  </a>
                </div>
              )}
              {plot && title === "Does the result hold?" && (
                <a
                  href="/research/plotwitness/studio.html#research"
                  className="link-underline mt-4 inline-block text-foreground"
                >
                  Try an investigation
                </a>
              )}
              {plot && title === "Ask a question in your language" && (
                <a
                  href="/research/plotwitness/studio.html#ask"
                  className="link-underline mt-4 inline-block text-foreground"
                >
                  Open Ask the data
                </a>
              )}
              {plot && title === "Limits" && (
                <div className="mt-5 flex flex-wrap gap-5 text-foreground">
                  <a
                    className="link-underline"
                    href={p.repository + "/tree/main/PlotWitness/examples/order"}
                  >
                    Recorded predictions
                  </a>
                  <a
                    className="link-underline"
                    href={
                      p.repository +
                      "/blob/main/PlotWitness/research/PlotWitness-Answer-Order-Study.pdf"
                    }
                  >
                    Research draft
                  </a>
                </div>
              )}
            </div>
          </section>
        ))}
        <div className="border-t border-border py-10">
          <p className="eyebrow">Next project</p>
          <Link
            className="mt-2 inline-flex items-center gap-2 text-xl font-semibold hover:text-primary"
            to="/projects/$slug"
            params={{ slug: next.slug }}
          >
            {next.cardTitle}
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </>
  );
}

import { useState } from "react";

// The campus trip in the TransitMind replay, 4 Nov 2026. Rounded to match the
// simulator's display. Only the full simulator recomputes other assumptions.
const choices = [
  { hold: 0, risk: 71, cost: 175.7 },
  { hold: 30, risk: 59, cost: 161.2 },
  { hold: 60, risk: 45, cost: 142.3 },
  { hold: 90, risk: 32, cost: 127.3 },
  { hold: 120, risk: 22, cost: 119.9 },
  { hold: 150, risk: 14, cost: 117.8 },
  { hold: 180, risk: 10, cost: 123.5 },
];
const best = choices.reduce((a, b) => (a.cost < b.cost ? a : b));
const seconds = (s: number) =>
  [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");

export function TransferDecision() {
  const [active, setActive] = useState(0);
  const [showRecord, setShowRecord] = useState(false);
  const choice = choices[active]!;
  const departure = "11:" + seconds(45 * 60 + choice.hold);
  const lateBy = 2 * 60 + 9 + 90 - choice.hold;
  return (
    <section className="container-page pb-16" aria-labelledby="hold-heading">
      <div className="grid gap-8 rounded-2xl border border-border bg-card p-5 md:p-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="eyebrow">Växjö station · 4 NOV 2026 · Line 3 → Line 4</p>
          <h2 id="hold-heading" className="mt-4 text-2xl md:text-4xl">
            Should Line 4 wait?
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Line 3 left campus 3 minutes and 23 seconds late. Imagine eight people need 90 seconds
            to walk to Line 4. Another 26 are already on board.
          </p>
          <label
            htmlFor="hold-choice"
            className="mt-7 flex flex-wrap items-baseline justify-between gap-2 font-medium"
          >
            Hold Line 4
            <output className="font-mono text-sm" htmlFor="hold-choice">
              {choice.hold ? choice.hold + " seconds" : "Leave on time"}
            </output>
          </label>
          <input
            id="hold-choice"
            className="mt-3 h-6 w-full cursor-pointer accent-foreground"
            type="range"
            min={0}
            max={180}
            step={30}
            value={choice.hold}
            aria-valuetext={choice.hold + " seconds"}
            onChange={(e) => setActive(Number(e.currentTarget.value) / 30)}
          />
          <div
            className="flex justify-between font-mono text-xs text-muted-foreground"
            aria-hidden="true"
          >
            <span>0 s</span>
            <span>1 min</span>
            <span>2 min</span>
            <span>3 min</span>
          </div>
          <button
            type="button"
            className="mt-6 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-accent"
            onClick={() => setActive(choices.indexOf(best))}
          >
            Try the model’s choice
          </button>
        </div>
        <div className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div aria-live="polite" aria-atomic="true">
            <p className="eyebrow">Proposed departure · {departure}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="font-display text-5xl font-semibold tracking-tight">{choice.risk}%</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Estimated chance of missing Line 4
                </p>
              </div>
              <div>
                <p className="font-display text-5xl font-semibold tracking-tight">
                  {choice.cost.toFixed(1)}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Expected minutes lost across all riders
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed">
              {choice === best
                ? "This hold has the lowest expected total delay. Waiting another 30 seconds lowers the risk further but costs the group more time."
                : choice.hold > best.hold
                  ? "This gives riders the best chance to connect, but everyone on Line 4 waits the full three minutes."
                  : "A longer hold gives people more time to connect. Each extra second also delays everyone already on the bus."}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showRecord}
            aria-controls="replay-record"
            onClick={() => setShowRecord(!showRecord)}
            className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-95"
          >
            {showRecord ? "Hide the record" : "Check the record"}
          </button>
          <p
            id="replay-record"
            hidden={!showRecord}
            aria-live="polite"
            className="mt-4 text-sm leading-relaxed text-muted-foreground"
          >
            Line 3 was recorded leaving the station at 11:47:09. If the walk started then, riders
            would reach Line 4 at 11:48:39,{" "}
            <strong className="text-foreground">{lateBy} seconds after your departure</strong>. The
            data can’t tell us who actually boarded.
          </p>
        </div>
      </div>
    </section>
  );
}

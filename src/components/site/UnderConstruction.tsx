import { profile } from "@/data/site";

const ticker = [
  "AI STRATEGY",
  "TECHNICAL PRODUCT MANAGEMENT",
  "RESPONSIBLE AI",
  "DIGITAL TRANSFORMATION",
  "HUMAN-CENTERED AI SYSTEMS",
];

export function UnderConstruction() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <style>{`
        @keyframes uc-drift {
          from { background-position: 0 0; }
          to { background-position: 64px 64px; }
        }
        @keyframes uc-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes uc-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.15; }
        }
        @keyframes uc-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        @keyframes uc-rise {
          from { opacity: 0; transform: translateY(0.6em); }
          to { opacity: 1; transform: translateY(0); }
        }
        .uc-bg {
          background-image: repeating-linear-gradient(
            45deg,
            color-mix(in oklab, var(--color-border) 35%, transparent) 0px,
            color-mix(in oklab, var(--color-border) 35%, transparent) 1px,
            transparent 1px,
            transparent 16px
          );
          animation: uc-drift 6s linear infinite;
        }
        .uc-letter {
          display: inline-block;
          animation: uc-rise 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .uc-dot {
          animation: uc-blink 1.6s ease-in-out infinite;
        }
        .uc-bar-fill {
          animation: uc-bar 2.2s ease-in-out infinite;
        }
        .uc-marquee-track {
          animation: uc-marquee 18s linear infinite;
        }
      `}</style>

      {/* Drifting diagonal grid backdrop */}
      <div className="uc-bg pointer-events-none absolute inset-0 opacity-60" />

      {/* Header, matching site Nav mark */}
      <header className="relative z-10 border-b-2 border-border">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center bg-ink font-display text-[13px] font-extrabold tracking-tight text-ink-foreground">
              NA
            </span>
            <span className="hidden font-display text-sm font-extrabold uppercase tracking-tight sm:block">
              {profile.name}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span
              className="uc-dot inline-block size-2 rounded-full bg-warning"
              aria-hidden="true"
            />
            Status: Offline
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="eyebrow mb-4">Site rebuild in progress</p>

        <h1 className="display-xl text-foreground">
          {"UNDER".split("").map((ch, i) => (
            <span
              key={`u-${i}`}
              className="uc-letter"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              {ch}
            </span>
          ))}
          <br />
          {"CONSTRUCTION".split("").map((ch, i) => (
            <span
              key={`c-${i}`}
              className="uc-letter text-primary"
              style={{ animationDelay: `${0.25 + i * 0.04}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        <p className="mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          This site is temporarily unavailable while it's being rebuilt. Please check back
          soon.
        </p>

        {/* Animated indeterminate progress bar */}
        <div className="mt-10 h-2 w-full max-w-xs overflow-hidden border-2 border-border bg-surface">
          <div className="uc-bar-fill h-full w-1/4 bg-primary" />
        </div>

        <a
          href={`mailto:${profile.email}`}
          className="link-underline mt-10 font-mono text-xs font-medium uppercase tracking-[0.14em] text-foreground"
        >
          {profile.email}
        </a>
      </main>

      {/* Scrolling ticker footer, matching hairline + mono styling */}
      <footer className="relative z-10 border-t-2 border-border">
        <div className="hairline" />
        <div className="relative flex overflow-hidden py-3">
          <div className="uc-marquee-track flex shrink-0 gap-8 whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {[...ticker, ...ticker].map((item, i) => (
              <span key={i} className="flex items-center gap-8">
                {item}
                <span className="text-primary" aria-hidden="true">
                  •
                </span>
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

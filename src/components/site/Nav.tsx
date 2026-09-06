import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { profile } from "@/data/site";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/portfolio", label: "Projects" },
  { to: "/demos", label: "Demos" },
  { to: "/capabilities", label: "Capabilities" },
  { to: "/insights", label: "Insights" },
  { to: "/contact", label: "Contact" },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-border bg-background">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link to="/" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex size-8 items-center justify-center bg-ink font-display text-[13px] font-extrabold tracking-tight text-ink-foreground">
            NA
          </span>
          <span className="hidden font-display text-sm font-extrabold uppercase tracking-tight sm:block">
            {profile.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/resume"
            className="hidden items-center gap-2 bg-ink px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-foreground transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
          >
            Resume
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-9 items-center justify-center border-2 border-border text-foreground md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t-2 border-border bg-background md:hidden">
          <nav className="container-page flex flex-col py-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/resume"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center gap-2 self-start bg-ink px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-foreground"
            >
              Resume
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

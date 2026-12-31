import { Link } from "@tanstack/react-router";
import { Mail, Menu, X, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "@/data/site";
import { CommandMenu, pages } from "@/components/site/CommandMenu";

// Live local time for the yellow chip (Sweden). Change timeZone if you like.
function useLocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Stockholm",
      }).format(new Date());
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 30_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Nav() {
  const [menu, setMenu] = useState(false);
  const [cmd, setCmd] = useState(false);
  const time = useLocalTime();
  const [light, setLight] = useState(false);
  useEffect(() => {
    const sync = () => setLight(document.documentElement.classList.contains("light"));
    const onStorage = (e: StorageEvent) => {
      if (e.key === "nabil-theme") {
        document.documentElement.className = e.newValue === "light" ? "light" : "dark";
        sync();
      }
    };
    sync();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", light ? "#f8f8f5" : "#0d0d0d");
  }, [light]);
  function toggleTheme() {
    const next = light ? "dark" : "light";
    document.documentElement.className = next;
    setLight(!light);
    try {
      localStorage.setItem("nabil-theme", next);
    } catch {}
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="flex items-start justify-between gap-2 px-3 pt-4 sm:px-5 md:px-8 md:pt-5">
          <Link
            to="/"
            onClick={() => setMenu(false)}
            className="pointer-events-auto font-display text-base sm:text-lg font-semibold tracking-tight"
          >
            Nabil Al-Harethi
          </Link>

          <nav className="pointer-events-auto glass hidden items-center gap-0.5 rounded-full p-1 lg:flex">
            {pages.slice(1, 7).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-foreground/10 text-foreground" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <span
              title="Local time in Sweden"
              className="hidden min-[380px]:inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-primary px-2.5 font-mono text-[11px] font-medium text-primary-foreground"
            >
              {time || "··:··"}
            </span>
            <button
              type="button"
              onClick={() => setCmd(true)}
              className="glass hidden h-9 items-center rounded-lg px-3 font-mono text-[11px] text-foreground transition-colors hover:bg-foreground/15 sm:inline-flex"
            >
              ctrl K
            </button>
            <button
              type="button"
              className="glass inline-flex size-9 items-center justify-center rounded-lg hover:bg-foreground/15"
              onClick={toggleTheme}
              title={light ? "Switch to dark mode" : "Switch to light mode"}
              aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
            >
              {light ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </button>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="glass inline-flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-foreground/15"
            >
              <Mail className="size-4" />
            </a>
            <button
              type="button"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu((v) => !v)}
              className="glass inline-flex size-9 items-center justify-center rounded-lg lg:hidden"
            >
              {menu ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {menu && (
          <nav className="pointer-events-auto glass mx-5 mt-3 flex flex-col rounded-2xl p-3 lg:hidden">
            {pages.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenu(false)}
                className="rounded-lg px-3 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <CommandMenu open={cmd} onOpenChange={setCmd} />
    </>
  );
}

import { Link } from "@tanstack/react-router";
import { profile } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t-2 border-border bg-background">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-extrabold uppercase tracking-tight">
            {profile.name}
          </p>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            AI strategy, technical product management, and responsible AI solutions. Based in{" "}
            {profile.location}.
          </p>
        </div>
        <div>
          <p className="eyebrow">Pages</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-foreground">
                About
              </Link>
            </li>
            <li>
              <Link to="/portfolio" className="hover:text-foreground">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/capabilities" className="hover:text-foreground">
                Capabilities
              </Link>
            </li>
            <li>
              <Link to="/insights" className="hover:text-foreground">
                Insights
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-foreground">
                {profile.email}
              </a>
            </li>
            <li>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <Link to="/resume" className="hover:text-foreground">
                Resume
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-page pb-10">
        <div className="hairline" />
        <p className="pt-6 text-xs text-muted-foreground">
          © 2027 {profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

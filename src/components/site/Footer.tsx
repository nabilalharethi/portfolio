import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border">
      <div className="container-page pt-20 pb-6 md:pt-28">
        <p className="eyebrow">Get in touch</p>
        <a
          href={`mailto:${profile.email}`}
          className="group mt-4 block font-display text-[clamp(2.5rem,9vw,8rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
        >
          let&rsquo;s talk
          <span className="text-primary">*</span>
          <ArrowUpRight className="ml-2 inline size-[0.6em] text-primary transition-transform group-hover:translate-x-2 group-hover:-translate-y-2" />
        </a>

        <div className="mt-16 grid gap-8 font-mono text-xs text-muted-foreground md:grid-cols-4">
          <div>
            <p className="text-foreground">{profile.name}</p>
            <p className="mt-1.5">{profile.location}</p>
          </div>
          <ul className="space-y-1.5">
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
          <ul className="space-y-1.5">
            <li>
              <Link to="/about" className="hover:text-foreground">
                About
              </Link>
            </li>
            <li>
              <Link to="/resume" className="hover:text-foreground">
                Resume
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact
              </Link>
            </li>
          </ul>
          <ul className="space-y-1.5">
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
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground"
              >
                GitHub
              </a>
            </li>
          </ul>
        </div>

        <p className="mt-14 font-mono text-[11px] text-muted-foreground">
          © {new Date().getUTCFullYear()} {profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

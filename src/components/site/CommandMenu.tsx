import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { projects } from "@/data/projects";
import { profile } from "@/data/site";

export const pages = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/portfolio", label: "Projects" },
  { to: "/demos", label: "Demos" },
  { to: "/capabilities", label: "Capabilities" },
  { to: "/insights", label: "Insights" },
  { to: "/contact", label: "Contact" },
  { to: "/resume", label: "Resume" },
] as const;

export function CommandMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (to: string, params?: Record<string, string>) => {
    onOpenChange(false);
    navigate({ to, params } as never);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Jump to a page or project…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.to} value={p.label} onSelect={() => go(p.to)}>
              {p.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Projects">
          {projects.map((p) => (
            <CommandItem
              key={p.slug}
              value={p.cardTitle}
              onSelect={() => go("/projects/$slug", { slug: p.slug })}
            >
              {p.cardTitle}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Contact">
          <CommandItem value="email" onSelect={() => (window.location.href = `mailto:${profile.email}`)}>
            <Mail className="mr-2 size-4" /> Email me
          </CommandItem>
          <CommandItem value="linkedin" onSelect={() => window.open(profile.linkedin, "_blank")}>
            <ArrowUpRight className="mr-2 size-4" /> LinkedIn
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

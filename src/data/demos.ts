import { ClipboardCheck, Calculator, ShieldCheck, FileSearch } from "lucide-react";

export const demos = [
  {
    to: "/demos/ai-readiness",
    icon: ClipboardCheck,
    title: "AI Readiness Assessment",
    caseSlug: "ai-readiness-audit-roadmap",
    text: "Score an organisation across five dimensions and get a maturity band plus a sequenced roadmap.",
  },
  {
    to: "/demos/document-review",
    icon: FileSearch,
    title: "Human-in-the-Loop Review Queue",
    caseSlug: "human-in-the-loop-document-review",
    text: "Work a live queue of extracted invoice fields, set the auto-approval threshold and watch throughput change.",
  },
  {
    to: "/demos/roi-calculator",
    icon: Calculator,
    title: "AI ROI Calculator",
    caseSlug: "ai-roi-calculator",
    text: "Model annual savings, payback period and three-year net value for an automation use case.",
  },
  {
    to: "/demos/governance",
    icon: ShieldCheck,
    title: "Responsible AI Governance Dashboard",
    caseSlug: "responsible-ai-governance-dashboard",
    text: "Monitor a model portfolio: risk tier, drift, compliance controls and open incidents.",
  },
] as const;

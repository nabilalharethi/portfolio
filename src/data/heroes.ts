import aiReadiness from "@/assets/hero-ai-readiness.jpg";
import hitl from "@/assets/hero-hitl-review.jpg";
import roi from "@/assets/hero-roi-calculator.jpg";
import governance from "@/assets/hero-governance-dashboard.jpg";

// Wide (16:9) banner shown at the top of each case study, keyed by project slug.
const heroes: Record<string, string> = {
  "ai-readiness-audit-roadmap": aiReadiness,
  "human-in-the-loop-document-review": hitl,
  "ai-roi-calculator": roi,
  "responsible-ai-governance-dashboard": governance,
};

export const heroFor = (slug: string): string | undefined => heroes[slug];

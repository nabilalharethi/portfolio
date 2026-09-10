import hrDashboard from "@/assets/project-governance-dashboard.jpg";
import domainNetwork from "@/assets/project-ai-readiness.jpg";
import thesisReview from "@/assets/project-hitl-review.jpg";
import realtimePlatform from "@/assets/project-roi-calculator.jpg";

export type SimpleTable = {
  title: string;
  headers: string[];
  rows: string[][];
  note?: string;
};

export type Project = {
  slug: string;
  title: string;
  cardTitle: string;
  summary: string;
  image: string;
  role: string;
  projectType: string;
  duration: string;
  tools: string[];
  tags: string[];
  categories: string[];
  deliverables: string[];
  executiveSummary: string;
  problem: string;
  stakeholders: string[];
  discovery: string[];
  objectives: string[];
  solution: string;
  architecture: {
    diagram: string;
    layers: { name: string; items: string[] }[];
  };
  ux?: {
    intro: string;
    screens: string[];
    elements: string[];
  };
  businessCase?: {
    assumptions: string[];
    calculation: { label: string; value: string }[];
    conclusion: string;
  };
  tables?: SimpleTable[];
  risks: { risk: string; impact: string; mitigation: string }[];
  roadmap: { phase: string; timeframe: string; items: string[] }[];
  changeManagement?: string[];
  metrics: { group: string; items: string[] }[];
  insight: string;
};

export const projects: Project[] = [
  {
    slug: "mini-ai-hr",
    title: "Mini AI HR — Full-Stack AI-Powered HR Admin System",
    cardTitle: "Mini AI HR",
    summary:
      "A full-stack HR admin platform with an LLM-powered assistant, built on Next.js 16, Supabase, and Groq's Llama 3.3 70B.",
    image: hrDashboard,
    role: "Solo Full-Stack Developer",
    projectType: "Personal Project",
    duration: "2026",
    tools: ["Next.js 16", "TypeScript", "Supabase (PostgreSQL)", "Groq API (Llama 3.3 70B)", "Tailwind CSS", "Vercel"],
    tags: ["Full-Stack", "LLM Integration", "AI Product"],
    categories: ["Full-Stack Development", "AI Integration"],
    deliverables: [
      "Next.js 16 App Router admin dashboard",
      "Supabase schema, auth, and row-level security",
      "Groq/Llama 3.3 70B assistant integrated into HR workflows",
      "Employee records, leave, and admin management UI",
      "Deployment pipeline on Vercel",
    ],
    executiveSummary:
      "Mini AI HR is a self-directed full-stack build exploring how a small HR admin tool can use an LLM assistant to speed up everyday tasks — drafting policies, summarizing employee records, and answering admin questions — without replacing the underlying system of record.",
    problem:
      "Small teams handling HR admin (leave requests, policy questions, record-keeping) often juggle spreadsheets and email threads with no single source of truth, and no fast way to look up or summarize information buried in policy documents and records.",
    stakeholders: [
      "HR admin users",
      "Employees submitting requests",
      "Engineering (solo)",
      "Future integrators / API consumers",
    ],
    discovery: [
      "Reviewed common HR admin workflows (leave, records, onboarding)",
      "Evaluated LLM providers for cost and latency, settling on Groq for inference speed",
      "Assessed Supabase for auth, Postgres, and row-level security",
      "Sketched the data model for employees, requests, and roles",
    ],
    objectives: [
      "Ship a working full-stack app end-to-end, solo, in a short timeframe",
      "Integrate an LLM assistant that is genuinely useful inside real admin workflows",
      "Keep the app deployable and demoable on Vercel",
      "Learn Next.js 16's App Router and Server Actions in a real project",
    ],
    solution:
      "Built a Next.js 16 App Router application with Supabase as the backend (Postgres and auth), and a Groq-hosted Llama 3.3 70B model wired in as an in-app assistant that can answer questions about employee records and policies and help draft HR communications. Server Actions handle mutations directly against Supabase without a separate API layer.",
    architecture: {
      diagram: `Browser (Next.js 16 App Router)
      |
      v
+---------------------+      +--------------------------+
|  UI components       | ---> |  Server Actions           |
|  admin dashboard      |      |  auth-checked mutations   |
+---------------------+      +--------------------------+
      |                                |
      v                                v
+---------------------+      +--------------------------+
|  Groq API              |      |  Supabase (Postgres)      |
|  Llama 3.3 70B          |      |  auth + RLS + tables       |
+---------------------+      +--------------------------+`,
      layers: [
        { name: "Frontend", items: ["Next.js 16 App Router", "TypeScript", "Tailwind CSS"] },
        { name: "Backend", items: ["Next.js Server Actions", "Supabase Postgres", "Row-level security policies"] },
        { name: "AI layer", items: ["Groq API", "Llama 3.3 70B", "Prompt templates for HR context"] },
        { name: "Deployment", items: ["Vercel", "Environment-based config", "Preview deployments"] },
      ],
    },
    risks: [
      {
        risk: "LLM responses could surface incorrect HR information",
        impact: "Wrong advice reaching employees or admins",
        mitigation: "Scoped the assistant to draft and summarize rather than act autonomously, keeping a human in the loop for anything sent externally",
      },
      {
        risk: "Sensitive employee data appearing in prompts",
        impact: "Privacy exposure via a third-party inference API",
        mitigation: "Limited which record fields are ever included in prompts, and relied on Supabase RLS to gate data access before it reaches the assistant",
      },
      {
        risk: "Solo build with no code review",
        impact: "Bugs reaching a small feature set unnoticed",
        mitigation: "Manual testing pass per feature and small, incremental changes against main",
      },
    ],
    roadmap: [
      { phase: "Phase 1: Foundation", timeframe: "Weeks 1–2", items: ["Supabase schema and auth", "Base Next.js app scaffold", "Employee record CRUD"] },
      { phase: "Phase 2: AI assistant", timeframe: "Weeks 3–4", items: ["Groq integration", "Prompt design for HR use cases", "Assistant UI in the dashboard"] },
      { phase: "Phase 3: Polish and deploy", timeframe: "Week 5", items: ["Tailwind UI pass", "Vercel deployment", "Manual QA across core flows"] },
    ],
    metrics: [
      { group: "Build", items: ["End-to-end app shipped solo", "Deployed and demoable on Vercel"] },
      { group: "AI integration", items: ["Assistant wired into real admin workflows", "Prompted with scoped, RLS-gated data only"] },
      { group: "Learning", items: ["Hands-on with Next.js 16 App Router and Server Actions", "First production use of Groq / Llama 3.3 70B"] },
    ],
    insight:
      "The hardest part wasn't the LLM integration — it was deciding what the assistant should never be trusted to do on its own.",
  },
  {
    slug: "robots-audit-pipeline",
    title: "Robots.txt Compliance Audit Pipeline",
    cardTitle: "Robots.txt Compliance Audit Pipeline",
    summary:
      "An async Python pipeline that fetched and classified robots.txt files across roughly 967,000 domains to power a large-scale compliance dataset.",
    image: domainNetwork,
    role: "Data Pipeline Engineer",
    projectType: "Research Data Engineering",
    duration: "2026",
    tools: ["Python", "asyncio", "aiohttp", "Pandas", "Plotly", "Matplotlib"],
    tags: ["Data Engineering", "Python", "Web Scraping at Scale"],
    categories: ["Data Engineering", "Research & Data Analysis"],
    deliverables: [
      "Async fetcher covering ~967K unique domains",
      "Cleaned and standardized 1.56M-row URL classification dataset",
      "Country-name standardization across the dataset",
      "Choropleth maps and bar charts of compliance gaps (Plotly / Matplotlib)",
    ],
    executiveSummary:
      "Built the data pipeline (robots_audit/) behind a large-scale study of robots.txt compliance: asynchronously fetching robots.txt files from roughly 967,000 domains, cleaning a 1.56-million-row URL classification dataset, and producing the visualizations used to analyze compliance gaps by country.",
    problem:
      "Studying robots.txt compliance at scale means fetching and parsing files from close to a million live domains without the pipeline stalling on slow or unresponsive servers, then reconciling messy, inconsistently formatted metadata — like country names — across more than a million rows.",
    stakeholders: [
      "Thesis research (feeds the REP efficacy analysis)",
      "Course examiner",
      "Future users of the dataset",
    ],
    discovery: [
      "Benchmarked synchronous vs. async fetching for hundreds of thousands of domains",
      "Identified inconsistent country-name formats across the source data",
      "Mapped which fields the downstream classification analysis actually needed",
    ],
    objectives: [
      "Fetch robots.txt from ~967K domains without the pipeline stalling",
      "Clean and standardize a 1.56M-row dataset for downstream analysis",
      "Produce compliance-gap visualizations by country",
      "Keep the pipeline resumable and rate-limit friendly",
    ],
    solution:
      "Used aiohttp with asyncio to fetch robots.txt files concurrently across hundreds of thousands of domains, with timeouts and error handling for unresponsive hosts. Cleaned and standardized the resulting dataset, including reconciling country-name variants, and used Plotly and Matplotlib to generate choropleth maps and bar charts showing compliance gaps.",
    architecture: {
      diagram: `Domain list (~967K)
      |
      v
+---------------------+      +--------------------------+
|  Async fetcher         | ---> |  robots.txt responses      |
|  aiohttp + asyncio      |      |  (or timeout / error)       |
+---------------------+      +--------------------------+
      |
      v
+---------------------+
|  Cleaning & merge        |
|  1.56M-row dataset        |
|  country standardization  |
+---------------------+
      |
      v
+---------------------+
|  Visualization             |
|  Plotly choropleths          |
|  Matplotlib bar charts        |
+---------------------+`,
      layers: [
        { name: "Fetching", items: ["aiohttp async client", "asyncio task pool", "Timeout / error handling"] },
        { name: "Data cleaning", items: ["Pandas transforms", "Country-name standardization", "Row-level classification"] },
        { name: "Visualization", items: ["Plotly choropleth maps", "Matplotlib bar charts", "Compliance-gap breakdowns"] },
      ],
    },
    risks: [
      {
        risk: "Fetching hundreds of thousands of domains can look like abusive traffic",
        impact: "IP blocks or rate-limiting mid-run",
        mitigation: "Concurrency limits and per-host timeouts to keep request patterns polite",
      },
      {
        risk: "Inconsistent or missing robots.txt formatting",
        impact: "Misclassified compliance status",
        mitigation: "Defensive parsing with explicit handling for malformed or empty responses",
      },
      {
        risk: "Country-name variants causing incorrect aggregation",
        impact: "Skewed choropleth results",
        mitigation: "Built a standardization step before any country-level aggregation",
      },
    ],
    roadmap: [
      { phase: "Phase 1: Fetch pipeline", timeframe: "Weeks 1–2", items: ["Async fetcher", "Error / timeout handling", "Resumable run state"] },
      { phase: "Phase 2: Data cleaning", timeframe: "Weeks 3–4", items: ["Country-name standardization", "Row-level classification", "Dataset validation"] },
      { phase: "Phase 3: Visualization", timeframe: "Week 5", items: ["Choropleth maps", "Compliance-gap bar charts", "Handoff to thesis analysis"] },
    ],
    metrics: [
      { group: "Scale", items: ["~967K unique domains fetched", "1.56M rows cleaned and standardized"] },
      { group: "Output", items: ["Choropleth maps by country", "Compliance-gap bar charts"] },
      { group: "Reliability", items: ["Resumable pipeline", "Consistent handling of timeouts and errors"] },
    ],
    insight:
      "At that scale, the pipeline's biggest risk was never the parsing logic — it was staying polite enough not to get blocked before the data was even collected.",
  },
  {
    slug: "rep-efficacy-thesis",
    title: "A Defense Tier Classification of REP Efficacy Against Generative AI Web Crawlers",
    cardTitle: "REP Efficacy Research (BSc Thesis)",
    summary:
      "Bachelor's thesis classifying robots.txt defenses across 809 European news domains and a 256,442-domain dataset, assessing how well the Robots Exclusion Protocol holds up against generative AI crawlers.",
    image: thesisReview,
    role: "Thesis Author / Data Analyst",
    projectType: "BSc Thesis (Course 2DV50E)",
    duration: "2026",
    tools: ["Python", "Matplotlib", "Statistical Testing", "RFC 9309"],
    tags: ["Research", "Data Analysis", "Web Standards"],
    categories: ["Research & Data Analysis"],
    deliverables: [
      "Full thesis with a defense-tier classification framework",
      "Semantic Configuration Analyzer (SCA) validated against RFC 9309 (4 bugs fixed)",
      "Matplotlib figure set answering RQ1–RQ3",
      "Written response to examiner feedback",
    ],
    executiveSummary:
      "My bachelor's thesis classifies how well the Robots Exclusion Protocol (REP) actually defends against generative AI web crawlers, analyzing robots.txt configurations from 809 European news domains in depth and 256,442 domains at scale, and proposing a defense-tier framework describing how well-configured real-world robots.txt files are.",
    problem:
      "Robots.txt is the main mechanism sites use to opt out of AI crawling, but it was unclear how consistently sites actually configure it correctly, and existing analysis tooling hadn't been validated against the current RFC 9309 specification.",
    stakeholders: [
      "Course examiner",
      "Linnaeus University CS department",
      "Future researchers reusing the dataset and tooling",
    ],
    discovery: [
      "Reviewed RFC 9309 to establish a ground-truth specification",
      "Audited the existing Semantic Configuration Analyzer (SCA) codebase against it and found 4 bugs",
      "Surveyed prior work on REP compliance and generative AI crawler behavior",
      "Defined statistical tests appropriate for the compliance-score data",
    ],
    objectives: [
      "Build a defense-tier classification framework grounded in RFC 9309",
      "Validate the SCA tooling before relying on its output",
      "Answer RQ1–RQ3 with reproducible statistical analysis",
      "Address the Enumeration Fallacy in how compliance is measured",
      "Respond fully to examiner feedback on methodology and framing",
    ],
    solution:
      "Fixed 4 bugs in the SCA codebase to bring it in line with RFC 9309, then ran it across 809 European news domains for close analysis and 256,442 domains for scale, computing a compliance-score formula per domain and grouping results into defense tiers. Generated a full set of Matplotlib figures to answer each research question, and revised the compliance-score formula and framing in response to examiner feedback on statistical tests and validation limitations.",
    architecture: {
      diagram: `robots.txt corpus (809 / 256,442 domains)
      |
      v
+---------------------+      +--------------------------+
|  SCA parser              | <--- |  RFC 9309 validation       |
|  (4 bugs fixed)           |      |  ground-truth spec check    |
+---------------------+      +--------------------------+
      |
      v
+---------------------+
|  Compliance scoring       |
|  defense-tier grouping     |
+---------------------+
      |
      v
+---------------------+
|  Statistical analysis      |
|  Matplotlib figures         |
|  RQ1–RQ3                     |
+---------------------+`,
      layers: [
        { name: "Validation", items: ["SCA codebase audit", "4 bugs fixed against RFC 9309", "Ground-truth spec compliance"] },
        { name: "Analysis", items: ["Compliance-score formula", "Defense-tier classification", "Enumeration Fallacy handling"] },
        { name: "Reporting", items: ["Statistical tests", "Matplotlib figure set (RQ1–RQ3)", "Written thesis and examiner response"] },
      ],
    },
    tables: [
      {
        title: "Dataset scope",
        headers: ["Sample", "Domains", "Purpose"],
        rows: [
          ["Close analysis", "809", "European news domains, in-depth defense-tier classification"],
          ["Scale analysis", "256,442", "Broader domain set for statistical patterns"],
        ],
        note: "Both samples were parsed with the RFC-9309-validated SCA tooling.",
      },
    ],
    risks: [
      {
        risk: "Relying on unvalidated third-party parsing tooling",
        impact: "Systematically wrong compliance classifications",
        mitigation: "Audited and fixed the SCA codebase against RFC 9309 before running any analysis",
      },
      {
        risk: "Overcounting near-duplicate directives (the Enumeration Fallacy)",
        impact: "Inflated apparent compliance",
        mitigation: "Explicitly framed and corrected for the Enumeration Fallacy in the compliance-score formula",
      },
      {
        risk: "Statistical methodology questioned by the examiner",
        impact: "Findings not fully defensible",
        mitigation: "Revised statistical tests and validation limitations in response to formal feedback",
      },
    ],
    roadmap: [
      { phase: "Phase 1: Tooling validation", timeframe: "Early thesis", items: ["RFC 9309 review", "SCA audit and bug fixes"] },
      { phase: "Phase 2: Analysis", timeframe: "Mid thesis", items: ["Defense-tier framework", "Compliance-score formula", "RQ1–RQ3 figures"] },
      { phase: "Phase 3: Revision", timeframe: "Late thesis", items: ["Examiner feedback", "Statistical test revisions", "Final submission"] },
    ],
    metrics: [
      { group: "Scale", items: ["809 domains analyzed in depth", "256,442 domains analyzed at scale"] },
      { group: "Tooling", items: ["4 SCA bugs fixed", "Validated against RFC 9309"] },
      { group: "Output", items: ["Full defense-tier classification", "Matplotlib figure set for RQ1–RQ3"] },
    ],
    insight:
      "Before trusting any conclusion at scale, I had to trust the tool producing the numbers — and that meant validating it against the spec myself, bug by bug.",
  },
  {
    slug: "redriver-internal-platform",
    title: "Internal Collaboration Platform — RedRiver Consulting",
    cardTitle: "RedRiver Internal Platform",
    summary:
      "A real-time internal web application built during a full-stack internship using ASP.NET Core, Angular, and SignalR.",
    image: realtimePlatform,
    role: "Full Stack Developer Intern",
    projectType: "Internship Project",
    duration: "Dec 2025 – Apr 2026",
    tools: ["C#", "ASP.NET Core", "Angular 19–20", "TypeScript", "MySQL", "SignalR", "RxJS", "Git"],
    tags: ["Enterprise Software", "Real-Time", "Full-Stack"],
    categories: ["Full-Stack Development", "Enterprise Software"],
    deliverables: [
      "Internal web app on ASP.NET Core and Angular 19–20",
      "SignalR-powered real-time collaboration features",
      "Bug fixes improving production stability",
      "Participation in daily stand-ups and sprint planning",
    ],
    executiveSummary:
      "During a full-stack internship at RedRiver Consulting and Software AB, I developed and maintained an internal web application on ASP.NET Core and Angular 19–20, added real-time collaborative features with SignalR, and fixed critical production bugs affecting system stability.",
    problem:
      "The internal application needed live, multi-user collaboration features, and had accumulated production bugs that were affecting runtime stability for its users.",
    stakeholders: [
      "Internal engineering team",
      "The application's internal end users",
      "Team lead / sprint stakeholders",
    ],
    discovery: [
      "Onboarded onto the existing ASP.NET Core / Angular codebase",
      "Traced reported production bugs to root causes",
      "Assessed where real-time updates with SignalR would add the most value",
    ],
    objectives: [
      "Ship real-time collaborative features without regressing existing functionality",
      "Resolve critical production bugs",
      "Work effectively inside an existing Agile team — stand-ups, sprint planning, and code review",
    ],
    solution:
      "Implemented SignalR-based real-time features so multiple users could see live, collaborative updates in the application, built out functionality across the Angular 19–20 frontend and ASP.NET Core backend with MySQL, and worked through a backlog of production bugs to improve stability — all while participating in daily stand-ups, sprint planning, and peer code reviews.",
    architecture: {
      diagram: `Angular 19–20 client
      |
      v
+---------------------+      +--------------------------+
|  SignalR hub             | <--> |  Live collaborative UI      |
|  real-time updates        |      |  multi-user state             |
+---------------------+      +--------------------------+
      |
      v
+---------------------+
|  ASP.NET Core API         |
|  business logic              |
+---------------------+
      |
      v
+---------------------+
|  MySQL                       |
+---------------------+`,
      layers: [
        { name: "Frontend", items: ["Angular 19–20", "TypeScript", "RxJS"] },
        { name: "Backend", items: ["ASP.NET Core", "C#", "MySQL"] },
        { name: "Real-time", items: ["SignalR hubs", "Live collaborative updates"] },
      ],
    },
    risks: [
      {
        risk: "Real-time features could introduce race conditions across multiple users",
        impact: "Inconsistent state between clients",
        mitigation: "Careful hub design and testing multi-client update scenarios before rollout",
      },
      {
        risk: "Fixing production bugs in an unfamiliar codebase",
        impact: "Risk of introducing regressions",
        mitigation: "Root-caused each bug individually and relied on peer code review before merging",
      },
    ],
    roadmap: [
      { phase: "Phase 1: Onboarding", timeframe: "Dec 2025", items: ["Codebase familiarization", "First bug fixes"] },
      { phase: "Phase 2: Real-time features", timeframe: "Jan – Feb 2026", items: ["SignalR hub design", "Live collaborative UI updates"] },
      { phase: "Phase 3: Stabilization", timeframe: "Mar – Apr 2026", items: ["Critical bug fixes", "Stability improvements", "Handover"] },
    ],
    metrics: [
      { group: "Stability", items: ["Resolved critical production bugs", "Reduced runtime errors"] },
      { group: "Delivery", items: ["Shipped real-time collaboration features", "Consistent sprint participation"] },
    ],
    insight:
      "Working real-time features into a live production app taught me more about defensive coding than any greenfield project had.",
  },
];

export const portfolioFilters = [
  "All",
  "Full-Stack Development",
  "AI Integration",
  "Data Engineering",
  "Research & Data Analysis",
  "Enterprise Software",
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

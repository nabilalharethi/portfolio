import { research, type Research } from "./research";
import aiReadiness from "@/assets/project-ai-readiness.jpg";
import hitl from "@/assets/project-hitl-review.jpg";
import roi from "@/assets/project-roi-calculator.jpg";
import governance from "@/assets/project-governance-dashboard.jpg";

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

const productStudies: Project[] = [
  {
    slug: "ai-readiness-audit-roadmap",
    title: "AI Readiness Audit & Transformation Roadmap for Customer Support",
    cardTitle: "AI Readiness Audit & Transformation Roadmap",
    summary:
      "A strategic assessment and implementation plan for adopting AI in customer support operations.",
    image: aiReadiness,
    role: "AI Strategy Consultant",
    projectType: "Strategy Case Study",
    duration: "4 weeks",
    tools: ["Figma", "Miro", "PowerPoint", "Excel", "Notion"],
    tags: ["AI Strategy", "Digital Transformation", "Change Management", "ROI Analysis"],
    categories: ["AI Strategy", "Business Analysis", "Responsible AI"],
    deliverables: [
      "AI readiness assessment",
      "Current state process map",
      "Future state process map",
      "Proposed AI architecture",
      "ROI model",
      "Risk matrix",
      "Implementation roadmap",
      "Change management plan",
      "Strategy presentation",
    ],
    executiveSummary:
      "This project explores how a mid-sized customer support organization can use AI to reduce repetitive workloads, improve response time, and increase employee productivity. The proposed solution includes a Retrieval-Augmented Generation system connected to internal knowledge sources, combined with a human-in-the-loop review process and a phased implementation roadmap.",
    problem:
      "The organization receives a large number of repetitive customer support questions related to policies, delivery status, returns, and account issues. Support agents spend significant time searching through internal documents and previous tickets. This creates slow response times, inconsistent answers, and high operational cost.",
    stakeholders: [
      "Customer support agents",
      "Team leaders",
      "Customers",
      "IT department",
      "Data protection officer",
      "Management",
      "Finance team",
    ],
    discovery: [
      "Current support workflow",
      "Frequently asked questions",
      "Existing knowledge base quality",
      "Data privacy requirements",
      "Agent workload",
      "Response time targets",
      "Technical constraints",
      "User trust concerns",
    ],
    objectives: [
      "Reduce repetitive support queries by 30%",
      "Reduce average response time by 20%",
      "Improve answer consistency",
      "Keep human approval for sensitive responses",
      "Ensure GDPR-compliant data handling",
      "Increase employee confidence in AI tools",
    ],
    solution:
      "The proposed solution is an internal AI assistant that helps support agents draft responses based on company policy documents, historical tickets, and approved knowledge base articles. The system does not send answers directly to customers. Instead, it supports agents by suggesting drafts and sources.",
    architecture: {
      diagram: `Customer ticket
      |
      v
+---------------------+      +--------------------------+
|  Retrieval layer    | <--- |  Data sources            |
|  vector search      |      |  policies, FAQs,         |
|  metadata filters   |      |  tickets, product docs   |
+---------------------+      +--------------------------+
      |
      v
+---------------------+
|  LLM layer          |
|  prompt template    |
|  citations + score  |
+---------------------+
      |
      v
+---------------------+      +--------------------------+
|  Human-in-the-loop  | ---> |  Governance layer        |
|  accept/edit/reject |      |  access control, audit   |
+---------------------+      |  logs, GDPR controls     |
      |                      +--------------------------+
      v
  Answer sent to customer`,
      layers: [
        {
          name: "Data Sources",
          items: [
            "Company policies",
            "FAQs",
            "Historical support tickets",
            "Product documentation",
          ],
        },
        {
          name: "Retrieval Layer",
          items: [
            "Vector database",
            "Semantic search",
            "Document chunking",
            "Metadata filtering",
          ],
        },
        {
          name: "LLM Layer",
          items: [
            "Prompt template",
            "System instructions",
            "Output constraints",
            "Confidence score",
            "Source citation",
          ],
        },
        {
          name: "Human-in-the-Loop Layer",
          items: [
            "Agent review screen",
            "Accept / edit / reject",
            "Feedback collection",
            "Escalation workflow",
          ],
        },
        {
          name: "Governance Layer",
          items: [
            "Access control",
            "Audit logs",
            "Data minimization",
            "GDPR compliance",
            "Human oversight",
          ],
        },
      ],
    },
    ux: {
      intro:
        "The agent never leaves their normal queue. AI suggestions appear beside the ticket with sources attached, and every action the agent takes is recorded.",
      screens: [
        "Agent dashboard",
        "AI suggestion panel",
        "Source citation panel",
        "Edit and approve screen",
        "Feedback screen",
        "Admin analytics dashboard",
      ],
      elements: [
        "Confidence indicator",
        "Source citations",
        "Clear AI-generated warning",
        "Easy editing",
        "Reject button",
        "Feedback form",
        "Audit trail",
      ],
    },
    businessCase: {
      assumptions: [
        "50 support agents",
        "Each agent spends 2 hours per day on repetitive questions",
        "Hourly cost: 250 SEK",
        "Working days: 220 per year",
      ],
      calculation: [
        { label: "Manual cost per year", value: "50 × 2 × 250 × 220 = 5 500 000 SEK" },
        { label: "Saving at 30% reduction", value: "5 500 000 × 0.30 = 1 650 000 SEK" },
        { label: "Estimated yearly AI cost", value: "400 000 SEK" },
        { label: "Net value", value: "1 650 000 − 400 000 = 1 250 000 SEK" },
        { label: "ROI", value: "1 250 000 / 400 000 ≈ 312%" },
      ],
      conclusion:
        "Estimated AI costs include LLM API usage, the vector database, development, maintenance, and governance work. Even with a conservative 20% deflection the business case remains positive, which makes this a defensible first investment.",
    },
    tables: [
      {
        title: "Use-case prioritization matrix",
        headers: ["Use Case", "Business Value", "Feasibility", "Risk", "Priority"],
        rows: [
          ["AI-drafted responses", "High", "Medium", "Medium", "High"],
          ["Ticket summarization", "Medium", "High", "Low", "High"],
          ["Automatic tagging", "Medium", "High", "Low", "Medium"],
          ["Sentiment analysis", "Low", "Medium", "Low", "Low"],
          ["Direct customer chatbot", "High", "Low", "High", "Later"],
        ],
        note: "Additional candidates considered: internal knowledge search, FAQ generation, and an agent coaching assistant.",
      },
      {
        title: "Current process versus future process",
        headers: ["Step", "Today", "With AI assistance"],
        rows: [
          ["1", "Ticket arrives in queue", "Ticket arrives and is auto-tagged"],
          ["2", "Agent reads and classifies manually", "Relevant policy passages are retrieved"],
          ["3", "Agent searches documents and old tickets", "Draft answer is suggested with citations"],
          ["4", "Agent writes an answer from scratch", "Agent reviews, edits, and approves"],
          ["5", "Team leader spot-checks quality", "Quality signals are logged automatically"],
          ["6", "Answer sent, no structured learning", "Feedback improves prompts and retrieval"],
        ],
      },
    ],
    risks: [
      {
        risk: "AI hallucination",
        impact: "High",
        mitigation: "Human review, source citation, restricted prompts",
      },
      {
        risk: "Data privacy violation",
        impact: "High",
        mitigation: "GDPR review, access control, anonymization",
      },
      {
        risk: "Employee resistance",
        impact: "Medium",
        mitigation: "Training, co-design, feedback loops",
      },
      {
        risk: "Poor data quality",
        impact: "High",
        mitigation: "Clean knowledge base, document governance",
      },
      {
        risk: "Vendor lock-in",
        impact: "Medium",
        mitigation: "Abstraction layer, evaluation matrix",
      },
      {
        risk: "Overreliance on AI",
        impact: "Medium",
        mitigation: "Confidence indicators, approval workflow",
      },
    ],
    roadmap: [
      {
        phase: "Phase 1: Discovery",
        timeframe: "Weeks 1–2",
        items: [
          "Stakeholder interviews",
          "Process mapping",
          "Data audit",
          "Use-case prioritization",
        ],
      },
      {
        phase: "Phase 2: Prototype",
        timeframe: "Weeks 3–6",
        items: [
          "Build small AI assistant prototype",
          "Connect limited knowledge base",
          "Test with 5–10 support agents",
        ],
      },
      {
        phase: "Phase 3: Pilot",
        timeframe: "Weeks 7–12",
        items: [
          "Expand to one support team",
          "Measure response time and acceptance rate",
          "Improve prompts and retrieval quality",
        ],
      },
      {
        phase: "Phase 4: Scale",
        timeframe: "Months 4–6",
        items: [
          "Integrate with ticketing system",
          "Add analytics dashboard",
          "Train more teams",
          "Create governance documentation",
        ],
      },
    ],
    changeManagement: [
      "Employee workshops",
      "AI literacy training",
      "Clear explanation that AI assists, not replaces",
      "Feedback system",
      "Champion users",
      "Regular review meetings",
      "Continuous improvement loop",
    ],
    metrics: [
      {
        group: "Business Metrics",
        items: [
          "Reduction in repetitive tickets",
          "Average response time",
          "Cost per ticket",
          "Customer satisfaction",
          "Agent productivity",
        ],
      },
      {
        group: "AI Quality Metrics",
        items: [
          "Answer acceptance rate",
          "Edit rate",
          "Rejection rate",
          "Hallucination reports",
          "Source citation accuracy",
        ],
      },
      {
        group: "Adoption Metrics",
        items: [
          "Number of active users",
          "Frequency of use",
          "User satisfaction",
          "Training completion rate",
        ],
      },
    ],
    insight:
      "AI adoption is not only a technical problem. It is also an organizational change problem.",
  },
  {
    slug: "human-in-the-loop-document-review",
    title: "Human-in-the-Loop AI Document Review System",
    cardTitle: "Human-in-the-Loop AI Document Review System",
    summary:
      "A prototype for an AI-powered document review tool where users review, edit, approve, or reject AI suggestions.",
    image: hitl,
    role: "Technical Product Designer and AI Prototype Developer",
    projectType: "Product & Prototype Case Study",
    duration: "6 weeks",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Figma", "LLM APIs"],
    tags: ["AI Product", "UX for AI", "Explainability", "Prototype"],
    categories: ["Product Management", "UX for AI", "Technical Prototype", "Responsible AI"],
    deliverables: [
      "Product concept",
      "User flow",
      "UI prototype",
      "Live web application",
      "Prompt design",
      "Evaluation framework",
      "Case study",
      "Demo video",
    ],
    executiveSummary:
      "The project delivers a review workspace where an AI model proposes a summary, risk points, and recommended actions for a business document, and a human decides what is accepted. Every suggestion carries its source passage and a confidence score, and every human decision is logged for audit and model evaluation.",
    problem:
      "AI systems can generate useful outputs, but users often do not trust them because they cannot explain why a decision was made. In business environments, incorrect AI outputs can create legal, financial, or operational risks.",
    stakeholders: [
      "Reviewers and analysts",
      "Legal and compliance",
      "Team leaders",
      "Data protection officer",
      "IT and security",
      "Management",
    ],
    discovery: [
      "How reviewers read documents today",
      "Which mistakes are most costly",
      "What evidence a reviewer needs to trust a suggestion",
      "Document formats and quality",
      "Audit and retention requirements",
      "Acceptable latency and cost per document",
    ],
    objectives: [
      "Reduce document review time by 25%",
      "Make every AI statement traceable to a source passage",
      "Keep the human as the approving decision maker",
      "Capture structured feedback on every suggestion",
      "Produce an audit trail suitable for compliance review",
    ],
    solution:
      "The user uploads a document or pastes text. The system extracts a summary, key risks, missing information, recommended actions, and a confidence score, then highlights the passage that supports each statement. The reviewer can accept, edit, reject, request an explanation, or flag an issue, and the audit log records what the AI suggested, what the user changed, who approved it, and when.",
    architecture: {
      diagram: `Upload / paste text
      |
      v
+----------------------+
|  Ingestion           |
|  parse, chunk, store |
+----------------------+
      |
      v
+----------------------+     +---------------------+
|  Analysis service    | --> |  LLM provider       |
|  prompt template     |     |  structured JSON    |
|  schema validation   |     +---------------------+
+----------------------+
      |
      v
+----------------------+
|  Review workspace    |
|  citations, scores   |
|  accept/edit/reject  |
+----------------------+
      |
      v
+----------------------+
|  Postgres + audit    |
|  documents, analyses |
|  user_feedback       |
+----------------------+`,
      layers: [
        {
          name: "Frontend",
          items: ["Next.js", "TypeScript", "Tailwind CSS", "Shadcn/UI", "React Query"],
        },
        {
          name: "Backend",
          items: ["API routes", "Node.js", "LLM provider API", "Supabase"],
        },
        {
          name: "AI behaviour",
          items: [
            "Structured JSON output",
            "Schema validation before display",
            "Confidence score per finding",
            "Refusal when no supporting passage exists",
          ],
        },
        {
          name: "Audit",
          items: [
            "Suggestion snapshot",
            "User edit diff",
            "Approver identity",
            "Timestamp and document version",
          ],
        },
      ],
    },
    ux: {
      intro:
        "The review screen puts the document and the AI findings side by side. Nothing leaves the screen as approved without a human action.",
      screens: [
        "Dashboard: recent documents, review status, AI confidence, user actions",
        "Document review: original document left, AI summary and risks right, approve/edit/reject/export in the top bar",
        "Explanation panel: plain-language reason for each finding",
        "Feedback screen: usefulness, clarity, trust, and improvement notes",
        "Admin analytics: acceptance rate, edit rate, rejection rate, average confidence, most flagged issues",
      ],
      elements: [
        "Source highlighting in the original text",
        "Confidence indicator with guidance on what to check",
        "Inline editing of AI text",
        "Reject with reason",
        "Request explanation",
        "Immutable audit trail",
      ],
    },
    tables: [
      {
        title: "Core data model",
        headers: ["Table", "Key columns"],
        rows: [
          ["documents", "id uuid, title text, content text, status text, created_at timestamp"],
          [
            "ai_analyses",
            "id uuid, document_id uuid, summary text, risk_points jsonb, confidence_score numeric, created_at timestamp",
          ],
          [
            "user_feedback",
            "id uuid, analysis_id uuid, accepted boolean, edited boolean, rejected boolean, comment text, created_at timestamp",
          ],
        ],
      },
      {
        title: "Evaluation framework",
        headers: ["Signal", "How it is measured", "Target"],
        rows: [
          ["Acceptance rate", "Accepted findings / total findings", "Above 70%"],
          ["Edit rate", "Edited findings / accepted findings", "Below 30%"],
          ["Citation accuracy", "Manual sample review", "Above 95%"],
          ["Trust score", "Post-review survey, 1–5", "Above 4.0"],
          ["Review time", "Median minutes per document", "25% lower than baseline"],
        ],
      },
    ],
    risks: [
      {
        risk: "Confident but wrong findings",
        impact: "High",
        mitigation: "Mandatory citations, schema validation, reviewer approval",
      },
      {
        risk: "Sensitive documents sent to a model provider",
        impact: "High",
        mitigation: "Data classification, regional hosting, redaction before analysis",
      },
      {
        risk: "Reviewers rubber-stamping suggestions",
        impact: "Medium",
        mitigation: "Sampling audits, edit-rate monitoring, no bulk approve",
      },
      {
        risk: "Prompt changes degrading quality silently",
        impact: "Medium",
        mitigation: "Versioned prompts and regression evaluation set",
      },
      {
        risk: "Cost growth with document volume",
        impact: "Medium",
        mitigation: "Chunk limits, caching, model tiering",
      },
    ],
    roadmap: [
      {
        phase: "Phase 1: Concept",
        timeframe: "Week 1",
        items: ["User interviews", "Task analysis", "Trust requirements", "Success metrics"],
      },
      {
        phase: "Phase 2: Prototype",
        timeframe: "Weeks 2–3",
        items: ["Wireframes", "Prompt and output schema", "Clickable review flow"],
      },
      {
        phase: "Phase 3: Build",
        timeframe: "Weeks 4–5",
        items: ["Working web application", "Audit log", "Feedback capture"],
      },
      {
        phase: "Phase 4: Evaluate",
        timeframe: "Week 6",
        items: ["Usability test with reviewers", "Evaluation report", "Roadmap for pilot"],
      },
    ],
    changeManagement: [
      "Reviewer co-design sessions",
      "Training on system limits, not only features",
      "Published changelog of improvements from user feedback",
      "Named product owner for AI behaviour",
    ],
    metrics: [
      {
        group: "Business Metrics",
        items: [
          "Review time reduction",
          "Time saved per document",
          "Error reduction",
          "Throughput per reviewer",
        ],
      },
      {
        group: "AI Quality Metrics",
        items: ["Acceptance rate", "Edit rate", "Rejection rate", "Citation accuracy"],
      },
      { group: "Trust Metrics", items: ["User trust score", "Explanation requests", "Flagged issues"] },
    ],
    insight: "Human-in-the-loop design is essential for building trust in AI systems.",
  },
  {
    slug: "ai-roi-calculator",
    title: "AI ROI Calculator & Business Case Builder",
    cardTitle: "AI ROI Calculator & Business Case Builder",
    summary:
      "A tool that helps organizations estimate the financial return of an AI project and decide whether the investment is worthwhile.",
    image: roi,
    role: "Business Analyst and Tool Designer",
    projectType: "Business Analysis Case Study",
    duration: "3 weeks",
    tools: ["Excel", "TypeScript", "React", "Figma", "Notion"],
    tags: ["Business Case", "ROI Model", "Vendor Evaluation", "Finance"],
    categories: ["Business Analysis", "AI Strategy", "Technical Prototype"],
    deliverables: [
      "ROI calculator",
      "Business case template",
      "Assumption sheet",
      "Vendor comparison matrix",
      "Explanation guide",
      "Case study",
    ],
    executiveSummary:
      "The calculator turns an AI idea into a one-page business case. It takes workforce, cost, and benefit assumptions, then produces manual cost, expected benefit, total AI cost, net benefit, ROI, break-even point, and a three-year projection that a management team can challenge line by line.",
    problem:
      "Many organizations invest in AI because of hype, not because of a clear business case. They fail to estimate implementation cost, maintenance cost, API usage, training cost, and expected productivity gain.",
    stakeholders: [
      "Management",
      "Finance team",
      "Department owners",
      "IT department",
      "Procurement",
      "Affected employees",
    ],
    discovery: [
      "How investment decisions are made today",
      "Which cost items are usually forgotten",
      "Available baseline data on task time",
      "Existing vendor agreements",
      "Required payback period",
    ],
    objectives: [
      "Make every assumption explicit and editable",
      "Show a conservative, expected, and optimistic scenario",
      "Include full running cost, not only API cost",
      "Produce a one-page recommendation for decision makers",
    ],
    solution:
      "A structured calculator with cost inputs (employees affected, hours per day, hourly cost, working days, API cost, implementation, maintenance, training, governance) and benefit inputs (time reduction, error reduction, customer satisfaction improvement, revenue increase, deflection rate). Outputs are recalculated live and exported as a business case.",
    architecture: {
      diagram: `Assumption inputs
      |
      v
+----------------------+
|  Cost model          |
|  manual cost/year    |
|  AI cost/year        |
+----------------------+
      |
      v
+----------------------+
|  Benefit model       |
|  time, error,        |
|  deflection, revenue |
+----------------------+
      |
      v
+----------------------+
|  Outputs             |
|  net benefit, ROI,   |
|  break-even, 3-year  |
+----------------------+
      |
      v
  One-page business case`,
      layers: [
        {
          name: "Cost Inputs",
          items: [
            "Number of employees affected",
            "Hours spent on task per day",
            "Hourly cost",
            "Working days per year",
            "AI API cost per month",
            "Implementation cost",
            "Maintenance cost",
            "Training cost",
            "Governance cost",
          ],
        },
        {
          name: "Benefit Inputs",
          items: [
            "Expected time reduction percentage",
            "Error reduction percentage",
            "Customer satisfaction improvement",
            "Revenue increase percentage",
            "Deflection rate",
          ],
        },
        {
          name: "Outputs",
          items: [
            "Total manual cost per year",
            "Estimated AI benefit per year",
            "Total AI cost per year",
            "Net benefit",
            "ROI percentage",
            "Break-even point",
            "3-year projection",
          ],
        },
        {
          name: "Business Case Template",
          items: [
            "Project name",
            "Problem statement",
            "Proposed AI solution",
            "Expected benefits",
            "Estimated costs",
            "ROI",
            "Risks",
            "Implementation timeline",
            "Recommendation",
          ],
        },
      ],
    },
    businessCase: {
      assumptions: [
        "20 employees affected",
        "1.5 hours per day on the task",
        "Hourly cost: 300 SEK",
        "220 working days per year",
        "Expected time reduction: 25%",
      ],
      calculation: [
        { label: "Manual cost per year", value: "20 × 1.5 × 300 × 220 = 1 980 000 SEK" },
        { label: "Benefit at 25% reduction", value: "1 980 000 × 0.25 = 495 000 SEK" },
        { label: "Total AI cost per year", value: "180 000 SEK" },
        { label: "Net benefit", value: "495 000 − 180 000 = 315 000 SEK" },
        { label: "ROI", value: "315 000 / 180 000 ≈ 175%" },
      ],
      conclusion:
        "The same model is run at 15% and 35% time reduction so decision makers see the range rather than a single optimistic number. Break-even in this example is reached in month five.",
    },
    tables: [
      {
        title: "Vendor comparison matrix",
        headers: ["Criteria", "OpenAI", "Anthropic", "Azure OpenAI", "Local Open Source"],
        rows: [
          ["Cost", "Medium", "Medium", "Medium", "High setup cost"],
          ["Data privacy", "Medium", "Medium", "High", "High"],
          ["Integration ease", "High", "High", "High", "Low"],
          ["Customization", "Medium", "Medium", "Medium", "High"],
          ["Vendor lock-in risk", "Medium", "Medium", "Medium", "Low"],
          ["Enterprise support", "Medium", "Medium", "High", "Low"],
        ],
      },
    ],
    risks: [
      {
        risk: "Optimistic time-saving assumptions",
        impact: "High",
        mitigation: "Scenario ranges, pilot-measured baselines",
      },
      {
        risk: "Hidden running costs",
        impact: "High",
        mitigation: "Mandatory maintenance, governance, and training inputs",
      },
      {
        risk: "Saved hours never realized",
        impact: "Medium",
        mitigation: "Agree in advance how freed capacity is used",
      },
      {
        risk: "Model treated as a promise",
        impact: "Medium",
        mitigation: "Assumption sheet attached to every business case",
      },
    ],
    roadmap: [
      {
        phase: "Phase 1: Model",
        timeframe: "Week 1",
        items: ["Cost and benefit structure", "Assumption sheet", "Validation with finance"],
      },
      {
        phase: "Phase 2: Tool",
        timeframe: "Week 2",
        items: ["Interactive calculator", "Scenario comparison", "Export to one-page case"],
      },
      {
        phase: "Phase 3: Adoption",
        timeframe: "Week 3",
        items: ["Vendor matrix", "Explanation guide", "Workshop with department owners"],
      },
    ],
    changeManagement: [
      "Workshop with finance on shared assumptions",
      "Template adopted as the gate for AI investment decisions",
      "Post-pilot review comparing estimate to actuals",
    ],
    metrics: [
      {
        group: "Decision Quality",
        items: [
          "Share of AI proposals with a documented business case",
          "Estimate versus actual variance",
          "Decision lead time",
        ],
      },
      {
        group: "Financial",
        items: ["Net benefit per project", "ROI percentage", "Break-even month"],
      },
    ],
    insight: "ROI should be estimated before building an AI solution, not after.",
  },
  {
    slug: "responsible-ai-governance-dashboard",
    title: "Responsible AI Governance Dashboard",
    cardTitle: "Responsible AI Governance Dashboard",
    summary:
      "A dashboard concept that helps organizations monitor AI systems for risk, compliance, human oversight, data quality, and user trust.",
    image: governance,
    role: "AI Governance Product Designer",
    projectType: "Governance & Product Concept",
    duration: "4 weeks",
    tools: ["Figma", "Miro", "Notion", "Excel"],
    tags: ["Responsible AI", "EU AI Act", "GDPR", "Governance"],
    categories: ["Responsible AI", "Product Management", "AI Strategy"],
    deliverables: [
      "Dashboard concept",
      "Risk framework",
      "UI prototype",
      "Governance checklist",
      "Case study",
    ],
    executiveSummary:
      "The dashboard gives an organization one place to answer the questions an auditor, a data protection officer, or a board member will ask: which AI systems do we run, who owns them, what risk level do they carry, is oversight defined, and what has gone wrong so far.",
    problem:
      "Companies adopting AI often lack a central place to monitor AI risks, approvals, user feedback, compliance status, and model performance.",
    stakeholders: [
      "Data protection officer",
      "Compliance and legal",
      "System owners",
      "IT security",
      "Management and board",
      "Employees using AI systems",
    ],
    discovery: [
      "Existing AI and automation tools in use, including unofficial ones",
      "Current approval process before launch",
      "EU AI Act classification needs",
      "Logging and retention practices",
      "How incidents are reported today",
    ],
    objectives: [
      "Maintain a complete inventory of AI systems",
      "Assign a risk level and an owner to every system",
      "Make the pre-launch checklist visible and auditable",
      "Track user trust signals over time",
      "Record incidents with root cause and action taken",
    ],
    solution:
      "A governance workspace with five sections: system inventory, risk classification, compliance checklist, user trust metrics, and incident log. Each system has an owner, a risk level, and a status, and nothing reaches production status without a completed checklist.",
    architecture: {
      diagram: `+---------------------------+
|  AI system inventory      |
|  name, dept, vendor,      |
|  data, owner, status      |
+---------------------------+
        |
        v
+---------------------------+
|  Risk classification      |
|  low / medium / high /    |
|  not allowed              |
+---------------------------+
        |
        v
+---------------------------+     +----------------------+
|  Compliance checklist     | --> |  Trust metrics       |
|  GDPR, DPO, oversight,    |     |  acceptance, appeals |
|  logging, AI Act, bias    |     |  survey score        |
+---------------------------+     +----------------------+
        |
        v
+---------------------------+
|  Incident log             |
|  severity, cause, action  |
+---------------------------+`,
      layers: [
        {
          name: "AI System Inventory",
          items: [
            "System name",
            "Department",
            "Vendor",
            "Risk level",
            "Data used",
            "Owner",
            "Status",
          ],
        },
        {
          name: "Risk Classification",
          items: ["Low risk", "Medium risk", "High risk", "Prohibited / not allowed"],
        },
        {
          name: "Compliance Checklist",
          items: [
            "GDPR review completed",
            "Data protection officer approved",
            "Human oversight defined",
            "User information available",
            "Logging enabled",
            "Vendor agreement reviewed",
            "EU AI Act classification completed",
            "Bias testing completed",
          ],
        },
        {
          name: "User Trust Metrics",
          items: [
            "Acceptance rate",
            "Rejection rate",
            "User complaints",
            "Trust survey score",
            "Explanation requests",
          ],
        },
        {
          name: "Incident Log",
          items: [
            "Incident date",
            "Description",
            "Severity",
            "Affected users",
            "Root cause",
            "Action taken",
            "Status",
          ],
        },
      ],
    },
    ux: {
      intro:
        "The dashboard is designed for a non-technical owner. Status is expressed as a decision — approved, blocked, needs review — rather than as raw model metrics.",
      screens: [
        "Portfolio overview with risk distribution",
        "System detail with owner, data, and oversight description",
        "Checklist view with evidence attachments",
        "Trust metrics over time",
        "Incident log and follow-up actions",
      ],
      elements: [
        "Risk badges",
        "Blocked-until-complete checklist",
        "Evidence links",
        "Quarterly review reminders",
        "Export for audit",
      ],
    },
    tables: [
      {
        title: "Governance framework principles",
        headers: ["Principle", "What it means in practice"],
        rows: [
          ["Human oversight", "A named person can stop or override the system"],
          ["Transparency", "Users are told when AI is involved and what it does"],
          ["Data protection", "Lawful basis, minimization, and retention are documented"],
          ["Fairness", "Bias testing on the groups the system affects"],
          ["Accountability", "One owner per system, recorded in the inventory"],
          ["Security", "Access control, secrets handling, and logging"],
          ["Sustainability", "Model and infrastructure cost and energy considered"],
          ["Auditability", "Decisions and overrides are reconstructable"],
        ],
      },
    ],
    risks: [
      {
        risk: "Shadow AI outside the inventory",
        impact: "High",
        mitigation: "Discovery sweeps, easy registration, procurement gate",
      },
      {
        risk: "Checklist becomes theatre",
        impact: "Medium",
        mitigation: "Evidence required per item, sampling audits",
      },
      {
        risk: "Incorrect AI Act classification",
        impact: "High",
        mitigation: "Documented reasoning, legal review, periodic reassessment",
      },
      {
        risk: "Stale data in the dashboard",
        impact: "Medium",
        mitigation: "Quarterly owner review with reminders",
      },
    ],
    roadmap: [
      {
        phase: "Phase 1: Framework",
        timeframe: "Weeks 1–2",
        items: ["Risk levels", "Checklist definition", "Roles and accountability map"],
      },
      {
        phase: "Phase 2: Prototype",
        timeframe: "Weeks 3–4",
        items: ["Inventory and detail views", "Checklist flow", "Incident log"],
      },
      {
        phase: "Phase 3: Pilot",
        timeframe: "Months 2–3",
        items: ["Register existing systems", "Run first quarterly review", "Report to management"],
      },
    ],
    changeManagement: [
      "Owner onboarding sessions",
      "Lightweight registration so compliance is easier than avoidance",
      "Quarterly governance review in the management agenda",
      "Clear escalation path for employees",
    ],
    metrics: [
      {
        group: "Coverage",
        items: [
          "Share of AI systems registered",
          "Share with a named owner",
          "Share with completed checklist",
        ],
      },
      {
        group: "Compliance",
        items: [
          "AI Act classifications completed",
          "GDPR reviews completed",
          "Open incidents older than 30 days",
        ],
      },
      { group: "Trust", items: ["Trust survey score", "User complaints", "Explanation requests"] },
    ],
    insight: "Responsible AI requires governance, transparency, and accountability.",
  },
];

export type Listing = Project | Research;
export const projects: Listing[] = [...research, ...productStudies];

export const portfolioFilters = [
  "All",
  "Applied AI",
  "Information visualization",
  "AI Strategy",
  "Product Management",
  "UX for AI",
  "Technical Prototype",
  "Business Analysis",
  "Responsible AI",
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

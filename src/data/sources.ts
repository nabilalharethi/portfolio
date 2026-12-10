export type Source = {
  title: string;
  publisher: string;
  url: string;
  note: string;
};

export const sources: Record<string, Source[]> = {
  readiness: [
    {
      title: "OECD AI Principles and the OECD.AI Index",
      publisher: "OECD",
      url: "https://oecd.ai/en/ai-index",
      note: "Public framework used here for the strategy, data, technology, people and governance dimensions.",
    },
    {
      title: "Regulation (EU) 2024/1689 — the AI Act",
      publisher: "European Commission",
      url: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
      note: "Source of the risk-tier language and the oversight requirements referenced in the governance dimension.",
    },
    {
      title: "AI Incident Database",
      publisher: "Responsible AI Collaborative / OECD catalogue",
      url: "https://oecd.ai/en/catalogue/tools/ai-incident-database",
      note: "Free, open index of real AI harms — useful evidence when arguing for oversight before deployment.",
    },
  ],
  documents: [
    {
      title: "CORD: A Consolidated Receipt Dataset for Post-OCR Parsing",
      publisher: "Clova AI (CC BY 4.0)",
      url: "https://github.com/clovaai/cord",
      note: "Free receipt dataset with field-level ground truth; the queue below uses its record structure.",
    },
    {
      title: "RVL-CDIP document classification dataset",
      publisher: "Harley, Ufkes & Derpanis",
      url: "https://adamharley.com/rvl-cdip/",
      note: "400,000 scanned business documents in 16 classes, including an invoice class.",
    },
    {
      title: "Document Processing Benchmark",
      publisher: "Thoughtworks (Hugging Face)",
      url: "https://huggingface.co/datasets/thoughtworks/document-processing-benchmark",
      note: "Eight public document datasets normalised into one schema, with real cost, latency and accuracy figures.",
    },
    {
      title: "Information Redundancy and Biases in Public Document Information Extraction Benchmarks",
      publisher: "BNP Paribas, arXiv:2304.14936",
      url: "https://ar5iv.labs.arxiv.org/html/2304.14936",
      note: "Why headline accuracy on these benchmarks overstates real production performance.",
    },
  ],
  roi: [
    {
      title: "California County ACR projects $1.4M in annual cost savings with document processing automation",
      publisher: "C3 AI customer story (2025)",
      url: "https://c3.ai/wp-content/uploads/2025/08/25_0804_C3_AI_CaseStudy_Document_Processing_CA_County.pdf",
      note: "Published public-sector document automation case with a stated annual saving.",
    },
    {
      title: "Legal document processing at the Ministry of Economy and Finance, France",
      publisher: "Context Windows case library (2025)",
      url: "https://www.contextwindows.ai/case-study/ministry-of-economy-and-finance-france-legal-document-processing",
      note: "Reported €2M saving and retrieval time cut from two days to two minutes.",
    },
    {
      title: "Document Processing Benchmark — per-document cost and latency",
      publisher: "Thoughtworks (Hugging Face)",
      url: "https://huggingface.co/datasets/thoughtworks/document-processing-benchmark",
      note: "Free source for the running-cost side of the model instead of vendor estimates.",
    },
  ],
  governance: [
    {
      title: "Algorithm Register of the Dutch Government",
      publisher: "Government of the Netherlands",
      url: "https://algoritmes.overheid.nl/en/algoritme",
      note: "Over 1,400 publicly documented government algorithms — the register entries shown here are real.",
    },
    {
      title: "Risk Profiling for Social Welfare Re-examination (ALGO:AA:2023:02)",
      publisher: "Algorithm Audit",
      url: "https://algorithmaudit.eu/algoprudence/cases/aa202302_risk-profiling-for-social-welfare-reexamination/",
      note: "Independent published audit of welfare risk profiling, including the normative advice commission's conditions.",
    },
    {
      title: "Inside Amsterdam's high-stakes experiment to create fair welfare AI",
      publisher: "MIT Technology Review, Lighthouse Reports & Trouw (June 2025)",
      url: "https://www.technologyreview.com/2025/06/11/1118233/amsterdam-fair-welfare-ai-discriminatory-algorithms-failure/",
      note: "Investigative account of the Amsterdam Smart Check pilot and why it was withdrawn.",
    },
    {
      title: "AI Incidents and Hazards Monitor (AIM)",
      publisher: "OECD",
      url: "https://oecd.ai/en/incidents-methodology",
      note: "Free, continuously updated evidence base of real AI incidents and hazards.",
    },
  ],
};

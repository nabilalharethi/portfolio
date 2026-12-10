export type Model = {
  id: string;
  name: string;
  short: string;
  owner: string;
  useCase: string;
  tier: "High" | "Limited" | "Minimal";
  drift: number;
  oversight: string;
  lastReview: string;
  register: string;
  controls: { name: string; done: boolean }[];
  incidents: { date: string; text: string; open: boolean }[];
};

export const models: Model[] = [
  {
    id: "36585638",
    short: "Benefit re-exam",
    name: "Re-examining benefit recipients",
    owner: "Municipality of Rotterdam",
    register: "https://algoritmes.overheid.nl/en/algoritme/36585638",
    useCase: "Selected social welfare recipients for re-examination of their benefit entitlement",
    tier: "High",
    drift: 0.38,
    oversight: "Case worker investigates; the model only selects who is looked at",
    lastReview: "Independent audit published 2023",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Independent external audit published", done: true },
      { name: "Bias testing across protected groups", done: true },
      { name: "Selection criteria judged proportionate", done: false },
      { name: "Model withdrawn pending redesign", done: true },
    ],
    incidents: [
      {
        date: "2023",
        text: "Algorithm Audit found the profiling criteria risked treating selection as suspicion; use was halted.",
        open: false,
      },
    ],
  },
  {
    id: "95794697",
    short: "Smart Check",
    name: "Smart Check — income support (Slimme check)",
    owner: "Municipality of Amsterdam",
    register: "https://algoritmes.overheid.nl/nl/algoritme/95794697",
    useCase: "Flagged income support applications as worth further investigation",
    tier: "High",
    drift: 0.29,
    oversight: "Employee decides; the model advises only",
    lastReview: "Register entry updated 10 September 2025 — status: out of use",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "DPIA, IAMA and ethics assessment completed", done: true },
      { name: "Bias testing across protected groups", done: true },
      { name: "Fairness sustained in live operation", done: false },
      { name: "Model card published", done: true },
    ],
    incidents: [
      {
        date: "2025-06-11",
        text: "MIT Technology Review, Lighthouse Reports and Trouw documented that bias fixes in testing did not hold in production; the pilot was stopped.",
        open: false,
      },
    ],
  },
  {
    id: "98945854",
    short: "Waste routing",
    name: "Dynamic waste collection",
    owner: "Municipality of Utrecht",
    register: "https://algoritmes.overheid.nl/en/algoritme/98945854",
    useCase: "Plans waste collection routes from container fill-level data",
    tier: "Minimal",
    drift: 0.07,
    oversight: "Planners review and can override the route proposal",
    lastReview: "Register entry maintained by the municipality",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "No personal data used in the decision", done: true },
      { name: "Human override possible", done: true },
      { name: "Performance monitored against actual collections", done: true },
      { name: "Model card published", done: true },
    ],
    incidents: [],
  },
  {
    id: "chatamsterdam",
    short: "ChatAmsterdam",
    name: "ChatAmsterdam",
    owner: "Municipality of Amsterdam",
    register: "https://algoritmes.overheid.nl/en/algoritme",
    useCase: "Language-model assistant answering resident questions about municipal services",
    tier: "Limited",
    drift: 0.19,
    oversight: "Transparency duty: residents are told they are talking to an AI system",
    lastReview: "Among the most recently updated register entries",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Users informed they interact with AI (AI Act transparency)", done: true },
      { name: "Sources of answers documented", done: true },
      { name: "Personal data handling reviewed", done: true },
      { name: "Answer quality monitored in production", done: false },
    ],
    incidents: [],
  },
  {
    id: "kvk-invoerhulp",
    short: "KvK activity codes",
    name: "Invoerhulp Bedrijfsactiviteiten (LLM)",
    owner: "Netherlands Chamber of Commerce (KvK)",
    register: "https://algoritmes.overheid.nl/en/algoritme",
    useCase: "Suggests business activity codes from a free-text description during registration",
    tier: "Limited",
    drift: 0.14,
    oversight: "The registering entrepreneur confirms or changes the suggestion",
    lastReview: "Among the most recently updated register entries",
    controls: [
      { name: "Published in the national algorithm register", done: true },
      { name: "Suggestion always confirmed by a human", done: true },
      { name: "Classification accuracy monitored", done: false },
      { name: "Fallback to manual entry available", done: true },
      { name: "Model card published", done: true },
    ],
    incidents: [],
  },
];


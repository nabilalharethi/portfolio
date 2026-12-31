export { experience, highlights } from "./experience";
export const profile = {
  name: "Nabil Al-Harethi",
  title: "AI Product Engineer",
  location: "Växjö, Sweden",
  email: "nabilalharethi@gmail.com",
  linkedin: "https://www.linkedin.com/in/nabil-al-harethi-1b88a6122/",
  github: "https://github.com/nabilalharethi",
  cv: "/Nabil_Al-Harethi_CV.pdf",
  intro:
    "Full-stack engineer and MSc student in Interactive AI Systems. I worked on an AI recruiting platform at SITA.dev and built real-time web features at RedRiver. I’m interested in making model outputs easier to inspect, test and correct.",
};
export const skillGroups = [
  {
    group: "Applied AI",
    items: [
      "LLM integration",
      "intent classification",
      "prompt design",
      "human-in-the-loop workflows",
    ],
  },
  {
    group: "Development",
    items: [
      "Python",
      "TypeScript",
      "JavaScript",
      "C#",
      "FastAPI",
      "ASP.NET Core",
      "React",
      "Next.js",
      "Angular",
    ],
  },
  {
    group: "Data and tools",
    items: ["SQL", "PostgreSQL", "MySQL", "Supabase", "Docker", "Git", "Postman", "CI/CD"],
  },
  {
    group: "Languages",
    items: ["Arabic (native)", "English (fluent)", "Swedish (professional working proficiency)"],
  },
];
export const education = [
  {
    degree: "MSc in Interactive AI Systems",
    school: "Linnaeus University, Sweden",
    period: "2026 – ongoing",
    label: "Focus",
    items: [
      "Machine Learning for Interactive Systems",
      "Explainable AI",
      "Information Visualization",
      "AI Ethics and Sustainability",
      "Research Methods",
    ],
  },
  {
    degree: "BSc in Computer Science, Software Technology",
    school: "Linnaeus University, Sweden",
    period: "2022 – 2026",
    label: "Focus",
    items: [
      "Software Design",
      "Algorithms",
      "Databases",
      "Object-Oriented Design",
      "Software Testing",
    ],
  },
];

export const capabilities = [
  {
    title: "Applied AI",
    body: "I build small experiments that make a prediction easier to question. In TriageLab, reviewers can see which words support a suggested route and decide when to handle a ticket themselves.",
    deliverables: [
      "Classification and ranking",
      "Retrieval with citations",
      "Human review workflows",
    ],
  },
  {
    title: "Full-stack engineering",
    body: "At SITA.dev I connected recruiting interfaces to APIs and data models. At RedRiver I worked across Angular, ASP.NET Core and real-time notifications.",
    deliverables: [
      "React and Angular interfaces",
      "FastAPI and ASP.NET Core services",
      "Database migrations and API tests",
    ],
  },
  {
    title: "Information visualization",
    body: "I make aggregate results traceable to individual observations. In PlotWitness you can move from a score to the question, answer position and evidence behind it.",
    deliverables: [
      "Linked charts and tables",
      "Interactive filtering",
      "Publication-ready SVG figures",
    ],
  },
  {
    title: "Human–AI interaction",
    body: "I prototype interfaces where the person can reverse a choice, compare alternatives and question a recommendation. Clayform and Glide explore different ways of learning from input.",
    deliverables: [
      "Preference elicitation",
      "Interaction prototypes",
      "Review and correction tools",
    ],
  },
  {
    title: "Evaluation",
    body: "I compare systems on matched cases and test how sensitive the conclusions are to the data or metric. I separate results on simulated data from observations about people.",
    deliverables: ["Paired model comparisons", "Reproducible benchmarks", "Study design"],
  },
];
export const focusCards = capabilities.slice(0, 3);
export const whatIBring = [...focusCards, capabilities[3]!];
export const workMethod = [
  {
    step: "1",
    title: "Start with a decision",
    body: "Identify the choice a person has to make and what a wrong answer would cost.",
  },
  {
    step: "2",
    title: "Build a baseline",
    body: "Start with a simple rule or existing workflow so there is something concrete to compare.",
  },
  {
    step: "3",
    title: "Make the evidence visible",
    body: "Connect a prediction to the input, source or comparison behind it.",
  },
  {
    step: "4",
    title: "Give people control",
    body: "Let the person correct a suggestion and see what changes.",
  },
  {
    step: "5",
    title: "Test the limits",
    body: "Check difficult cases and document where the result depends on an assumption.",
  },
];

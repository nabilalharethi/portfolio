export type Research = {
  slug: string;
  cardTitle: string;
  summary: string;
  image: string;
  tags: string[];
  categories: string[];
  tools: string[];
  question: string;
  method: string;
  tryIt: string;
  limits: string;
  role: string;
  deliverables: string[];
  demo?: string;
  download?: string;
  repository?: string;
};

const study = (
  name: string,
  extension: string,
  fields: Omit<
    Research,
    "slug" | "cardTitle" | "image" | "demo" | "download" | "role" | "categories" | "deliverables"
  > & { categories?: string[]; slug?: string },
) => {
  const slug = fields.slug ?? name.toLowerCase();
  return {
    slug,
    cardTitle: name,
    image: `/work/${name}.${extension}`,
    role: "Designer and developer",
    categories: ["Technical Prototype", "UX for AI", "Applied AI"],
    deliverables: ["Interactive demo", "Source code", "Evaluation notes"],
    demo: `/research/${slug}/index.html`,
    download: `/${name}.zip`,
    ...fields,
  };
};

export const research: Research[] = [
  {
    slug: "plotwitness",
    cardTitle: "PlotWitness",
    role: "Independent researcher and developer",
    summary:
      "Two runs got the same score. More than half the cases switched between right and wrong. Explore what changed when I reordered the answer choices.",
    image: "/work/PlotWitness.svg",
    tags: ["AI evaluation", "Information visualization", "HCI"],
    categories: [
      "Applied AI",
      "Information visualization",
      "Responsible AI",
      "Technical Prototype",
      "UX for AI",
    ],
    tools: ["JavaScript", "Python", "SQLite", "DeepSeek"],
    question: "What does a single accuracy score hide?",
    method:
      "I ran multilingual reading questions through two models and rotated the four answer choices. I matched predictions by the original answer so that a change in position alone would never count as a mistake.",
    tryIt:
      "Follow English question B006. The model picks the last position in all four layouts. The correct answer moves from the last position to the first.",
    limits:
      "I selected this comparison after inspecting the scores. Translations of a single question are related. These results describe the recorded runs. The separate study of how people review citations is a pilot design with simulated examples.",
    deliverables: [
      "Answer Atlas",
      "SQLite reports",
      "Uncertainty analysis",
      "Research analyst",
      "Evidence notes",
      "Research draft",
    ],
    demo: "/research/plotwitness/index.html",
    repository: "https://github.com/nabilalharethi/plotwitness",
    download: "https://nabilalharethi.github.io/plotwitness/PlotWitness-Offline.zip",
  },
  {
    slug: "transitmind",
    cardTitle: "TransitMind",
    role: "Independent researcher and developer",
    summary:
      "How long should a bus wait for a late connection? Replay 36 trips in Växjö and see how a change of 30 seconds affects riders on both buses.",
    image: "/work/TransitMind.jpg",
    tags: ["Graph neural networks", "Transit simulation", "Geospatial visualization"],
    categories: ["Applied AI", "Information visualization", "Technical Prototype", "UX for AI"],
    tools: ["Python", "PyTorch", "FastAPI", "JavaScript", "Canvas"],
    question: "Can a forecast help a driver decide when to leave?",
    method:
      "I represented nine Växjö bus lines as a graph of 145 stops. A graph neural network predicts delays several stops ahead. The simulator uses recent prediction errors to estimate how often a connection might be missed, then compares seven departure times.",
    tryIt:
      "Play the campus trip in the simulator. Change the walking time, then increase the number of people already on Line 4. Watch how the suggested hold changes. The Stockholm example lets you test a separate connection at Slussen using saved timetable estimates.",
    limits:
      "The archive records departures. Walking times, passenger counts and missed connections are simulated. The model was evaluated in Växjö. The Stockholm example uses timetable estimates without the Växjö model. This demo uses saved data and is for research only.",
    deliverables: ["Transfer simulator", "Model evaluation", "Stockholm timetable example"],
    demo: "/research/transitmind/index.html",
    repository: "https://github.com/nabilalharethi/Transfer_simulator",
  },
  study("Clayform", "webp", {
    summary:
      "Teach a model your taste in ceramics. Refine a 3D vessel in your own words, go back to an earlier version or compare two learning methods in a blind choice.",
    tags: ["Preference learning", "3D design", "HCI"],
    repository: "https://github.com/nabilalharethi/Clayform",
    tools: ["JavaScript", "Bayesian modelling", "Canvas 3D rendering", "DeepSeek"],
    question: "Can you teach a design tool your taste without sliders?",
    method:
      "Each time you choose a vessel, Clayform updates its estimate of your preferences. For the next question, it looks for a pair that will help it distinguish between the styles you might like.",
    tryIt:
      "In the studio, compare two openings while keeping the rest of the vessel fixed. Reverse an early vote to see how the model responds. After eight choices, rotate the suggested form, refine it and export the 3D mesh.",
    limits:
      "Eight choices cover a small family of shapes. In a simulation with 120 artificial preference profiles, adaptive questions improved agreement on unseen pairs by 4.02 percentage points. Whether people prefer the resulting designs remains an open question.",
  }),
  {
    slug: "afterclass",
    cardTitle: "AfterClass",
    role: "Independent researcher and developer",
    summary:
      "You have 30 minutes between classes in Växjö. Where can you study, and when should you leave? Plan both walks and see how the recommendations given to 96 other students affect your options.",
    image: "/work/AfterClass.webp",
    tags: ["Human–AI interaction", "3D visualization", "Forecasting"],
    categories: [
      "Applied AI",
      "Information visualization",
      "Responsible AI",
      "Technical Prototype",
      "UX for AI",
    ],
    tools: ["WebGL 2", "Canvas", "JavaScript", "Node.js", "Python", "DeepSeek"],
    question: "Can a good recommendation create its own crowd?",
    method:
      "I compared three ways to suggest a study space. Send everybody to the place with the most seats, recommend the nearest building, or coordinate suggestions across campus. In the default simulation those choices seat 35, 66 and 84 of the same 96 students. DeepSeek turns a written request into settings you can review. A separate model forecasts arrivals. The break planner weighs the time you could study against the chance of finding a suitable space.",
    tryIt:
      "Plan a 30-minute break from K to D. Compare the library with Building B, then switch to a discussion for two. Check the replay at 12:04 to see which desks are free. To explore the crowd behind the forecast, follow Student #31 and compare Most free seats with Coordinated at arrival.",
    limits:
      "This independent prototype uses simulated students and vacancies. The library zone names come from the university. The architecture, lighting, desk counts and walking speeds are illustrative. The 3D figures use four fictional faces and simulated movements. Training and evaluation share the same assumptions. There are no live bookings or student records. Map data © OpenStreetMap contributors. Terrain from Copernicus GLO-30.",
    deliverables: [
      "Break planner for individuals and groups",
      "First-person student replay",
      "3D campus and 15 walkable study rooms",
      "Student close-ups, animated hands and moving shadows",
      "Seat forecasts",
      "Reproducible experiment",
      "Local API",
    ],
    demo: "/research/afterclass/index.html",
    repository: "https://github.com/nabilalharethi/afterclass",
    download: "https://github.com/nabilalharethi/afterclass/archive/refs/heads/main.zip",
  },
  study("Walkspan", "webp", {
    summary:
      "Where would another library help most in Växjö? Explore a 3D street map and see how a single assumption about where people live changes the leading location.",
    tags: ["Spatial analysis", "Human–AI interaction", "3D visualization"],
    categories: [
      "Applied AI",
      "Information visualization",
      "Responsible AI",
      "Technical Prototype",
      "UX for AI",
    ],
    repository: "https://github.com/nabilalharethi/portfolio/tree/main/public/research/walkspan",
    tools: ["DeepSeek", "WebGL 2", "TypeScript", "Python", "NetworkX", "Node.js"],
    question: "How sensitive is a library plan to the way we map the population?",
    method:
      "I combined Statistics Sweden’s 2025 population grid with OpenStreetMap walking paths, three existing libraries and twelve hypothetical sites near schools. The model tests each eligible combination. DeepSeek interprets a request and presents the settings for review. The browser calculates routes and coverage.",
    tryIt:
      "Start with one new site and a 15-minute limit. Araby reaches the most people under the distributed model. Change Population to Grid centre and Hov takes the lead. Zoom in on the cathedral or select a street to trace its shortest modeled walk.",
    limits:
      "This is an independent simulation, not a municipal proposal. It covers 55 selected squares. Counts depend on assumed origins, walking speed and mapped connections. Most building heights and landmark details are estimates. Map data © OpenStreetMap contributors, population from Statistics Sweden, relief from Copernicus GLO-30.",
  }),
  study("Refrain", "webp", {
    summary:
      "Listen to two parts of a track and compare a visual map of their sound. Find a recurring melody, even after a key change.",
    tags: ["Audio ML", "Information visualization"],
    tools: ["Web Audio", "JavaScript", "K-means"],
    categories: ["Information visualization", "Technical Prototype", "Applied AI"],
    question: "Can you see where a melody comes back?",
    method:
      "I paired a self-similarity map with two listening positions. Clustering groups sections by their audio features so you can compare visual patterns with what you hear.",
    tryIt:
      "Pick two points in the track. Listen to both clips and change the comparison to see how a shift in key affects the match.",
    limits:
      "Similar features do not guarantee that two sections sound the same. Audio you choose stays in the browser.",
  }),
  study("Glide", "webp", {
    summary:
      "Compare three ways of selecting a target and replay your cursor path to see when prediction helps.",
    tags: ["HCI", "Prediction"],
    tools: ["JavaScript", "Pointer events", "Trajectory modelling"],
    question: "Where is your pointer going to land?",
    method:
      "I built a pointing task that uses the movement of your cursor to anticipate a destination. Replay makes the moment of prediction visible alongside the path you took.",
    tryIt:
      "Move toward a target, change direction and compare the three interaction modes. Watch the prediction during the replay.",
    limits:
      "The built-in benchmark uses simulated trajectories. Establishing a benefit for people would require a controlled user study.",
  }),
  study("VisionSets", "svg", {
    summary:
      "Moving a digit by one pixel changed a prediction. Inspect the strokes that mattered and decide when to ask for a second opinion.",
    tags: ["Computer vision", "Explainability"],
    tools: ["JavaScript", "Digit classification", "Model evaluation"],
    question: "When should a digit classifier defer to a person?",
    method:
      "The experiment puts the original input, a small image change and the resulting predictions side by side. A visual explanation shows where the classifier is sensitive.",
    tryIt:
      "Start with sample 6. Shift the digit, compare the predicted labels and inspect what happens when you change the review threshold.",
    limits:
      "A sensitivity map describes how this classifier responds to a specific input. It cannot establish the cause of an error.",
  }),
  study("PaperTrail", "svg", {
    summary:
      "Search notes on 18 papers, compare four retrieval methods and flag citations that miss the point.",
    tags: ["Retrieval", "Citation review"],
    tools: ["BM25", "Rank fusion", "JavaScript"],
    question: "Does the cited paper actually support the answer?",
    method:
      "I built a small retrieval lab for comparing lexical search, character trigrams and combined rankings. Each result stays connected to the research note behind it.",
    tryIt:
      "Search for a topic, change the ranking method and read the first three results. Check whether each source supports the question you asked.",
    limits:
      "The index covers selected notes. Read the original paper before using a claim in a literature review.",
  }),
  study("PolicyReplay", "svg", {
    summary:
      "Evaluate a recommendation policy using simulated feedback. Compare four estimates against a known result.",
    tags: ["Recommendation", "Simulation"],
    tools: ["JavaScript", "LinUCB", "Off-policy evaluation"],
    categories: ["Applied AI", "Information visualization", "Technical Prototype"],
    question: "Can old click logs tell us how a new recommender would perform?",
    method:
      "I simulated a system that chooses which item to show. The experiment retains the outcome of that choice and lets you compare estimates for a different recommendation policy.",
    tryIt:
      "Reduce random traffic in the original logs and inspect how far each estimate moves from the simulation’s known result.",
    limits:
      "The simulator supplies a reference answer that is normally unavailable in production. Its results cannot predict actual customer behavior.",
  }),
  {
    ...study("TriageLab", "svg", {
      summary:
        "Test a support ticket classifier and decide which uncertain requests should go to a person.",
      tags: ["Machine learning", "Human review"],
      tools: ["Python", "FastAPI", "SQLite", "JavaScript"],
      question: "When should a classifier ask for help?",
      method:
        "A TF-IDF vectorizer and logistic regression model learn four routes from 100 fictional support requests. The browser uses exported weights. The full project adds a FastAPI service, review history and edit checks.",
      tryIt:
        "Write a ticket that mentions billing and delivery. Inspect the strongest words, correct the suggested route and increase the threshold.",
      limits:
        "The English dataset is small and the scores are uncalibrated. The browser resets review decisions on reload.",
    }),
    demo: "/lab/index.html",
  },
  study("RenderRank", "webp", {
    summary:
      "Try three identical checkout buttons. A screenshot cannot tell you which one will respond to a click.",
    tags: ["Software testing", "Applied ML"],
    tools: ["Python", "Browser automation", "Ranking"],
    question: "Which broken interfaces should a tester inspect first?",
    method:
      "I generated 640 checkout comparisons across eight designs, including 160 faults. Each round held out one design and allowed a review budget of 20% of its cases.",
    tryIt:
      "Try the working button. Switch to an invisible overlay and then a missing handler. The pixels stay the same while interaction changes.",
    limits:
      "The fixtures are synthetic. Results on these designs need validation on real interfaces and failure reports.",
  }),
  {
    slug: "crawler-audit",
    cardTitle: "Inside robots.txt",
    role: "BSc research and development",
    image: "/work/crawler.svg",
    summary:
      "I examined 806 domains to find conflicts between crawler restrictions and more specific permissions.",
    tags: ["Python", "BSc research"],
    categories: ["Responsible AI", "Information visualization"],
    tools: ["Python", "Flask", "Data visualization"],
    deliverables: ["Semantic Configuration Analyzer", "Classification of 806 domains"],
    question: "Can valid rules still leave a path open?",
    method:
      "I built the Semantic Configuration Analyzer to inspect overlapping rules. A restriction on /archive/ can coexist with a more specific permission for /archive/sample/. The interface flags the overlap for review.",
    tryIt:
      "Of 806 configurations, 563 named specific crawlers while leaving default access open. The largest group accounted for 69.9% of the sample.",
    limits:
      "Configuration files describe access rules. They cannot establish a publisher’s intent or tell us how a particular crawler behaved.",
    repository: "https://github.com/nabilalharethi/semantic-rep-analyzer",
  },
];

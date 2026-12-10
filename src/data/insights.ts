export type Reference = {
  /** Citation marker used in the body text, e.g. "1". */
  id: string;
  authors: string;
  year: string;
  title: string;
  venue: string;
  url: string;
};

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
  /** Optional labelled list rendered as a definition-style block. */
  list?: { label: string; text: string }[];
};

export type EvidenceRow = {
  finding: string;
  detail: string;
  source: string;
};

export type Insight = {
  slug: string;
  title: string;
  category: string;
  takeaway: string;
  minutes: number;
  standfirst: string;
  sections: ArticleSection[];
  evidence: EvidenceRow[];
  practice: string[];
  references: Reference[];
};

export const insights: Insight[] = [
  {
    slug: "why-ai-projects-fail",
    title: "Why Many AI Projects Fail Before the First Line of Code",
    category: "Strategy",
    minutes: 9,
    takeaway:
      "The published evidence points at problem framing, data ownership and organisational learning , not model accuracy , as the dominant causes of failure.",
    standfirst:
      "Only about a tenth of companies report significant financial benefit from AI, and practitioners believe AI projects fail more often than conventional IT projects. The research literature is remarkably consistent about why: the decisive mistakes are made before any model is trained.",
    sections: [
      {
        heading: "The failure rate is real, but the popular number is not",
        paragraphs: [
          "The figure most often quoted in AI marketing , that 85 percent of AI projects fail , cannot be traced to a citable primary study. It circulates through secondary coverage without a verifiable source, and repeating it damages the credibility of an otherwise sound argument. There is, however, plenty of solid evidence that value realisation is rare.",
          "The MIT Sloan Management Review and BCG global executive study found that only around 10 percent of companies obtain significant financial benefits from artificial intelligence, despite near-universal executive enthusiasm [2]. An earlier wave of the same research programme reported that while roughly nine in ten executives saw AI as a business opportunity, far fewer organisations had adopted it in even one function [1].",
          "RAND's 2024 study, based on 65 interviews with data scientists and engineers, found that about 80 percent of respondents believed AI project failure rates exceed those of ordinary IT projects, and traced the causes to misunderstood problems, poor data understanding and organisational misalignment rather than to model performance [3].",
        ],
      },
      {
        heading: "Four failure factors that appear in every study",
        paragraphs: [
          "Expert-interview research published in the International Journal of Information Systems and Project Management identifies a recurring cluster: data quality and availability, unclear problem definition, unrealistic expectations, and low organisational AI maturity [4]. None of these are model problems. All of them are decidable in the first two weeks of an engagement.",
          "Information systems research adds a structural explanation. Implementing AI demands organisational capabilities that classic IT capabilities do not cover, because AI systems are inscrutable , their outputs are hard to explain , and continuously data-dependent rather than deployed once and left alone [5]. A company that treats an AI initiative as a software delivery project is missing half the required capability.",
        ],
        list: [
          {
            label: "Problem framing",
            text: "Which decision or task changes, who performs it today, at what cost, and what measurable difference counts as success.",
          },
          {
            label: "Data ownership",
            text: "Who owns each source, whether access is contractually and legally possible, and what condition the data is actually in.",
          },
          {
            label: "Expectation setting",
            text: "A stated accuracy and coverage target, plus what the system will deliberately not attempt.",
          },
          {
            label: "Organisational maturity",
            text: "Whether anyone is accountable for adoption, not only for delivery, and whether processes can be redesigned around the tool.",
          },
        ],
      },
      {
        heading: "Why failing projects keep going",
        paragraphs: [
          "The information systems literature explained project persistence long before AI. Keil's work on project escalation established that large software projects continue past the point of rational continuation because of escalation of commitment [7], and the later empirical test across hundreds of respondents showed that sunk-cost and self-justification dynamics predict continuation better than technical performance does [6].",
          "This is directly applicable to AI portfolios. A pilot with a sponsor's name on it rarely gets cancelled on evidence; it gets quietly extended. The remedy in the literature is de-escalation mechanics: pre-agreed checkpoints, external review, and a kill criterion written down before the work starts.",
        ],
      },
      {
        heading: "What organisational learning changes",
        paragraphs: [
          "The most useful finding for a strategist is that returns follow process redesign. The MIT Sloan and BCG organisational learning study found that companies achieving significant financial benefit were the ones that changed how work is done and built feedback loops between people and the system, rather than layering a model on an unchanged workflow [2].",
          "That is the same mechanism economists identified for earlier general purpose technologies: IT contributes far more to productivity when combined with complementary organisational investment such as decentralised decision rights and training [8]. AI does not remove that requirement; it raises it.",
        ],
      },
    ],
    evidence: [
      {
        finding: "Financial benefit from AI is rare",
        detail: "Only about 10% of companies report significant financial benefits from AI",
        source: "MIT SMR / BCG [2]",
      },
      {
        finding: "Practitioners see AI failing more than IT",
        detail: "~80% of 65 interviewed practitioners believed AI failure rates exceed IT project rates",
        source: "RAND 2024 [3]",
      },
      {
        finding: "Causes are organisational, not technical",
        detail: "Data quality, unclear problem definition, unrealistic expectations, low maturity",
        source: "Schlegel et al. 2021 [4]",
      },
      {
        finding: "Failing projects escalate rather than stop",
        detail: "Sunk-cost and self-justification predict continuation better than performance",
        source: "Keil, Mann & Rai 2000 [6]",
      },
    ],
    practice: [
      "Write the problem statement, baseline cost and success metric before any tooling discussion, and refuse to start without all three.",
      "Name an adoption owner in the business, separate from the delivery owner.",
      "Set a kill criterion and a review date at kickoff, so stopping is a planned option rather than an admission of failure.",
      "Budget for process redesign and training as line items, not as change-management afterthoughts.",
    ],
    references: [
      {
        id: "1",
        authors: "Ransbotham, S., Khodabandeh, S., Fehling, R., LaFountain, B., & Kiron, D.",
        year: "2019",
        title: "Winning With AI",
        venue: "MIT Sloan Management Review / BCG Global Executive Study",
        url: "https://sloanreview.mit.edu/projects/scholars/winning-with-ai/",
      },
      {
        id: "2",
        authors: "Ransbotham, S., Khodabandeh, S., Kiron, D., Candelon, F., Chu, M., & LaFountain, B.",
        year: "2020",
        title: "Expanding AI's Impact With Organizational Learning",
        venue: "MIT Sloan Management Review / BCG",
        url: "https://sloanreview.mit.edu/projects/scholars/expanding-ais-impact-with-organizational-learning/",
      },
      {
        id: "3",
        authors: "Ryseff, J., De Bruhl, B. F., & Newberry, S. J.",
        year: "2024",
        title:
          "The Root Causes of Failure for Artificial Intelligence Projects and How They Can Succeed",
        venue: "RAND Corporation, RRA2680-1",
        url: "https://www.rand.org/pubs/research_reports/RRA2680-1.html",
      },
      {
        id: "4",
        authors: "Schlegel, D., Schuler, K., & Westenberger, J.",
        year: "2021",
        title: "Failure Factors of AI Projects: Results From Expert Interviews",
        venue: "International Journal of Information Systems and Project Management, 9(3)",
        url: "https://www.sciencesphere.org/ijispm/archive/ijispm-110302.pdf",
      },
      {
        id: "5",
        authors: "Weber, M., Engert, M., Schaffer, N., Weking, J., & Krcmar, H.",
        year: "2022",
        title:
          "Organizational Capabilities for AI Implementation — Coping with Inscrutability and Data Dependency in AI",
        venue: "Information Systems Frontiers",
        url: "https://doi.org/10.1007/s10796-022-10297-y",
      },
      {
        id: "6",
        authors: "Keil, M., Mann, J., & Rai, A.",
        year: "2000",
        title:
          "Why Software Projects Escalate: An Empirical Analysis and Test of Four Theoretical Models",
        venue: "MIS Quarterly, 24(4), 631–664",
        url: "https://doi.org/10.2307/3250950",
      },
      {
        id: "7",
        authors: "Keil, M.",
        year: "1995",
        title: "Pulling the Plug: Software Project Management and the Problem of Project Escalation",
        venue: "MIS Quarterly, 19(4), 421–447",
        url: "https://doi.org/10.2307/249627",
      },
      {
        id: "8",
        authors: "Brynjolfsson, E., & Hitt, L. M.",
        year: "2000",
        title:
          "Beyond Computation: Information Technology, Organizational Transformation and Business Performance",
        venue: "Journal of Economic Perspectives, 14(4), 23–48",
        url: "https://doi.org/10.1257/jep.14.4.23",
      },
    ],
  },

  {
    slug: "human-in-the-loop-oversight",
    title: "Human-in-the-Loop AI: Oversight Is a Design Problem, Not a Safety Net",
    category: "Responsible AI",
    minutes: 10,
    takeaway:
      "A meta-analysis of 106 studies found human–AI combinations on average performed worse than the better of human or AI alone. Oversight only helps when it is deliberately designed.",
    standfirst:
      "Putting a human in the loop is treated as a guarantee of safety. The empirical record says otherwise: reviewers miss errors, over-rely on confident systems, and abandon accurate models after a single visible mistake. Effective oversight has to be engineered.",
    sections: [
      {
        heading: "The uncomfortable meta-analysis",
        paragraphs: [
          "Vaccaro, Almaatouq and Malone systematically reviewed 106 experiments comparing human-alone, AI-alone and human–AI performance in Nature Human Behaviour. On average, the combinations performed worse than the best of the two alone , negative synergy, not complementarity [1].",
          "The breakdown matters more than the headline. Synergy appeared mainly in content creation tasks, where a person edits and improves a draft. In decision-making tasks, where a person accepts or rejects a recommendation, the combination typically underperformed whichever party was stronger on its own [1].",
          "So the design question is not whether to add a human. It is what the human is being asked to do: create with assistance, or adjudicate a verdict. The first configuration has evidence behind it; the second needs defensive design.",
        ],
      },
      {
        heading: "Two failure modes, pulling in opposite directions",
        paragraphs: [
          "Automation bias is the tendency to accept system output without adequate verification. A systematic review in JAMIA found that bias grows as decision-support reliability increases, and that verification complexity , workload, time pressure, effort required to check , consistently mediates over-reliance [3]. A reliable system with an expensive verification path produces rubber-stamping.",
          "Algorithm aversion pulls the other way. Dietvorst, Simmons and Massey showed across five studies that people lose confidence in an algorithm faster than in an equally error-prone human after seeing a single mistake, and switch to the inferior human forecaster [2].",
          "Experimental work on human-in-the-loop pipelines confirms the practical consequence: when AI errors are injected into a process, human reviewers fail to catch a substantial share of them, which undermines the assumption that oversight alone delivers safety [4].",
        ],
      },
      {
        heading: "Why the law will not solve it for you",
        paragraphs: [
          "The EU AI Act requires human oversight for high-risk systems under Article 14. Legal analysis in the European Journal of Risk Regulation argues that mandated oversight is unlikely to be effective unless the interface itself contains debiasing measures, because the regulation cannot legislate away automation bias [5].",
          "That is a design brief, not a compliance checkbox: the oversight requirement is satisfied on paper by a review step, and satisfied in reality only by a review step that people can perform well under normal workload.",
        ],
      },
      {
        heading: "What designed oversight looks like",
        paragraphs: [
          "Bansal and colleagues found that model accuracy alone is a weak predictor of team performance; what matters more is whether the user holds an accurate mental model of where the system fails [6]. Oversight design is therefore largely about teaching error boundaries through the interface.",
          "In the document review system in my portfolio, that translates into concrete mechanics: the source passage sits beside every generated claim so verification is cheap; confidence is expressed as what to check rather than as a bare number; rejection requires a reason code, which turns review into an evaluation dataset; and the queue routes low-confidence items to senior reviewers instead of distributing them evenly.",
        ],
        list: [
          {
            label: "Cheap verification",
            text: "Reduce the effort of checking, because verification complexity is the strongest driver of over-reliance [3].",
          },
          {
            label: "Assistive framing",
            text: "Prefer draft-and-edit over accept-or-reject, where the evidence for synergy is strongest [1].",
          },
          {
            label: "Error boundary learning",
            text: "Show the system's known weak cases so reviewers build a calibrated mental model [6].",
          },
          {
            label: "Structured rejection",
            text: "Capture a reason for every override; it becomes the evaluation set and the audit trail.",
          },
        ],
      },
    ],
    evidence: [
      {
        finding: "Human–AI teams often underperform the best single agent",
        detail: "Meta-analysis of 106 studies; synergy mainly in creation, not decision tasks",
        source: "Vaccaro et al. 2024 [1]",
      },
      {
        finding: "Automation bias rises with system reliability",
        detail: "Verification complexity consistently mediates over-reliance",
        source: "Lyell & Coiera 2017 [3]",
      },
      {
        finding: "One visible error destroys trust in a better model",
        detail: "5 studies; people revert to inferior human forecasters after algorithmic error",
        source: "Dietvorst et al. 2015 [2]",
      },
      {
        finding: "Reviewers miss a substantial share of injected AI errors",
        detail: "Experimental human-in-the-loop pipeline study",
        source: "Agudo et al. 2024 [4]",
      },
    ],
    practice: [
      "Decide explicitly whether the human creates with assistance or adjudicates output; design differently for each.",
      "Measure the time cost of verifying one item and treat reducing it as a first-class requirement.",
      "Publish the system's known failure modes to reviewers instead of only its accuracy score.",
      "Log every override with a reason code and review those reasons monthly as an evaluation set.",
    ],
    references: [
      {
        id: "1",
        authors: "Vaccaro, M., Almaatouq, A., & Malone, T. W.",
        year: "2024",
        title:
          "When combinations of humans and AI are useful: A systematic review and meta-analysis",
        venue: "Nature Human Behaviour, 8, 2293–2303",
        url: "https://doi.org/10.1038/s41562-024-02024-1",
      },
      {
        id: "2",
        authors: "Dietvorst, B. J., Simmons, J. P., & Massey, C.",
        year: "2015",
        title: "Algorithm Aversion: People Erroneously Avoid Algorithms After Seeing Them Err",
        venue: "Journal of Experimental Psychology: General, 144(1), 114–126",
        url: "https://doi.org/10.1037/xge0000033",
      },
      {
        id: "3",
        authors: "Lyell, D., & Coiera, E.",
        year: "2017",
        title: "Automation bias and verification complexity: a systematic review",
        venue: "Journal of the American Medical Informatics Association, 24(2), 423–431",
        url: "https://doi.org/10.1093/jamia/ocw105",
      },
      {
        id: "4",
        authors: "Agudo, U., Liberal, K. G., Arrese, M., & Matute, H.",
        year: "2024",
        title: "The impact of AI errors in a human-in-the-loop process",
        venue: "Cognitive Research: Principles and Implications, 9(1)",
        url: "https://doi.org/10.1186/s41235-023-00529-3",
      },
      {
        id: "5",
        authors: "Laux, J., & Ruschemeier, H.",
        year: "2025",
        title:
          "Automation Bias in the AI Act: On the Legal Implications of Attempting to De-Bias Human Oversight of AI",
        venue: "European Journal of Risk Regulation",
        url: "https://doi.org/10.1017/err.2025.10033",
      },
      {
        id: "6",
        authors: "Bansal, G., Nushi, B., Kamar, E., Weld, D. S., Lasecki, W. S., & Horvitz, E.",
        year: "2019",
        title: "Beyond Accuracy: The Role of Mental Models in Human-AI Team Performance",
        venue: "Proceedings of AAAI HCOMP 2019",
        url: "https://ojs.aaai.org/index.php/HCOMP/article/view/5285",
      },
    ],
  },

  {
    slug: "how-to-calculate-ai-roi",
    title: "How to Calculate ROI for an AI Project Using Published Effect Sizes",
    category: "Business case",
    minutes: 11,
    takeaway:
      "Randomised studies give defensible ranges , 14 percent more support issues resolved per hour, around 40 percent less time on writing tasks , but the gains concentrate among less experienced staff.",
    standfirst:
      "Most AI business cases are built on vendor claims. There is no need for that: several large field experiments now report clean effect sizes, and they tell a consistent story about who gains, how much, and where the estimate collapses.",
    sections: [
      {
        heading: "Start from experiments, not vendor decks",
        paragraphs: [
          "Brynjolfsson, Li and Raymond studied 5,179 customer support agents in a staggered rollout of a generative AI assistant, published in the Quarterly Journal of Economics. Issues resolved per hour rose about 14 percent on average, novices gained around 34 percent, and the most experienced agents gained little or nothing; customer sentiment improved and attrition fell [2].",
          "Noy and Zhang ran a preregistered experiment with 453 college-educated professionals on occupation-specific writing tasks and reported in Science that time on task fell roughly 40 percent while output quality rose about 18 percent, with the largest gains for lower-ability writers [1].",
          "In software engineering, a controlled experiment with 95 professional developers found the group using GitHub Copilot completed an HTTP-server task 55.8 percent faster [3], and three company-run randomised trials at Microsoft, Accenture and a Fortune 100 firm confirmed task-completion gains concentrated among junior developers [5].",
        ],
      },
      {
        heading: "The jagged frontier is the risk term in your model",
        paragraphs: [
          "The BCG field experiment with 758 consultants is the most important study for anyone writing a business case. Inside the AI's competence frontier, assisted consultants completed 12.2 percent more tasks, worked 25.1 percent faster and produced output rated about 40 percent higher in quality. Outside that frontier, they were 19 percentage points less likely to reach the correct answer than unassisted colleagues [4].",
          "That single result kills the flat productivity assumption. A credible model separates the task portfolio into in-frontier work, where you apply an evidence-based uplift, and out-of-frontier work, where the expected value of AI assistance is negative and controls are the deliverable.",
        ],
      },
      {
        heading: "A four-part calculation",
        paragraphs: [
          "The business case in my ROI project follows the same structure, and every component is sourced from public data or a study rather than assumed.",
        ],
        list: [
          {
            label: "1. Baseline cost",
            text: "Volume times handling time times fully loaded hourly cost, measured for the specific task, not the whole role.",
          },
          {
            label: "2. Eligible share",
            text: "The fraction of that volume inside the frontier. Everything else stays at baseline cost [4].",
          },
          {
            label: "3. Uplift range",
            text: "A conservative band anchored on published effects , for example 14 to 25 percent for assisted resolution work , modelled by seniority mix rather than as one average [1][2].",
          },
          {
            label: "4. Total cost of ownership",
            text: "Inference, retrieval and prompt maintenance, evaluation, security review, training and governance time.",
          },
        ],
      },
      {
        heading: "The costs that sink otherwise sound cases",
        paragraphs: [
          "Inference is the cost people model and usually the smaller one. Peer-reviewed measurement at ACL 2025 quantifies energy and cost per query across model sizes and optimisations such as quantisation and batching [6], and Google's operational disclosure puts a median Gemini text prompt at roughly 0.24 watt-hours [7]. Cost-benefit modelling of self-hosting versus commercial APIs shows clear token-volume break-even thresholds [8].",
          "Evaluation is the cost people forget, and it is growing fast. A survey of LLM evaluation practice documents evaluation pipelines , compute, human annotation, model-as-judge overhead , as a recurring hidden lifecycle cost [9], and reported agent-evaluation figures run into tens of thousands of dollars for a single leaderboard run [10].",
        ],
      },
      {
        heading: "Why year one looks worse than the study suggests",
        paragraphs: [
          "Brynjolfsson, Rock and Syverson's productivity J-curve explains the pattern: general purpose technologies require large intangible investments in process redesign and human capital, so measured productivity dips before it rises [11]. The earlier IT evidence points the same way , returns appear when the technology is paired with organisational change [12].",
          "Presented honestly, that strengthens a business case rather than weakening it. It sets the expectation that the first two quarters buy capability, and it makes the payback month a modelled output rather than a promise.",
        ],
      },
    ],
    evidence: [
      {
        finding: "+14% issues resolved per hour",
        detail: "5,179 support agents, staggered rollout; novices ~+34%, experts near zero",
        source: "Brynjolfsson, Li & Raymond, QJE [2]",
      },
      {
        finding: "−40% time on writing tasks",
        detail: "Preregistered RCT, 453 professionals; quality +18%",
        source: "Noy & Zhang, Science 2023 [1]",
      },
      {
        finding: "+25.1% speed inside the frontier, −19pp accuracy outside it",
        detail: "Field experiment with 758 BCG consultants",
        source: "Dell'Acqua et al. [4]",
      },
      {
        finding: "55.8% faster coding task completion",
        detail: "Controlled experiment, 95 professional developers using Copilot",
        source: "Peng et al. 2023 [3]",
      },
      {
        finding: "Returns lag investment",
        detail: "Intangible complements produce a J-shaped productivity path",
        source: "Brynjolfsson, Rock & Syverson [11]",
      },
    ],
    practice: [
      "Anchor every uplift assumption to a cited study and show the source next to the number in the model.",
      "Split the task portfolio into in-frontier and out-of-frontier volume before applying any percentage.",
      "Model gains by seniority mix, since published effects concentrate among less experienced staff.",
      "Include evaluation, retrieval maintenance and governance hours in total cost of ownership, not just inference.",
      "Report a payback range with a sensitivity table rather than a single ROI figure.",
    ],
    references: [
      {
        id: "1",
        authors: "Noy, S., & Zhang, W.",
        year: "2023",
        title:
          "Experimental evidence on the productivity effects of generative artificial intelligence",
        venue: "Science, 381(6654), 187–192",
        url: "https://doi.org/10.1126/science.adh2586",
      },
      {
        id: "2",
        authors: "Brynjolfsson, E., Li, D., & Raymond, L. R.",
        year: "2025",
        title: "Generative AI at Work",
        venue: "Quarterly Journal of Economics, 140(2), 889–942",
        url: "https://academic.oup.com/qje/article/140/2/889/7990658",
      },
      {
        id: "3",
        authors: "Peng, S., Kalliamvakou, E., Cihon, P., & Demirer, M.",
        year: "2023",
        title: "The Impact of AI on Developer Productivity: Evidence from GitHub Copilot",
        venue: "arXiv:2302.06590",
        url: "https://doi.org/10.48550/arXiv.2302.06590",
      },
      {
        id: "4",
        authors: "Dell'Acqua, F., McFowland III, E., Mollick, E. R., et al.",
        year: "2025",
        title:
          "Navigating the Jagged Technological Frontier: Field Experimental Evidence of the Effects of AI on Knowledge Worker Productivity and Quality",
        venue: "Organization Science",
        url: "https://doi.org/10.1287/orsc.2025.21838",
      },
      {
        id: "5",
        authors: "Cui, Z. K., Demirer, M., Jaffe, S., Musolff, L., Peng, S., & Salz, T.",
        year: "2025",
        title:
          "The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers",
        venue: "Management Science",
        url: "https://doi.org/10.1287/mnsc.2025.00535",
      },
      {
        id: "6",
        authors: "Fernandez, J., Na, C., Tiwari, V., Bisk, Y., Luccioni, S., & Strubell, E.",
        year: "2025",
        title:
          "Energy Considerations of Large Language Model Inference and Efficiency Optimizations",
        venue: "Proceedings of ACL 2025 (Long Papers)",
        url: "https://aclanthology.org/2025.acl-long.1563.pdf",
      },
      {
        id: "7",
        authors: "Elsworth, C., Huang, K., Patterson, D. A., et al.",
        year: "2025",
        title: "Measuring the Environmental Impact of Delivering AI at Google Scale",
        venue: "arXiv:2508.15734",
        url: "https://arxiv.org/pdf/2508.15734",
      },
      {
        id: "8",
        authors: "Pan, G., Chodnekar, V., Roy, A., & Wang, H.",
        year: "2025",
        title:
          "A Cost-Benefit Analysis of On-Premise Large Language Model Deployment: Breaking Even with Commercial LLM Services",
        venue: "arXiv:2509.18101",
        url: "https://www.arxiv.org/pdf/2509.18101v2",
      },
      {
        id: "9",
        authors: "Chang, Y., Wang, X., Wang, J., et al.",
        year: "2024",
        title: "A Survey on Evaluation of Large Language Models",
        venue: "ACM Transactions on Intelligent Systems and Technology",
        url: "https://dl.acm.org/doi/10.1145/3641289",
      },
      {
        id: "10",
        authors: "Ghosh, A., Mai, Y., Channing, G., & Choshen, L.",
        year: "2026",
        title: "AI evals are becoming the new compute bottleneck",
        venue: "EvalEval Coalition research brief",
        url: "https://evalevalai.com/research/2026/04/29/eval-costs-bottleneck/",
      },
      {
        id: "11",
        authors: "Brynjolfsson, E., Rock, D., & Syverson, C.",
        year: "2021",
        title:
          "The Productivity J-Curve: How Intangibles Complement General Purpose Technologies",
        venue: "American Economic Journal: Macroeconomics, 13(1), 333–372",
        url: "https://doi.org/10.1257/mac.20180386",
      },
      {
        id: "12",
        authors: "Brynjolfsson, E., & Hitt, L. M.",
        year: "2000",
        title:
          "Beyond Computation: Information Technology, Organizational Transformation and Business Performance",
        venue: "Journal of Economic Perspectives, 14(4), 23–48",
        url: "https://doi.org/10.1257/jep.14.4.23",
      },
    ],
  },

  {
    slug: "swedish-companies-llm-checklist",
    title: "What Swedish Companies Must Settle Before Adopting LLMs",
    category: "Regulation",
    minutes: 10,
    takeaway:
      "The AI Act applies in phases: prohibitions since February 2025, general-purpose model obligations since August 2025, most high-risk duties from August 2026.",
    standfirst:
      "Compliance work done before a pilot is cheaper than compliance work done after it. For a Swedish company adopting language models, four questions decide the workload , and all four have citable answers in the regulation itself.",
    sections: [
      {
        heading: "The timeline you are planning against",
        paragraphs: [
          "Regulation (EU) 2024/1689, the AI Act, entered into force on 1 August 2024 and applies in stages: the prohibitions in Article 5 from 2 February 2025, the general-purpose AI obligations in Chapter V from 2 August 2025, most high-risk requirements from 2 August 2026, and the remaining Annex I high-risk provisions from 2 August 2027 [1].",
          "In Sweden, the Authority for Privacy Protection (IMY) has been designated market surveillance authority for several use areas under the AI Act, alongside its existing role as data protection supervisor [3]. Practically, that means one authority may look at both your GDPR basis and your AI Act classification.",
        ],
      },
      {
        heading: "Question one: what class is the use case",
        paragraphs: [
          "The Act sets four tiers , unacceptable, high, limited and minimal risk , with high-risk classification governed by Article 6 and the Annex III list [1]. Most internal productivity assistants land in the limited-risk band, where Article 50 transparency duties apply: people must know they are interacting with an AI system, and synthetic content must be labelled.",
          "The classification is contested in the literature, which is worth knowing before you argue it with a customer or auditor. Peer-reviewed critiques question the list-based approach to high-risk designation [4] and propose multi-dimensional risk assessment models beyond four fixed categories [5]. The defensible position is not certainty; it is a documented, reasoned classification you can show.",
        ],
      },
      {
        heading: "Question two: what happens to personal data",
        paragraphs: [
          "EDPB Opinion 28/2024 addresses when an AI model can be considered anonymous, how legitimate interest under Article 6(1)(f) GDPR can be assessed as a basis for training on personal data, and what mitigating measures apply when training data was processed unlawfully [2].",
          "For an adopting company the operational consequence is a data classification exercise: which categories of personal or commercially sensitive data may reach a provider, under which contract, in which hosting region, with what retention. This is the step most pilots skip and most procurement reviews stop on.",
        ],
      },
      {
        heading: "Question three: who oversees the output",
        paragraphs: [
          "Article 14 requires human oversight for high-risk systems, and Article 9 requires a risk management system for high-risk providers , analysed in the risk regulation literature as an extension of product safety logic into fundamental rights [6][7].",
          "Note the trap documented in the same literature: mandated oversight is not effective oversight. Legal analysis of automation bias in the AI Act argues that oversight duties without design-level debiasing are unlikely to work [1][6]. Writing 'a human checks the output' into a policy does not discharge the obligation if the interface makes checking impractical.",
        ],
        list: [
          {
            label: "Data classification",
            text: "Per data category: allowed destinations, contract, region, retention period.",
          },
          {
            label: "Risk classification",
            text: "Article 6 and Annex III reasoning, written down with the date and the person deciding.",
          },
          {
            label: "Transparency",
            text: "Article 50 disclosure in the interface and labelling of generated content.",
          },
          {
            label: "Oversight description",
            text: "Who approves what, what is logged, how long, and how an employee escalates a bad output.",
          },
        ],
      },
      {
        heading: "Question four: can you evidence it later",
        paragraphs: [
          "Every item above produces an artefact, and the artefact is the compliance position. Peer-reviewed evaluation of the Act's implementation challenges stresses that risk-tiering decisions must be traceable rather than assumed [7].",
          "In practice, a small company needs four living documents: the system inventory with a risk level per system, the data classification, the oversight description, and the incident log. That is a week of work before a pilot and a quarter of work after one.",
        ],
      },
    ],
    evidence: [
      {
        finding: "Phased application dates",
        detail: "Prohibitions 2 Feb 2025; GPAI 2 Aug 2025; most high-risk 2 Aug 2026",
        source: "Regulation (EU) 2024/1689 [1]",
      },
      {
        finding: "Human oversight is a legal requirement",
        detail: "Article 14 for high-risk systems; Article 9 risk management system",
        source: "AI Act [1], EJRR analysis [6]",
      },
      {
        finding: "GDPR basis for AI models is assessed case by case",
        detail: "Anonymity criteria and legitimate interest tests for model training",
        source: "EDPB Opinion 28/2024 [2]",
      },
      {
        finding: "Swedish supervision",
        detail: "IMY designated market surveillance authority for several AI Act use areas",
        source: "IMY [3]",
      },
    ],
    practice: [
      "Complete data classification before selecting a provider, not after a pilot proves value.",
      "Write the risk classification as a dated memo with the reasoning, even when the answer is limited risk.",
      "Put Article 50 disclosure into the interface copy at design time rather than as a later banner.",
      "Design the oversight step so a reviewer can verify one item quickly; otherwise the obligation is met only on paper.",
    ],
    references: [
      {
        id: "1",
        authors: "European Parliament and Council",
        year: "2024",
        title:
          "Regulation (EU) 2024/1689 laying down harmonised rules on artificial intelligence (AI Act)",
        venue: "Official Journal of the European Union, OJ L, 12.7.2024",
        url: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj",
      },
      {
        id: "2",
        authors: "European Data Protection Board",
        year: "2024",
        title:
          "Opinion 28/2024 on certain data protection aspects related to the processing of personal data in the context of AI models",
        venue: "EDPB",
        url: "https://www.edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf",
      },
      {
        id: "3",
        authors: "Integritetsskyddsmyndigheten (IMY)",
        year: "2025",
        title: "IMY blir marknadskontrollmyndighet för AI-förordningen",
        venue: "Swedish Authority for Privacy Protection",
        url: "https://www.imy.se/verksamhet/ai/ai-forordningen/imy-blir-marknadskontrollmyndighet-for-ai-forordningen/",
      },
      {
        id: "4",
        authors: "Cabral, T. S.",
        year: "2025",
        title: "Rethinking the List-Based Approach to High-Risk Systems under the AI Act",
        venue: "Nordic Journal of European Law, 8(1)",
        url: "https://doi.org/10.36969/njel.v8i1.27501",
      },
      {
        id: "5",
        authors: "Novelli, C., Casolari, F., Rotolo, A., Taddeo, M., & Floridi, L.",
        year: "2024",
        title: "Taking AI risks seriously: a new assessment model for the AI Act",
        venue: "AI & Society, 39, 2493–2497",
        url: "https://doi.org/10.1007/s00146-023-01723-z",
      },
      {
        id: "6",
        authors: "Laux, J., & Ruschemeier, H.",
        year: "2025",
        title:
          "Automation Bias in the AI Act: On the Legal Implications of Attempting to De-Bias Human Oversight of AI",
        venue: "European Journal of Risk Regulation",
        url: "https://doi.org/10.1017/err.2025.10033",
      },
      {
        id: "7",
        authors: "European Journal of Risk Regulation",
        year: "2024",
        title:
          "Truly Risk-based Regulation of Artificial Intelligence: How to Implement the EU's AI Act",
        venue: "European Journal of Risk Regulation, Cambridge University Press",
        url: "https://www.cambridge.org/core/journals/european-journal-of-risk-regulation/article/truly-riskbased-regulation-of-artificial-intelligence-how-to-implement-the-eus-ai-act/E526C1D0D7368F9691082220609D60F4",
      },
    ],
  },

  {
    slug: "ai-demo-vs-ai-product",
    title: "The Difference Between an AI Demo and an AI Product",
    category: "Product",
    minutes: 9,
    takeaway:
      "The model is a small share of a production ML system. Everything around it , glue code, data dependencies, monitoring, evaluation , is where the cost lives.",
    standfirst:
      "A demo runs on a curated document. A product runs on a scanned PDF, a ticket written in three languages, and a Monday morning. The engineering literature has described that gap precisely for a decade.",
    sections: [
      {
        heading: "Hidden technical debt is the founding text",
        paragraphs: [
          "Sculley and colleagues at Google described in NeurIPS 2015 how machine learning systems accrue technical debt disproportionately: only a small fraction of a real-world system's code is the model, surrounded by far larger volumes of glue code, configuration, data dependencies and feedback loops [1].",
          "Their CACE principle , changing anything changes everything , is the single most useful sentence for a product manager building on models. There are no isolated changes: a prompt edit, a retrieval reindex or a threshold tweak propagates through the whole system's behaviour, which is exactly why demos are cheap and products are not.",
        ],
      },
      {
        heading: "What breaks between prototype and production",
        paragraphs: [
          "A review of ML-enabled system deployment and monitoring identifies persistent gaps: weak monitoring for data and concept drift, absent rollback mechanisms, and immature operational tooling as leading causes of production failure [2]. A systematic review of MLOps adoption adds fragmented tooling, poor reproducibility and organisational silos between data science and engineering [4].",
          "Practitioner surveys quantify the same pattern. Across two annual surveys of ML practitioners, monitoring and observability were the most cited production challenge , around 45 percent in 2024 and 42 percent in 2025 , while a substantial minority of teams still lacked continuous delivery covering deployment [3].",
        ],
      },
      {
        heading: "Evaluation is the real product boundary",
        paragraphs: [
          "For language-model applications the demo-to-product gap is mostly an evaluation gap. An industry survey on grounding and evaluation documents that standard offline benchmarks poorly predict production failure modes such as hallucination, weak groundedness and safety regressions, and argues for continuous online evaluation with human review in the loop [5].",
          "A critical review of LLM evaluation practice reaches the same conclusion from the academic side: static, contamination-prone benchmarks should be replaced by dynamic, task-specific regression harnesses that behave like software tests [6]. A review of practitioner metrics finds teams overwhelmingly prefer task-specific human or model-as-judge evaluation over generic automatic metrics once real users are involved [7].",
        ],
        list: [
          {
            label: "Golden set",
            text: "50–200 real cases with accepted answers, versioned with the prompt and retrieval configuration.",
          },
          {
            label: "Regression gate",
            text: "No prompt, model or index change ships without a rerun and a diff of the results.",
          },
          {
            label: "Drift monitoring",
            text: "Track input distribution, retrieval hit rate, refusal rate, latency and cost per task.",
          },
          {
            label: "Defined fallback",
            text: "A specified behaviour for the case where retrieval returns nothing relevant.",
          },
          {
            label: "Rollback path",
            text: "The ability to restore the previous configuration in minutes, which reviews consistently find missing.",
          },
        ],
      },
      {
        heading: "This gap is product management work",
        paragraphs: [
          "None of the items above require a better model. They require someone to define acceptable failure, own the evaluation set, decide what the system refuses to do, and hold the release gate.",
          "That is why I treat the evaluation harness and the fallback specification as launch deliverables rather than post-launch improvements. A demo can be judged on its best output. A product is judged on its worst one.",
        ],
      },
    ],
    evidence: [
      {
        finding: "The model is a small part of the system",
        detail: "ML code is dwarfed by glue code, configuration and data dependencies; CACE principle",
        source: "Sculley et al., NeurIPS 2015 [1]",
      },
      {
        finding: "Monitoring is the top production challenge",
        detail: "~45% (2024) and ~42% (2025) of surveyed practitioners",
        source: "State of Production ML surveys [3]",
      },
      {
        finding: "Deployment gaps recur",
        detail: "Weak drift monitoring, missing rollback, immature tooling",
        source: "Zimelewicz et al. 2024 [2]",
      },
      {
        finding: "Offline benchmarks mispredict production failures",
        detail: "Hallucination, groundedness and safety regressions need online evaluation",
        source: "Kenthapadi et al. 2024 [5]",
      },
    ],
    practice: [
      "Build the golden evaluation set before the first demo, from real documents rather than curated ones.",
      "Version prompts, retrieval configuration and evaluation results together so a regression can be attributed.",
      "Define and test the empty-retrieval and low-confidence behaviours explicitly.",
      "Instrument cost and latency per task from day one; they decide whether the business case survives.",
    ],
    references: [
      {
        id: "1",
        authors: "Sculley, D., Holt, G., Golovin, D., et al.",
        year: "2015",
        title: "Hidden Technical Debt in Machine Learning Systems",
        venue: "Advances in Neural Information Processing Systems 28 (NeurIPS 2015), 2503–2511",
        url: "https://proceedings.neurips.cc/paper_files/paper/2015/file/86df7dcfd896fcaf2674f757a2463eba-Paper.pdf",
      },
      {
        id: "2",
        authors: "Zimelewicz, E., Kalinowski, M., Méndez, D., Giray, G., Alves, A. P. S., & Lavesson, N.",
        year: "2024",
        title: "ML-Enabled Systems Model Deployment and Monitoring: Status Quo and Problems",
        venue: "arXiv:2402.05333",
        url: "https://arxiv.org/pdf/2402.05333",
      },
      {
        id: "3",
        authors: "The Institute for Ethical AI & Machine Learning",
        year: "2024–2025",
        title: "The State of Production Machine Learning practitioner surveys",
        venue: "Ethical Institute reports (n=177 and n=135)",
        url: "https://ethical.institute/reports/state-of-ml-2025/",
      },
      {
        id: "4",
        authors: "Elsevier (systematic review)",
        year: "2024",
        title: "An Analysis of the Challenges in the Adoption of MLOps",
        venue: "Journal of Innovation & Knowledge",
        url: "https://www.sciencedirect.com/science/article/pii/S2444569X24001768",
      },
      {
        id: "5",
        authors: "Kenthapadi, K., Sameki, M., & Taly, A.",
        year: "2024",
        title:
          "Grounding and Evaluation for Large Language Models: Practical Challenges and Lessons Learned",
        venue: "arXiv:2407.12858",
        url: "https://arxiv.org/html/2407.12858",
      },
      {
        id: "6",
        authors: "Laskar, M. T. R., Alqahtani, S., Bari, M. S., et al.",
        year: "2024",
        title:
          "A Systematic Survey and Critical Review on Evaluating Large Language Models: Challenges, Limitations, and Recommendations",
        venue: "arXiv:2407.04069",
        url: "https://arxiv.org/html/2407.04069",
      },
      {
        id: "7",
        authors: "Bakker, R. M., Witte-Schaaphok, M. W., García-Fernández, J., et al.",
        year: "2026",
        title:
          "LLM Evaluation in Practice: A Review of Metrics, Practitioner Insights, and Lessons Learned",
        venue: "Proceedings of LLMs4SSH @ LREC 2026, 23–38",
        url: "https://aclanthology.org/anthology-files/pdf/llms4ssh/2026.llms4ssh-1.3.pdf",
      },
    ],
  },

  {
    slug: "ux-for-fallible-ai",
    title: "Designing UX for AI That Will Be Wrong in Front of the User",
    category: "Design",
    minutes: 10,
    takeaway:
      "Calibrated confidence improved trust calibration in controlled studies; explanations alone often increased reliance without making it appropriate.",
    standfirst:
      "The interface decides whether a fallible system is useful or dangerous. Two decades of HCI research, including several controlled studies at CHI and FAccT, show that the obvious design moves , add an explanation, show a score , do not do what teams assume.",
    sections: [
      {
        heading: "Explanations are not automatically helpful",
        paragraphs: [
          "Bansal and colleagues examined whether AI explanations produce complementary team performance across six datasets at CHI 2021. Explanations improved team performance beyond AI-alone accuracy only when the AI outperformed the human; when the human was stronger, explanations failed to close the gap and sometimes increased reliance on incorrect predictions [2].",
          "Lai and Tan's deception detection study found that simply showing model predictions improved human accuracy substantially, and that explanations of correct predictions helped about as much as merely asserting the model is highly accurate , evidence that part of the explanation effect is anchoring rather than understanding [4].",
          "Schemmer and colleagues formalised the distinction that matters: appropriate reliance means agreeing when the system is right and disagreeing when it is wrong. Explanations reliably raise overall reliance but not appropriate reliance, raising correct and incorrect agreement together [5].",
        ],
      },
      {
        heading: "Calibrated confidence is the intervention with support",
        paragraphs: [
          "Zhang, Liao and Bellamy tested confidence displays and local explanations in AI-assisted decision making at FAccT 2020. Showing calibrated confidence significantly improved trust calibration , users distinguished correct from incorrect advice better , while local explanations alone did not, and could increase over-reliance [3].",
          "The design consequence is specific. Confidence has to be calibrated to observed accuracy, expressed in terms the user can act on, and paired with the verification material. 'Verify the highlighted clause against page 4' is a usable confidence signal. '0.78' is not.",
        ],
      },
      {
        heading: "Design guidance that has been validated",
        paragraphs: [
          "Amershi and colleagues consolidated over 150 AI design recommendations into 18 guidelines for human-AI interaction, validated through violation-based user studies at CHI 2019 [1]. Google's People + AI Guidebook covers the same ground for product teams, with chapters on mental models, explainability and trust, and errors and uncertainty [6].",
          "The guidelines that matter most for fallible systems are the unglamorous ones: make clear what the system can do, support efficient correction, and scale service when in doubt. Bansal's earlier work explains why: users' mental models of the system's error boundaries predict team performance better than model accuracy does [7].",
        ],
        list: [
          {
            label: "Show the evidence",
            text: "Place the source passage next to the generated claim so verification costs seconds.",
          },
          {
            label: "Calibrate, then communicate",
            text: "Only display confidence that matches measured accuracy, and phrase it as an action.",
          },
          {
            label: "Make editing cheaper than rewriting",
            text: "Efficient correction is a validated guideline and the main driver of sustained use [1].",
          },
          {
            label: "Never hide generation",
            text: "Disclosure is both an Article 50 duty in the EU and a precondition for calibrated trust.",
          },
          {
            label: "Capture feedback in place",
            text: "Collect the reason at the moment of the error, in one interaction, or the signal is lost.",
          },
        ],
      },
      {
        heading: "Design for the first visible mistake",
        paragraphs: [
          "Algorithm aversion research shows that a single observed error can push users back to a demonstrably worse manual process [8]. That makes recovery design a retention feature: the user needs to see the mistake, correct it in one gesture, and understand why it happened.",
          "I design that path before the happy path. If the recovery experience is good, an imperfect system keeps its users; if it is bad, no amount of accuracy repairs the relationship after the first bad Monday.",
        ],
      },
    ],
    evidence: [
      {
        finding: "Calibrated confidence improves trust calibration",
        detail: "Local explanations alone did not, and could increase over-reliance",
        source: "Zhang, Liao & Bellamy, FAccT 2020 [3]",
      },
      {
        finding: "Explanations help only when AI beats the human",
        detail: "Six datasets; otherwise they can raise reliance on wrong predictions",
        source: "Bansal et al., CHI 2021 [2]",
      },
      {
        finding: "Explanations raise reliance, not appropriate reliance",
        detail: "Correct and incorrect agreement rise together",
        source: "Schemmer et al., IUI 2023 [5]",
      },
      {
        finding: "18 validated human-AI design guidelines",
        detail: "Synthesised from 150+ recommendations, tested via violation studies",
        source: "Amershi et al., CHI 2019 [1]",
      },
    ],
    practice: [
      "Ship confidence only after checking it against measured accuracy on the golden set.",
      "Put the source passage beside every generated claim instead of behind a click.",
      "Design the correction and rejection flow before the generation flow.",
      "Test the interface by deliberately serving known-wrong outputs and watching whether reviewers catch them.",
    ],
    references: [
      {
        id: "1",
        authors: "Amershi, S., Weld, D., Vorvoreanu, M., et al.",
        year: "2019",
        title: "Guidelines for Human-AI Interaction",
        venue: "Proceedings of CHI 2019",
        url: "https://doi.org/10.1145/3290605.3300233",
      },
      {
        id: "2",
        authors: "Bansal, G., Wu, T., Zhou, J., Fok, R., Nushi, B., Kamar, E., Ribeiro, M. T., & Weld, D. S.",
        year: "2021",
        title:
          "Does the Whole Exceed its Parts? The Effect of AI Explanations on Complementary Team Performance",
        venue: "Proceedings of CHI 2021",
        url: "https://doi.org/10.1145/3411764.3445717",
      },
      {
        id: "3",
        authors: "Zhang, Y., Liao, Q. V., & Bellamy, R. K. E.",
        year: "2020",
        title:
          "Effect of Confidence and Explanation on Accuracy and Trust Calibration in AI-Assisted Decision Making",
        venue: "Proceedings of ACM FAccT 2020",
        url: "https://doi.org/10.1145/3351095.3372852",
      },
      {
        id: "4",
        authors: "Lai, V., & Tan, C.",
        year: "2019",
        title:
          "On Human Predictions with Explanations and Predictions of Machine Learning Models: A Case Study on Deception Detection",
        venue: "Proceedings of ACM FAT* 2019",
        url: "https://doi.org/10.1145/3287560.3287590",
      },
      {
        id: "5",
        authors: "Schemmer, M., Kühl, N., Benz, C., Bartos, A., & Satzger, G.",
        year: "2023",
        title: "Appropriate Reliance on AI Advice: Conceptualization and the Effect of Explanations",
        venue: "Proceedings of ACM IUI 2023",
        url: "https://arxiv.org/abs/2302.02187",
      },
      {
        id: "6",
        authors: "Google People + AI Research (PAIR)",
        year: "2023",
        title: "People + AI Guidebook",
        venue: "Google",
        url: "https://pair.withgoogle.com/guidebook/",
      },
      {
        id: "7",
        authors: "Bansal, G., Nushi, B., Kamar, E., Weld, D. S., Lasecki, W. S., & Horvitz, E.",
        year: "2019",
        title: "Beyond Accuracy: The Role of Mental Models in Human-AI Team Performance",
        venue: "Proceedings of AAAI HCOMP 2019",
        url: "https://ojs.aaai.org/index.php/HCOMP/article/view/5285",
      },
      {
        id: "8",
        authors: "Dietvorst, B. J., Simmons, J. P., & Massey, C.",
        year: "2015",
        title: "Algorithm Aversion: People Erroneously Avoid Algorithms After Seeing Them Err",
        venue: "Journal of Experimental Psychology: General, 144(1), 114–126",
        url: "https://doi.org/10.1037/xge0000033",
      },
    ],
  },

  {
    slug: "ai-governance-for-smes",
    title: "AI Governance for Small and Medium-Sized Companies",
    category: "Governance",
    minutes: 9,
    takeaway:
      "Four artefacts carry most of the value: an inventory with risk levels, documented models and datasets, a written oversight description, and an incident log.",
    standfirst:
      "A smaller company does not need a governance department. It needs a small number of living documents that map onto recognised frameworks, so that a customer, an auditor or a regulator can see the same structure they expect from a large organisation.",
    sections: [
      {
        heading: "Use an existing spine",
        paragraphs: [
          "NIST's AI Risk Management Framework 1.0, developed with more than 240 contributing organisations, organises governance into four functions: Govern, Map, Measure and Manage [1]. It is voluntary, non-sector-specific, and small enough to adopt as a table of contents rather than a programme.",
          "ISO/IEC 42001:2023 is the first certifiable AI management system standard and applies to organisations of any size [2]. For an SME, the practical value is not certification on day one; it is that the clause structure tells you which documents will eventually be asked for.",
        ],
      },
      {
        heading: "Document systems, models and data",
        paragraphs: [
          "Model cards, proposed by Mitchell and colleagues at FAccT 2019, standardise reporting of intended use, performance across groups, and ethical considerations [3]. Datasheets for datasets, published in Communications of the ACM, do the same for data: motivation, composition, collection process and recommended uses [4].",
          "Both artefacts are short. A one-page model card per production system and a datasheet per material data source turn 'we are responsible' into something a reviewer can read. They are also the documents that make onboarding a new engineer or answering a procurement questionnaire cheap.",
        ],
      },
      {
        heading: "Public registers show the standard",
        paragraphs: [
          "The Dutch national algorithm register publishes per-system entries with purpose, data sources, human oversight and legal basis , the level of disclosure that public bodies now treat as normal, and a useful template for a private inventory.",
          "For incidents, the OECD AI Incidents and Hazards Monitor tracks reported AI incidents from media sources as an evidence base for policy and organisational reporting practice [5]. It is worth reading before writing your own incident taxonomy, because it shows what actually goes wrong and how it gets described.",
        ],
        list: [
          {
            label: "Inventory",
            text: "One row per AI system: purpose, owner, data, risk level, oversight, review date.",
          },
          {
            label: "Documentation",
            text: "A model card per system and a datasheet per material dataset [3][4].",
          },
          {
            label: "Oversight description",
            text: "Who approves, what is logged, retention period, escalation path.",
          },
          {
            label: "Incident log",
            text: "Date, system, description, impact, remediation, and whether disclosure was required.",
          },
        ],
      },
      {
        heading: "Governance as a product, not a PDF",
        paragraphs: [
          "The failure mode for small companies is a policy document nobody opens. The alternative is to keep governance artefacts where people already work, assign one named owner, and review them on a fixed quarterly cadence , the Govern function in the NIST framework, implemented at a realistic scale [1].",
          "My governance dashboard project models exactly this: systems from public algorithm registers on one screen, with risk level, oversight status, control coverage and review dates, so a monthly review takes minutes rather than a workshop.",
        ],
      },
    ],
    evidence: [
      {
        finding: "A four-function governance structure exists and is free",
        detail: "Govern, Map, Measure, Manage; built with 240+ contributing organisations",
        source: "NIST AI RMF 1.0 [1]",
      },
      {
        finding: "Certifiable AI management standard applies to any size",
        detail: "Requirements for establishing and improving an AI management system",
        source: "ISO/IEC 42001:2023 [2]",
      },
      {
        finding: "Standard documentation artefacts are established practice",
        detail: "Model cards and datasheets are widely adopted governance artefacts",
        source: "Mitchell et al. [3]; Gebru et al. [4]",
      },
      {
        finding: "Incident reporting has a public evidence base",
        detail: "OECD monitors AI incidents and hazards from reputable media sources",
        source: "OECD.AI AIM [5]",
      },
    ],
    practice: [
      "Start with the inventory; a spreadsheet with owners and risk levels beats a policy document.",
      "Write one-page model cards rather than long technical reports, and keep them next to the code.",
      "Reuse the NIST function names as your headings so external reviewers recognise the structure.",
      "Log incidents from day one, including near misses, and review them quarterly with a named owner.",
    ],
    references: [
      {
        id: "1",
        authors: "National Institute of Standards and Technology",
        year: "2023",
        title: "Artificial Intelligence Risk Management Framework (AI RMF 1.0), NIST AI 100-1",
        venue: "U.S. Department of Commerce",
        url: "https://doi.org/10.6028/NIST.AI.100-1",
      },
      {
        id: "2",
        authors: "International Organization for Standardization",
        year: "2023",
        title: "ISO/IEC 42001:2023 Information technology — Artificial intelligence — Management system",
        venue: "ISO",
        url: "https://www.iso.org/standard/42001",
      },
      {
        id: "3",
        authors: "Mitchell, M., Wu, S., Zaldivar, A., et al.",
        year: "2019",
        title: "Model Cards for Model Reporting",
        venue: "Proceedings of ACM FAT* 2019, 220–229",
        url: "https://doi.org/10.1145/3287560.3287596",
      },
      {
        id: "4",
        authors: "Gebru, T., Morgenstern, J., Vecchione, B., et al.",
        year: "2021",
        title: "Datasheets for Datasets",
        venue: "Communications of the ACM, 64(12), 86–92",
        url: "https://doi.org/10.1145/3458723",
      },
      {
        id: "5",
        authors: "OECD.AI",
        year: "2026",
        title: "Trends in AI incidents and hazards reported by the media (AI Incidents Monitor)",
        venue: "OECD Artificial Intelligence Papers",
        url: "https://oecd.ai/en/incidents-methodology",
      },
    ],
  },

  {
    slug: "change-management-ai-adoption",
    title: "Change Management for AI Adoption: What Predicts Whether People Use It",
    category: "Adoption",
    minutes: 9,
    takeaway:
      "Adoption research points at performance expectancy, effort expectancy, social influence and facilitating conditions , and your strongest performers may resist most.",
    standfirst:
      "Deployment is not adoption. Decades of information systems research identify what actually drives use, and recent studies of AI resistance show that the people you expect to champion the tool are often the ones who resist it.",
    sections: [
      {
        heading: "The adoption model to plan against",
        paragraphs: [
          "Venkatesh and colleagues synthesised eight technology acceptance models into UTAUT in MIS Quarterly, identifying four determinants of adoption intention and behaviour: performance expectancy, effort expectancy, social influence and facilitating conditions [1].",
          "Translated into an AI rollout, those four map onto concrete interventions: show a credible personal benefit, reduce the effort of the first successful use, make visible peers the first users, and remove the practical blockers such as access, permissions and time.",
        ],
        list: [
          {
            label: "Performance expectancy",
            text: "Demonstrate the gain on the person's own work, using their real documents.",
          },
          {
            label: "Effort expectancy",
            text: "Engineer a first success within minutes; the initial session predicts continued use.",
          },
          {
            label: "Social influence",
            text: "Recruit respected practitioners, not managers, as visible early users.",
          },
          {
            label: "Facilitating conditions",
            text: "Access, permissions, protected time, and a named person to ask.",
          },
        ],
      },
      {
        heading: "Resistance is structured, not irrational",
        paragraphs: [
          "An integrative review in Human Resource Management Review maps the drivers of workplace AI resistance , job insecurity, trust deficits and algorithm aversion , into a process framework with mitigation strategies centred on communication and training [4].",
          "Research in Technological Forecasting and Social Change links managerial algorithm aversion to innovation resistance and low technology readiness, and shows readiness-building interventions reduce that resistance [3]. Aversion is therefore addressable through capability building rather than persuasion.",
          "The most counter-intuitive finding comes from Organization Science: employees ranked as high performers showed more negative attitudes toward integrating powerful AI aids before implementation, because they have more to lose from a levelling technology [5]. A rollout that assumes top performers will be champions can be undermined by exactly those people.",
        ],
      },
      {
        heading: "Distribution of gains changes the politics",
        paragraphs: [
          "The productivity experiments reinforce the same tension. In the customer support study, novice agents gained around 34 percent in resolutions per hour while the most experienced gained little [6], and the writing experiment found the largest gains among lower-ability participants [7].",
          "So the tool compresses performance differences. If your recognition and reward systems are built on that spread, adoption is not only a training question; it is a question about how performance is measured after the tool arrives. Say that out loud early, because your best people already worked it out.",
        ],
      },
      {
        heading: "What SMEs specifically need",
        paragraphs: [
          "Research on AI adoption in small and medium enterprises using the technology–organisation–environment and diffusion of innovation frameworks identifies organisational readiness and external pressure as the key drivers [2]. Smaller firms typically move when a customer or competitor forces the issue, and stall on readiness rather than on technology.",
          "The practical implication is to invest in readiness artefacts , data access, a named owner, a short governance checklist, protected training time , before licences. That is the sequence I use in the readiness audit project, and it is the cheapest part of the whole programme.",
        ],
      },
    ],
    evidence: [
      {
        finding: "Four determinants predict technology use",
        detail: "Performance and effort expectancy, social influence, facilitating conditions",
        source: "Venkatesh et al., MIS Quarterly 2003 [1]",
      },
      {
        finding: "High performers resist most before implementation",
        detail: "More to lose from a levelling technology",
        source: "SimanTov-Nachlieli, Organization Science [5]",
      },
      {
        finding: "Algorithm aversion responds to readiness building",
        detail: "Innovation resistance and low technology readiness drive managerial aversion",
        source: "Mahmud et al. 2023 [3]",
      },
      {
        finding: "Gains concentrate among novices",
        detail: "~34% for novice support agents versus little gain for top performers",
        source: "Brynjolfsson, Li & Raymond [6]",
      },
    ],
    practice: [
      "Run the first sessions on the participant's own live work, never on a demo document.",
      "Recruit respected practitioners as first users and let them report results to peers.",
      "Address the performance-compression question explicitly with senior staff before rollout.",
      "Fund readiness , access, ownership, protected time, a short checklist , before buying licences.",
    ],
    references: [
      {
        id: "1",
        authors: "Venkatesh, V., Morris, M. G., Davis, G. B., & Davis, F. D.",
        year: "2003",
        title: "User Acceptance of Information Technology: Toward a Unified View",
        venue: "MIS Quarterly, 27(3), 425–478",
        url: "https://misq.umn.edu/misq/article/27/3/425/1340/",
      },
      {
        id: "2",
        authors: "Sánchez, E., Calderón, R., & Herrera, F.",
        year: "2025",
        title:
          "Artificial Intelligence Adoption in SMEs: Survey Based on TOE–DOI Framework, Primary Methodology and Challenges",
        venue: "Applied Sciences, 15(12), 6465",
        url: "https://www.iit.comillas.edu/publicacion/revista/en/2663/",
      },
      {
        id: "3",
        authors: "Mahmud, H., Islam, A. K. M. N., & Mitra, R. K.",
        year: "2023",
        title:
          "What drives managers towards algorithm aversion and how to overcome it? Mitigating the impact of innovation resistance through technology readiness",
        venue: "Technological Forecasting and Social Change, 193, 122641",
        url: "https://doi.org/10.1016/j.techfore.2023.122641",
      },
      {
        id: "4",
        authors: "Golgeci, I., Ritala, P., Arslan, A., McKenna, B., & Ali, I.",
        year: "2025",
        title:
          "Confronting and alleviating AI resistance in the workplace: An integrative review and a process framework",
        venue: "Human Resource Management Review, 35(2), 101075",
        url: "https://doi.org/10.1016/j.hrmr.2024.101075",
      },
      {
        id: "5",
        authors: "SimanTov-Nachlieli, I.",
        year: "2024",
        title:
          "More to Lose: The Adverse Effect of High Performance Ranking on Employees' Preimplementation Attitudes Toward the Integration of Powerful AI Aids",
        venue: "Organization Science",
        url: "https://pubsonline.informs.org/doi/10.1287/orsc.2023.17493",
      },
      {
        id: "6",
        authors: "Brynjolfsson, E., Li, D., & Raymond, L. R.",
        year: "2025",
        title: "Generative AI at Work",
        venue: "Quarterly Journal of Economics, 140(2), 889–942",
        url: "https://academic.oup.com/qje/article/140/2/889/7990658",
      },
      {
        id: "7",
        authors: "Noy, S., & Zhang, W.",
        year: "2023",
        title:
          "Experimental evidence on the productivity effects of generative artificial intelligence",
        venue: "Science, 381(6654), 187–192",
        url: "https://doi.org/10.1126/science.adh2586",
      },
    ],
  },
];

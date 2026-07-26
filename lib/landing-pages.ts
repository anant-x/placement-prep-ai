export type LandingSlug =
  | "ai-mock-interview"
  | "mock-interview-for-freshers"
  | "service-based-company-interview"
  | "product-based-company-interview"
  | "oops-interview-questions"
  | "operating-system-interview-questions"
  | "computer-network-interview-questions"
  | "project-interview-questions"
  | "tcs-interview-preparation"
  | "infosys-interview-questions"
  | "accenture-interview-preparation"
  | "cognizant-interview-preparation"
  | "wipro-interview-preparation"
  | "capgemini-interview-preparation"
  | "amazon-interview-preparation"
  | "microsoft-interview-preparation"
  | "startup-software-engineer-interview"
  | "software-developer-mock-interview"
  | "dbms-interview-questions"
  | "hr-interview-for-freshers"
  | "btech-placement-preparation";

interface LandingPage {
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  intro: string;
  expectations: string[];
  topics: string[];
  disclaimer: string;
  ctaHref: string;
  ctaLabel: string;
  rounds?: string[];
  sampleQuestions?: string[];
  difficulty?: string;
  updatedAt?: string;
  sourceNote?: string;
}

export const LANDING_PAGES: Record<LandingSlug, LandingPage> = {
  "ai-mock-interview": {
    title: "AI Mock Interview",
    description:
      "Practice AI mock interviews for campus placement rounds with adaptive follow-up questions and readiness feedback.",
    eyebrow: "AI interview practice",
    headline: "AI mock interview practice for campus placements",
    intro:
      "Run a realistic mock interview with one question at a time, answer in a structured flow and receive feedback on correctness, depth, communication and next revision topics.",
    expectations: [
      "Freshers-focused technical and HR interview flow",
      "Follow-up questions based on your answer",
      "Placement-readiness score and topic gaps",
      "Recommended next mock based on weak areas"
    ],
    topics: ["DSA", "DBMS", "OOP", "Projects", "HR", "Communication"],
    disclaimer:
      "AI feedback is educational practice and does not guarantee selection.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start AI mock interview"
  },
  "mock-interview-for-freshers": {
    title: "Mock Interview for Freshers",
    description:
      "Freshers can practice placement mock interviews across technical, HR, coding and project discussion rounds.",
    eyebrow: "Freshers interview prep",
    headline: "Mock interview for engineering freshers",
    intro:
      "Practice the rounds freshers commonly face in campus drives: self-introduction, CS fundamentals, project explanation, coding basics and HR communication.",
    expectations: [
      "Role and company-style setup before the mock",
      "Fresher-level questions with adaptive follow-ups",
      "Feedback on examples, confidence and answer structure",
      "A revision plan for the next seven days"
    ],
    topics: ["Self-intro", "CS Fundamentals", "Coding", "Projects", "HR", "Aptitude"],
    disclaimer: "Best suited for BTech and MCA freshers preparing for campus drives.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start fresher mock"
  },
  "service-based-company-interview": {
    title: "Service-Based Company Interview",
    description:
      "Prepare for service-based company placement interviews with CS fundamentals, aptitude, projects and HR practice.",
    eyebrow: "Service-based preparation",
    headline: "Service-based company interview practice",
    intro:
      "Prepare for common campus rounds at service-based IT companies: aptitude screening, technical fundamentals, project discussion and HR communication.",
    expectations: [
      "OOP, DBMS, OS and CN fundamentals",
      "Aptitude-style and communication-focused questions",
      "Training, relocation and role-flexibility HR scenarios",
      "Feedback matched to fresher service-company expectations"
    ],
    topics: ["OOP", "DBMS", "OS", "CN", "Aptitude", "HR"],
    disclaimer:
      "Questions follow common service-based placement patterns and are not official company questions.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start service-based mock"
  },
  "product-based-company-interview": {
    title: "Product-Based Company Interview",
    description:
      "Practice product-based fresher interviews with DSA, project depth, system basics and behavioural follow-ups.",
    eyebrow: "Product-based preparation",
    headline: "Product-based company interview practice",
    intro:
      "Practice DSA reasoning, complexity analysis, project ownership and behavioural answers expected in product-based fresher interviews.",
    expectations: [
      "Medium-depth DSA and edge-case discussion",
      "Project deep dives with trade-off questions",
      "System basics, APIs, caching and database reasoning",
      "Behavioural questions on ownership and ambiguity"
    ],
    topics: ["DSA", "Complexity", "Projects", "System Basics", "OOP", "Behavioural"],
    disclaimer:
      "Questions follow public product-company hiring patterns and are not employer-provided question banks.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start product-based mock"
  },
  "oops-interview-questions": {
    title: "OOP Interview Questions",
    description:
      "Practice OOP interview questions for freshers with examples, follow-ups and answer feedback.",
    eyebrow: "CS fundamentals",
    headline: "OOP interview questions for freshers",
    intro:
      "Strengthen object-oriented programming answers across classes, objects, inheritance, polymorphism, abstraction, encapsulation, interfaces and design examples.",
    expectations: [
      "Core OOP definitions with examples",
      "Overloading versus overriding follow-ups",
      "Interface and abstract class comparisons",
      "Project-based OOP explanation prompts"
    ],
    topics: ["Classes", "Inheritance", "Polymorphism", "Abstraction", "Interfaces", "SOLID"],
    disclaimer: "Select OOP as a focus topic during setup for topic-heavy practice.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start OOP mock"
  },
  "operating-system-interview-questions": {
    title: "Operating System Interview Questions",
    description:
      "Practice operating system interview questions on processes, threads, memory, scheduling and deadlocks.",
    eyebrow: "CS fundamentals",
    headline: "Operating system interview questions for placements",
    intro:
      "Prepare OS answers that go beyond definitions: processes, threads, synchronization, deadlocks, memory management, paging and scheduling trade-offs.",
    expectations: [
      "Process versus thread explanation",
      "Deadlock and synchronization follow-ups",
      "Virtual memory, paging and page fault questions",
      "Examples that show practical understanding"
    ],
    topics: ["Processes", "Threads", "Deadlocks", "Paging", "Scheduling", "Semaphores"],
    disclaimer: "Select Operating Systems as a focus topic during setup.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start OS mock"
  },
  "computer-network-interview-questions": {
    title: "Computer Network Interview Questions",
    description:
      "Practice computer network interview questions for freshers covering OSI, TCP, HTTP, DNS and HTTPS.",
    eyebrow: "CS fundamentals",
    headline: "Computer network interview questions for freshers",
    intro:
      "Practice crisp networking answers for campus interviews, including what happens after entering a URL, TCP versus UDP, DNS, HTTP methods and HTTPS basics.",
    expectations: [
      "OSI and TCP/IP model questions",
      "Browser-to-server flow follow-ups",
      "TCP, UDP, DNS and HTTP basics",
      "Security and HTTPS explanation prompts"
    ],
    topics: ["OSI", "TCP", "UDP", "DNS", "HTTP", "HTTPS"],
    disclaimer: "Select Computer Networks as a focus topic during setup.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start CN mock"
  },
  "project-interview-questions": {
    title: "Project Interview Questions",
    description:
      "Practice final-year project interview questions with AI follow-ups on contribution, trade-offs, failures and scaling.",
    eyebrow: "Project discussion",
    headline: "Project interview questions for freshers",
    intro:
      "Prepare for the part of a fresher interview where your project matters most: why you built it, your contribution, technical decisions, failures and what you would improve.",
    expectations: [
      "Explain-your-project prompts",
      "Personal contribution and ownership follow-ups",
      "Architecture, database and security questions",
      "Scaling and what-would-you-change scenarios"
    ],
    topics: ["Project intro", "Contribution", "Architecture", "Failures", "Security", "Scaling"],
    disclaimer: "Paste your project details during setup for sharper follow-ups.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start project mock"
  },
  "tcs-interview-preparation": {
    title: "TCS Interview Preparation",
    description:
      "Practice TCS-style campus interview questions with AI mock interviews covering technical, aptitude and HR rounds.",
    eyebrow: "Service-based preparation",
    headline: "TCS interview preparation for campus placements",
    intro:
      "Prepare for TCS Ninja and Digital hiring patterns with mock interviews covering CS fundamentals, aptitude-style reasoning and HR communication — matched to service-based interview style.",
    expectations: [
      "Technical questions on OOP, DBMS, OS and basic DSA",
      "Aptitude and logical reasoning style questions",
      "HR round with tell-me-about-yourself and situational questions",
      "Detailed feedback on communication clarity and technical depth"
    ],
    topics: ["OOP", "DBMS", "Operating Systems", "DSA", "Aptitude", "HR"],
    disclaimer:
      "Questions follow common TCS campus interview patterns and are not employer-provided question banks.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start TCS-style mock"
  },
  "infosys-interview-questions": {
    title: "Infosys Interview Questions",
    description:
      "Practice Infosys campus interview questions with AI-powered mock interviews for technical and HR rounds.",
    eyebrow: "Service-based preparation",
    headline: "Infosys interview questions and mock practice",
    intro:
      "Mock interviews aligned with Infosys campus hiring — covering puzzle-style aptitude, CS fundamentals and structured HR evaluation.",
    expectations: [
      "Puzzle and logical reasoning questions",
      "CS fundamentals: DBMS, CN, OS, OOP",
      "Project and internship deep-dives",
      "HR communication and teamwork scenarios"
    ],
    topics: ["Aptitude", "DBMS", "Computer Networks", "OOP", "Projects", "HR"],
    disclaimer:
      "Questions follow common Infosys campus patterns. Not official Infosys question sets.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Infosys-style mock"
  },
  "accenture-interview-preparation": {
    title: "Accenture Interview Preparation",
    description: "Prepare for Accenture fresher interviews with communication, pseudocode, cloud fundamentals, projects and HR practice.",
    eyebrow: "Accenture-style preparation",
    headline: "Accenture interview preparation for freshers",
    intro: "Build clear answers for the technical and communication-heavy stages commonly reported in Accenture campus hiring, then practise follow-ups on projects and role fit.",
    expectations: ["Pseudocode and logical reasoning", "OOP, DBMS and cloud basics", "Project contribution", "Scenario-based communication", "Role and location flexibility"],
    topics: ["Pseudocode", "OOP", "DBMS", "Cloud", "Projects", "HR"],
    rounds: ["Cognitive and technical assessment", "Communication assessment", "Technical and project discussion", "HR and role-fit conversation"],
    sampleQuestions: ["Trace this pseudocode and explain the output.", "Where did you use OOP in your project, and why?", "Tell me about a team disagreement and your role in resolving it."],
    difficulty: "Beginner to intermediate fresher level, with strong communication emphasis.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from publicly described Accenture campus roles and commonly reported candidate flows; stages vary by drive.",
    disclaimer: "This preparation simulation is not affiliated with Accenture and does not use an official question bank.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Accenture-style mock"
  },
  "cognizant-interview-preparation": {
    title: "Cognizant Interview Preparation",
    description: "Prepare for Cognizant fresher interviews with SQL, programming, projects, communication and HR practice.",
    eyebrow: "Cognizant-style preparation",
    headline: "Cognizant interview preparation for campus hiring",
    intro: "Practise the programming, SQL, project and communication depth expected in fresher technology roles, with concise follow-ups that test personal ownership.",
    expectations: ["Programming and SQL fluency", "OOP and software-engineering basics", "Project implementation detail", "Scenario communication", "Role flexibility"],
    topics: ["SQL", "Programming", "OOP", "Projects", "Communication", "HR"],
    rounds: ["Aptitude and technical assessment", "Communication screening", "Technical and project interview", "HR discussion"],
    sampleQuestions: ["Write a SQL query to find the second-highest salary and discuss duplicates.", "Explain one design decision in your project.", "How would you handle a requirement you do not yet understand?"],
    difficulty: "Beginner to intermediate fresher level.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from public Cognizant role descriptions and commonly reported campus flows; exact stages vary.",
    disclaimer: "This preparation simulation is not affiliated with Cognizant.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Cognizant-style mock"
  },
  "wipro-interview-preparation": {
    title: "Wipro Interview Preparation",
    description: "Prepare for Wipro campus interviews with coding basics, CS fundamentals, projects, communication and HR practice.",
    eyebrow: "Wipro-style preparation",
    headline: "Wipro interview preparation for engineering freshers",
    intro: "Practise fundamentals, project ownership and concise HR responses for common Wipro fresher hiring patterns.",
    expectations: ["Programming and coding basics", "OOP, DBMS, OS and networks", "Project explanation", "Written and spoken communication", "Learning readiness"],
    topics: ["Coding", "OOP", "DBMS", "OS", "Projects", "HR"],
    rounds: ["Online aptitude and coding assessment", "Technical interview", "Project discussion", "HR and business discussion"],
    sampleQuestions: ["Compare process and thread with one practical risk.", "Explain the data flow through your project.", "Tell me about a skill you learned quickly under a deadline."],
    difficulty: "Beginner fresher level with broad fundamentals coverage.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from public Wipro role descriptions and commonly reported campus experiences; exact stages vary.",
    disclaimer: "This preparation simulation is not affiliated with Wipro.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Wipro-style mock"
  },
  "capgemini-interview-preparation": {
    title: "Capgemini Interview Preparation",
    description: "Prepare for Capgemini fresher interviews with pseudocode, technical fundamentals, projects and behavioural practice.",
    eyebrow: "Capgemini-style preparation",
    headline: "Capgemini interview preparation for campus placements",
    intro: "Practise pseudocode, broad technical fundamentals and project answers with the communication structure expected in fresher consulting-technology roles.",
    expectations: ["Pseudocode and reasoning", "Core CS and cloud basics", "Project architecture", "Behavioural examples", "Clear role motivation"],
    topics: ["Pseudocode", "Cloud", "DBMS", "OOP", "Projects", "HR"],
    rounds: ["Technical and aptitude assessment", "Communication or behavioural assessment", "Technical interview", "HR discussion"],
    sampleQuestions: ["Find the defect in this loop and state its complexity.", "When would you choose a relational database for your project?", "Describe a time you delivered despite an unclear requirement."],
    difficulty: "Beginner to intermediate fresher level.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from public Capgemini role descriptions and commonly reported campus flows; drive formats change.",
    disclaimer: "This preparation simulation is not affiliated with Capgemini.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Capgemini-style mock"
  },
  "amazon-interview-preparation": {
    title: "Amazon Interview Preparation",
    description:
      "Practice Amazon-style technical interviews with DSA, system design basics and behavioural questions.",
    eyebrow: "Product-based preparation",
    headline: "Amazon interview preparation for SDE roles",
    intro:
      "Product-based mock interviews covering DSA problem-solving, technical depth, project explanations and Amazon leadership principle-style behavioural questions.",
    expectations: [
      "Medium-to-hard DSA with complexity analysis",
      "System design and scalability basics",
      "Deep project and internship questioning",
      "Behavioural questions with structured STAR responses"
    ],
    topics: ["DSA", "System Design", "OOP", "Projects", "Behavioural", "SQL"],
    disclaimer:
      "Questions follow product-based hiring patterns. Not official Amazon interview questions.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start product-based mock"
  },
  "microsoft-interview-preparation": {
    title: "Microsoft Interview Preparation",
    description: "Prepare for Microsoft-style fresher software interviews with DSA, testing, CS fundamentals, projects and behavioural practice.",
    eyebrow: "Microsoft-style preparation",
    headline: "Microsoft interview preparation for software roles",
    intro: "Practise explaining algorithms before coding, testing edge cases, defending project decisions and responding to collaborative behavioural follow-ups.",
    expectations: ["DSA reasoning before code", "Correctness and edge-case testing", "CS fundamentals", "Project ownership", "Collaboration and learning mindset"],
    topics: ["DSA", "Testing", "OOP", "System Basics", "Projects", "Behavioural"],
    rounds: ["Online coding assessment", "One or more technical interviews", "Project and design discussion", "Behavioural and collaboration discussion"],
    sampleQuestions: ["Design an approach to group anagrams and analyse complexity.", "How would you test this solution beyond the happy path?", "Tell me about feedback that changed your technical approach."],
    difficulty: "Intermediate to advanced fresher level.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from public Microsoft role expectations and commonly reported candidate patterns; interview loops vary.",
    disclaimer: "This preparation simulation is not affiliated with Microsoft and does not use confidential questions.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start Microsoft-style mock"
  },
  "startup-software-engineer-interview": {
    title: "Startup Software Engineer Interview",
    description: "Prepare for startup software interviews with practical coding, debugging, product trade-offs and end-to-end ownership.",
    eyebrow: "Startup role preparation",
    headline: "Startup software engineer interview practice",
    intro: "Practise making reasonable assumptions, shipping with limited resources, debugging production-style issues and connecting technical choices to users.",
    expectations: ["Practical coding and debugging", "API and database trade-offs", "Product reasoning", "End-to-end ownership", "Prioritisation under ambiguity"],
    topics: ["Coding", "Debugging", "APIs", "Databases", "Product", "Ownership"],
    rounds: ["Practical coding screen", "Project and architecture deep dive", "Product and execution scenarios", "Founder or team-fit conversation"],
    sampleQuestions: ["A production API became five times slower today. How would you investigate?", "What would you deliberately leave out of a one-week MVP?", "Tell me about a feature you owned from unclear requirement to release."],
    difficulty: "Intermediate, with practical judgement weighted over memorised definitions.",
    updatedAt: "July 2026",
    sourceNote: "Prepared from recurring startup software-engineering role expectations; each company designs its own loop.",
    disclaimer: "This is a role-style simulation, not a company-specific or confidential question bank.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start startup-style mock"
  },
  "software-developer-mock-interview": {
    title: "Software Developer Mock Interview",
    description:
      "Full software developer mock interview covering DSA, CS fundamentals, projects and HR for campus placements.",
    eyebrow: "Role-specific preparation",
    headline: "Software developer mock interview",
    intro:
      "Complete technical mock for software developer roles — DSA, OOP, DBMS, system design basics, project deep-dives and HR communication.",
    expectations: [
      "Coding and DSA problem-solving questions",
      "CS fundamentals across DBMS, OS, CN",
      "Resume and final-year project questioning",
      "HR round with placement-focused communication scoring"
    ],
    topics: ["DSA", "OOP", "DBMS", "OS", "Projects", "HR"],
    disclaimer: "Adapted to your selected company type and difficulty level.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start developer mock"
  },
  "dbms-interview-questions": {
    title: "DBMS Interview Questions",
    description:
      "Practice DBMS interview questions with AI mock interviews covering normalization, SQL, indexing and transactions.",
    eyebrow: "Topic-specific preparation",
    headline: "DBMS interview questions for placements",
    intro:
      "Focused DBMS mock covering normalization, ER diagrams, SQL queries, indexing, transactions, ACID properties and concurrency — common in both service and product interviews.",
    expectations: [
      "Normalization (1NF through BCNF) with examples",
      "SQL query writing and optimization",
      "Indexing, B-trees and query performance",
      "Transactions, ACID and concurrency control"
    ],
    topics: ["Normalization", "SQL", "Indexing", "Transactions", "ER Diagrams", "ACID"],
    disclaimer: "Topic-focused mock. Select DBMS as a focus topic during setup.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start DBMS mock"
  },
  "hr-interview-for-freshers": {
    title: "HR Interview for Freshers",
    description:
      "Practice HR interview questions for freshers with AI mock interviews and communication scoring.",
    eyebrow: "HR round preparation",
    headline: "HR interview practice for engineering freshers",
    intro:
      "Structured HR mock covering tell-me-about-yourself, strengths and weaknesses, teamwork, conflict resolution and why-this-company questions with detailed communication feedback.",
    expectations: [
      "Self-introduction and background questions",
      "Strengths, weaknesses and career goal questions",
      "Teamwork and conflict resolution scenarios",
      "Communication clarity and confidence scoring"
    ],
    topics: ["Self-intro", "Strengths", "Teamwork", "Goals", "Situational", "Communication"],
    disclaimer: "HR-focused mock. Select HR interview round during setup.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start HR mock"
  },
  "btech-placement-preparation": {
    title: "BTech Placement Preparation",
    description:
      "Complete BTech placement preparation with AI mock interviews for technical, HR, aptitude and coding rounds.",
    eyebrow: "Complete preparation",
    headline: "BTech placement preparation with AI coaching",
    intro:
      "End-to-end placement prep for engineering students — technical fundamentals, DSA, HR communication, aptitude and resume-based questioning with a personalised improvement plan after every mock.",
    expectations: [
      "Full mock or round-specific practice",
      "Adaptive follow-up questions based on your answers",
      "Placement-readiness scoring across multiple dimensions",
      "Seven-day improvement plan after each session"
    ],
    topics: ["Technical", "DSA", "HR", "Aptitude", "Projects", "Resume"],
    disclaimer: "Configure your branch, role and company type during setup.",
    ctaHref: "/interview/setup",
    ctaLabel: "Start placement mock"
  }
};

export const LANDING_SLUGS = Object.keys(LANDING_PAGES) as LandingSlug[];

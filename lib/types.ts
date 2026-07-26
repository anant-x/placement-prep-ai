export type Track = "dsa" | "cs-fundamentals" | "hr-behavioral";

export type InterviewDifficulty = "service" | "product";

export type TargetRole =
  | "software-developer"
  | "data-analyst"
  | "data-scientist"
  | "frontend-developer"
  | "backend-developer"
  | "qa-engineer"
  | "support-engineer"
  | "devops-engineer"
  | "core-engineer";

export type TargetCompany =
  | "tcs"
  | "infosys"
  | "accenture"
  | "wipro"
  | "cognizant"
  | "amazon"
  | "microsoft"
  | "flipkart"
  | "custom";

export type Branch = "cse-it" | "ece" | "eee" | "mechanical" | "civil" | "other";

export type InterviewRound =
  | "full-mock"
  | "technical"
  | "hr"
  | "resume-projects"
  | "coding"
  | "aptitude"
  | "oop"
  | "dbms"
  | "operating-systems"
  | "computer-networks"
  | "sql"
  | "managerial";

export type CompanyType =
  | "service"
  | "product"
  | "startup"
  | "company-specific"
  | "core";

export type InterviewLevel = "beginner" | "intermediate" | "advanced";

export type QuestionCount = 3 | 5 | 10;

export type PracticeMode =
  | "guided-practice"
  | "real-interview"
  | "quick-practice"
  | "weak-topic-practice"
  | "resume-based"
  | "company-specific"
  | "full-placement-simulation";

export type InterviewAction =
  | "get_question"
  | "clarify_question"
  | "evaluate_answer"
  | "summarize";

export interface StudentProfile {
  resumeFileName?: string;
  resumeText?: string;
  jobDescription?: string;
  targetCompany?: TargetCompany;
  customCompanyName?: string;
  strongestSubjects?: string;
  weakTopics?: string[];
  finalYearProject?: string;
  programmingLanguage?: string;
  internshipExperience?: string;
  collegeYear?: string;
  experienceLevel?: string;
  targetCtcRange?: string;
  interviewDate?: string;
  preferredLanguage?: string;
  consentToProcess?: boolean;
  allowRecordingStorage?: boolean;
  marketingConsent?: boolean;
  deviceCheckCompleted?: boolean;
}

export interface InterviewSetup {
  targetRole: TargetRole;
  branch: Branch;
  interviewRound: InterviewRound;
  companyType: CompanyType;
  difficultyLevel: InterviewLevel;
  practiceMode: PracticeMode;
  focusTopics: string[];
  estimatedMinutes: number;
  profile: StudentProfile;
  track: Track;
  difficulty: InterviewDifficulty;
  questionCount: QuestionCount;
}

export interface InterviewQuestion {
  id: string;
  text: string;
  topic: string;
  track: Track;
  difficulty: InterviewDifficulty;
}

export interface EvaluationResult {
  score: number;
  interviewerReaction: string;
  feedback: string;
  strengths: string[];
  improvements: string[];
  needsFollowUp: boolean;
  followUpQuestion: string | null;
  topicToRevise: string | null;
}

export interface QuestionResult {
  question: InterviewQuestion;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  topicToRevise: string | null;
  skipped: boolean;
  followUpCount: number;
  answers?: string[];
  timeSpentSeconds?: number;
}

export interface SessionSummary {
  averageScore: number;
  overallSummary: string;
  strengths: string[];
  topicsToRevise: string[];
  nextSteps: string[];
}

export type GetQuestionRequest = {
  action: "get_question";
  sessionId: string;
  track: Track;
  difficulty: InterviewDifficulty;
  setup?: InterviewSetup;
  seenQuestionIds: string[];
  previousResults?: QuestionResult[];
};

export type ClarifyQuestionRequest = {
  action: "clarify_question";
  sessionId: string;
  setup?: InterviewSetup;
  question: InterviewQuestion;
  clarificationCount: number;
};

export type EvaluateAnswerRequest = {
  action: "evaluate_answer";
  sessionId: string;
  track: Track;
  difficulty: InterviewDifficulty;
  setup?: InterviewSetup;
  question: InterviewQuestion;
  answer: string;
  previousAnswer?: string;
  followUpCount: number;
};

export type SummarizeRequest = {
  action: "summarize";
  sessionId: string;
  setup: InterviewSetup;
  results: QuestionResult[];
};

export type InterviewApiRequest =
  | GetQuestionRequest
  | ClarifyQuestionRequest
  | EvaluateAnswerRequest
  | SummarizeRequest;

export type GetQuestionResponse = {
  question: InterviewQuestion;
  source: "bank" | "ai-fallback";
  exhaustedBank: boolean;
};

export type ClarifyQuestionResponse = {
  clarification: string;
};

export type EvaluateAnswerResponse = EvaluationResult;

export type SummarizeResponse = SessionSummary;

export interface SessionLogEntry {
  id: string;
  timestamp: string;
  track: Track;
  difficulty: InterviewDifficulty;
  targetRole?: TargetRole;
  branch?: Branch;
  interviewRound?: InterviewRound;
  companyType?: CompanyType;
  difficultyLevel?: InterviewLevel;
  focusTopics?: string[];
  questionCount: number;
  averageScore: number;
  questionsAsked: Array<{
    id: string;
    text: string;
    topic: string;
    score: number;
    skipped: boolean;
    answer?: string;
    timeSpentSeconds?: number;
  }>;
}

export const TRACK_LABELS: Record<Track, string> = {
  dsa: "DSA",
  "cs-fundamentals": "CS Fundamentals",
  "hr-behavioral": "HR-Behavioral"
};

export const DIFFICULTY_LABELS: Record<InterviewDifficulty, string> = {
  service: "Service-based",
  product: "Product-based"
};

export const TARGET_ROLE_LABELS: Record<TargetRole, string> = {
  "software-developer": "Software Developer",
  "data-analyst": "Data Analyst",
  "data-scientist": "Data Scientist",
  "frontend-developer": "Frontend Developer",
  "backend-developer": "Backend Developer",
  "qa-engineer": "QA Engineer",
  "support-engineer": "Support Engineer",
  "devops-engineer": "DevOps Engineer",
  "core-engineer": "Core Engineering role"
};

export const TARGET_COMPANY_LABELS: Record<TargetCompany, string> = {
  tcs: "TCS",
  infosys: "Infosys",
  accenture: "Accenture",
  wipro: "Wipro",
  cognizant: "Cognizant",
  amazon: "Amazon",
  microsoft: "Microsoft",
  flipkart: "Flipkart",
  custom: "Custom company"
};

export const WEAK_TOPIC_OPTIONS = [
  "DSA",
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "SQL",
  "System Design",
  "Aptitude",
  "HR Communication",
  "Projects"
] as const;

export const BRANCH_LABELS: Record<Branch, string> = {
  "cse-it": "CSE / IT",
  ece: "ECE",
  eee: "EEE",
  mechanical: "Mechanical",
  civil: "Civil",
  other: "Other"
};

export const INTERVIEW_ROUND_LABELS: Record<InterviewRound, string> = {
  "full-mock": "Complete mock interview",
  technical: "Technical interview",
  hr: "HR interview",
  "resume-projects": "Resume and projects",
  coding: "Coding round",
  aptitude: "Aptitude screening",
  oop: "OOP",
  dbms: "DBMS",
  "operating-systems": "Operating Systems",
  "computer-networks": "Computer Networks",
  sql: "SQL",
  managerial: "Managerial round"
};

export const COMPANY_TYPE_LABELS: Record<CompanyType, string> = {
  service: "Service-based placement",
  product: "Product-based placement",
  startup: "Startup",
  "company-specific": "Company-specific interview",
  core: "Core engineering company"
};

export const INTERVIEW_LEVEL_LABELS: Record<InterviewLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced"
};

export const PRACTICE_MODE_LABELS: Record<PracticeMode, string> = {
  "guided-practice": "Guided Practice Mode",
  "real-interview": "Real Interview Mode",
  "quick-practice": "Quick practice",
  "weak-topic-practice": "Weak-topic practice",
  "resume-based": "Resume-based interview",
  "company-specific": "Company-specific interview",
  "full-placement-simulation": "Full placement simulation"
};

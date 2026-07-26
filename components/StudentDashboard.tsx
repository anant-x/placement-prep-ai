"use client";

import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileQuestion,
  FileText,
  Flame,
  MessageSquare,
  RefreshCcw,
  Share2,
  Target,
  Wand2
} from "lucide-react";
import Link from "next/link";
import { InterviewHistoryPanel } from "@/components/InterviewHistoryPanel";
import {
  createContext,
  type Dispatch,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";

type HubTab = "today" | "interview-tools" | "practice" | "reports";

const tabs: Array<{
  id: HubTab;
  label: string;
  icon: typeof BarChart3;
}> = [
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "interview-tools", label: "Interview tools", icon: MessageSquare },
  { id: "practice", label: "Practice", icon: Target },
  { id: "reports", label: "Readiness & reports", icon: FileText }
];

const mockTypes = [
  ["Technical mock", "OOP, DBMS, OS, CN and practical fundamentals."],
  ["HR mock", "Self-introduction, teamwork, goals and placement fit."],
  ["Project defence", "Architecture, contribution, trade-offs and failures."],
  ["Company-specific mock", "Question depth matched to the selected company style."]
] as const;

const companyExpectations = {
  Infosys: [
    "Aptitude and logical reasoning",
    "OOP and DBMS fundamentals",
    "Clear project explanation",
    "Concise HR communication",
    "Basic coding fluency"
  ],
  TCS: [
    "Programming fundamentals",
    "DBMS and computer networks",
    "Resume and project ownership",
    "Communication under follow-ups",
    "Aptitude consistency"
  ],
  Accenture: [
    "Pseudocode and problem solving",
    "Cloud and CS fundamentals",
    "Project contribution",
    "Scenario-based communication",
    "Role and company motivation"
  ],
  Wipro: [
    "Programming and OOP fundamentals",
    "Basic DSA and pseudocode",
    "Project ownership and implementation detail",
    "Clear written and spoken communication",
    "Role flexibility and learning readiness"
  ],
  Cognizant: [
    "SQL and programming fundamentals",
    "OOP and software-engineering basics",
    "Project contribution with examples",
    "Scenario-based communication",
    "Role and location flexibility"
  ],
  Capgemini: [
    "Pseudocode and logical reasoning",
    "Core CS and cloud fundamentals",
    "Project architecture explanation",
    "Behavioural examples with outcomes",
    "Concise HR communication"
  ],
  Amazon: [
    "DSA approach and complexity",
    "Edge cases and code correctness",
    "Project scale and technical trade-offs",
    "Ownership stories with measurable results",
    "Follow-up reasoning under pressure"
  ],
  Microsoft: [
    "DSA reasoning and clean implementation",
    "Testing and edge-case discussion",
    "CS fundamentals and design choices",
    "Project ownership and collaboration",
    "Learning mindset and structured communication"
  ],
  "Startup SWE": [
    "Shipping under ambiguity",
    "Practical debugging and API reasoning",
    "Product and user trade-offs",
    "End-to-end project ownership",
    "Prioritisation at limited time and scale"
  ],
  "Product company": [
    "DSA problem solving",
    "Complexity analysis",
    "System and API trade-offs",
    "Project architecture depth",
    "Follow-up handling"
  ]
} as const;

type CompanyName = keyof typeof companyExpectations;

type ProjectDetails = {
  title: string;
  architecture: string;
  challenge: string;
  contribution: string;
  tradeoff: string;
};

type HrStory = {
  situation: string;
  task: string;
  action: string;
  result: string;
};

const emptyProjectDetails: ProjectDetails = {
  title: "",
  architecture: "",
  challenge: "",
  contribution: "",
  tradeoff: ""
};
const emptyHrStory: HrStory = { situation: "", task: "", action: "", result: "" };
const emptyReadinessChecks: Record<string, boolean> = {};
const defaultRetryQuestion = "Tell me about a difficult technical problem you solved.";

const legacyStorageKeys = ["prepsetu:student-hub", "prepsetu:student-hub:v2"] as const;

type DashboardValues = Record<string, unknown>;
type SyncStatus = "loading" | "saving" | "saved" | "offline";

type DashboardStateContextValue = {
  values: DashboardValues;
  hydrated: boolean;
  syncStatus: SyncStatus;
  updateValue: <T>(key: string, value: SetStateAction<T>, fallback: T) => void;
};

const DashboardStateContext = createContext<DashboardStateContextValue | null>(null);

export function StudentDashboard({
  studentId,
  studentName
}: {
  studentId: string;
  studentName: string;
}) {
  return (
    <DashboardStateProvider studentId={studentId}>
      <StudentDashboardContent studentName={studentName} />
    </DashboardStateProvider>
  );
}

function StudentDashboardContent({ studentName }: { studentName: string }) {
  const [activeTab, setActiveTab] = useDashboardValue<HubTab>("activeTab", "today");
  const [company, setCompany] = useDashboardValue<CompanyName>("company", "Infosys");
  const [interviewDate, setInterviewDate] = useDashboardValue("interviewDate", "");
  const [weakTopics, setWeakTopics] = useDashboardValue(
    "weakTopics",
    "SQL joins, OS threads, project trade-offs"
  );
  const [dailyCompletedOn, setDailyCompletedOn] = useDashboardValue("dailyCompletedOn", "");
  const [streak, setStreak] = useDashboardValue("streak", 0);
  const { hydrated, syncStatus } = useDashboardState();

  useEffect(() => {
    if (!hydrated || interviewDate) {
      return;
    }

    const fallbackDate = new Date();
    fallbackDate.setDate(fallbackDate.getDate() + 3);
    setInterviewDate(toDateKey(fallbackDate));
  }, [hydrated, interviewDate, setInterviewDate]);

  const todayKey = toDateKey(new Date());
  const dailyComplete = dailyCompletedOn === todayKey;
  const daysLeft = getDaysLeft(interviewDate);

  function completeDailyTask() {
    if (dailyComplete) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const continuesStreak = dailyCompletedOn === toDateKey(yesterday);
    setStreak(continuesStreak ? streak + 1 : 1);
    setDailyCompletedOn(todayKey);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-slate-800 bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-black uppercase text-teal-100">
            Personal placement workspace
          </p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black sm:text-5xl">
            {hydrated ? countdownHeadline(company, daysLeft) : "Your next interview, made manageable."}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-white/70">
            One daily task, focused answer retries, resume and project defence,
            and a report you can share with a mentor.
          </p>
          <p className="mt-4 text-sm font-bold text-teal-100" role="status" aria-live="polite">
            {syncStatus === "loading"
              ? `Loading ${studentName}'s workspace…`
              : syncStatus === "saving"
                ? "Saving changes…"
                : syncStatus === "saved"
                  ? "Saved to your account"
                  : "Offline copy saved on this device"}
          </p>
        </div>
      </section>

      <nav
        className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8"
        aria-label="Student workspace"
        role="tablist"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 lg:grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`workspace-tab-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={selected}
                aria-controls={`workspace-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                className={`lift-button inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-black ${
                  selected
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                <Icon aria-hidden="true" size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <WorkspacePanel id="today" activeTab={activeTab}>
        <TodayTab
          company={company}
          setCompany={setCompany}
          interviewDate={interviewDate}
          setInterviewDate={setInterviewDate}
          daysLeft={daysLeft}
          weakTopics={weakTopics}
          setWeakTopics={setWeakTopics}
          dailyComplete={dailyComplete}
          streak={streak}
          completeDailyTask={completeDailyTask}
          openPractice={() => setActiveTab("practice")}
        />
      </WorkspacePanel>
      <WorkspacePanel id="interview-tools" activeTab={activeTab}>
        <InterviewToolsTab />
      </WorkspacePanel>
      <WorkspacePanel id="practice" activeTab={activeTab}>
        <PracticeTab
          company={company}
          dailyComplete={dailyComplete}
          streak={streak}
          completeDailyTask={completeDailyTask}
        />
      </WorkspacePanel>
      <WorkspacePanel id="reports" activeTab={activeTab}>
        <ReportsTab company={company} setCompany={setCompany} studentName={studentName} />
      </WorkspacePanel>
    </main>
  );
}

function WorkspacePanel({
  id,
  activeTab,
  children
}: {
  id: HubTab;
  activeTab: HubTab;
  children: React.ReactNode;
}) {
  return (
    <div
      id={`workspace-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`workspace-tab-${id}`}
      hidden={activeTab !== id}
    >
      {children}
    </div>
  );
}

function DashboardStateProvider({
  children,
  studentId
}: {
  children: React.ReactNode;
  studentId: string;
}) {
  const [values, setValues] = useState<DashboardValues>({});
  const [hydrated, setHydrated] = useState(false);
  const [remoteLoaded, setRemoteLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const localUpdatedAt = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let localValues: DashboardValues = {};
    const storageKey = getStudentStorageKey(studentId);

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isRecord(parsed) && isRecord(parsed.state)) {
          localValues = parsed.state;
          localUpdatedAt.current = typeof parsed.updatedAt === "string" ? parsed.updatedAt : null;
        } else if (isRecord(parsed)) {
          localValues = parsed;
        }
      }
    } catch {
      localValues = {};
    }

    setValues(localValues);
    setHydrated(true);

    void fetch("/api/student/dashboard", {
      cache: "no-store",
      signal: controller.signal
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          state?: unknown;
          updatedAt?: string | null;
        };
        if (!response.ok) {
          throw new Error("Cloud sync unavailable");
        }

        const remoteValues = isRecord(data.state) ? data.state : {};
        const remoteTime = data.updatedAt ? Date.parse(data.updatedAt) : 0;
        const localTime = localUpdatedAt.current ? Date.parse(localUpdatedAt.current) : 0;
        if (Object.keys(remoteValues).length > 0 && remoteTime >= localTime) {
          if (active) {
            setValues(remoteValues);
            localUpdatedAt.current = data.updatedAt || null;
          }
        }
        if (active) {
          setSyncStatus("saved");
        }
      })
      .catch((error: unknown) => {
        if (active && !(error instanceof DOMException && error.name === "AbortError")) {
          setSyncStatus("offline");
        }
      })
      .finally(() => {
        if (active) {
          setRemoteLoaded(true);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [studentId]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const updatedAt = remoteLoaded
      ? new Date().toISOString()
      : localUpdatedAt.current || new Date().toISOString();
    localUpdatedAt.current = updatedAt;
    try {
      const storageKey = getStudentStorageKey(studentId);
      window.localStorage.setItem(storageKey, JSON.stringify({ state: values, updatedAt }));
      legacyStorageKeys.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      setSyncStatus("offline");
    }

    if (!remoteLoaded) {
      return;
    }

    setSyncStatus("saving");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      void fetch("/api/student/dashboard", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state: values }),
        signal: controller.signal
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Cloud sync unavailable");
          }
          setSyncStatus("saved");
        })
        .catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            setSyncStatus("offline");
          }
        });
    }, 650);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [hydrated, remoteLoaded, studentId, values]);

  const updateValue = useCallback(
    <T,>(key: string, value: SetStateAction<T>, fallback: T) => {
      setValues((current) => {
        const previous = key in current ? (current[key] as T) : fallback;
        const next = typeof value === "function"
          ? (value as (previousValue: T) => T)(previous)
          : value;
        return Object.is(previous, next) ? current : { ...current, [key]: next };
      });
    },
    []
  );

  return (
    <DashboardStateContext.Provider value={{ values, hydrated, syncStatus, updateValue }}>
      {children}
    </DashboardStateContext.Provider>
  );
}

function getStudentStorageKey(studentId: string) {
  return `prepsetu:student-hub:v3:${studentId}`;
}

function useDashboardState() {
  const context = useContext(DashboardStateContext);
  if (!context) {
    throw new Error("Dashboard state must be used within DashboardStateProvider.");
  }
  return context;
}

function useDashboardValue<T>(key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const { values, updateValue } = useDashboardState();
  const value = key in values ? (values[key] as T) : fallback;
  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (next) => updateValue(key, next, fallback),
    [fallback, key, updateValue]
  );
  return [value, setValue];
}

function isRecord(value: unknown): value is DashboardValues {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function TodayTab({
  company,
  setCompany,
  interviewDate,
  setInterviewDate,
  daysLeft,
  weakTopics,
  setWeakTopics,
  dailyComplete,
  streak,
  completeDailyTask,
  openPractice
}: {
  company: CompanyName;
  setCompany: (company: CompanyName) => void;
  interviewDate: string;
  setInterviewDate: (date: string) => void;
  daysLeft: number | null;
  weakTopics: string;
  setWeakTopics: (topics: string) => void;
  dailyComplete: boolean;
  streak: number;
  completeDailyTask: () => void;
  openPractice: () => void;
}) {
  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-emerald-700" size={21} aria-hidden="true" />
              <h2 className="text-xl font-black">Interview countdown</h2>
            </div>
            <label className="mt-5 block text-sm font-bold text-slate-700">
              Company
              <select
                value={company}
                onChange={(event) => setCompany(event.target.value as CompanyName)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                {Object.keys(companyExpectations).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-bold text-slate-700">
              Interview date
              <input
                type="date"
                value={interviewDate}
                onChange={(event) => setInterviewDate(event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              />
            </label>
            <div className="mt-5 rounded-lg bg-slate-950 p-5 text-white">
              <p className="text-sm font-bold text-teal-100">Time remaining</p>
              <p className="mt-1 text-3xl font-black">{formatCountdown(daysLeft)}</p>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Your deadline and target company sync with your PrepSetu account.
              </p>
            </div>
          </article>

          <div className="grid gap-5">
            <DailyTaskCard
              company={company}
              dailyComplete={dailyComplete}
              streak={streak}
              completeDailyTask={completeDailyTask}
              openPractice={openPractice}
            />
            <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <Target className="text-emerald-700" size={21} aria-hidden="true" />
                <h2 className="text-xl font-black">Your weak topics</h2>
              </div>
              <textarea
                value={weakTopics}
                onChange={(event) => setWeakTopics(event.target.value)}
                rows={3}
                className="mt-4 w-full resize-none rounded-lg border border-slate-300 p-3 text-sm leading-6"
                aria-label="Weak topics"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {splitItems(weakTopics).map((topic) => (
                  <span key={topic} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-950">
                    {topic}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {mockTypes.map(([title, body]) => (
            <article key={title} className="lift-card rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <MessageSquare className="text-emerald-700" size={21} aria-hidden="true" />
              <h2 className="mt-4 text-lg font-black">{title}</h2>
              <p className="mt-2 min-h-20 text-sm leading-6 text-slate-600">{body}</p>
              <Link href="/interview/setup" className="mt-4 inline-flex items-center gap-2 text-sm font-black text-emerald-700">
                Configure mock <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function InterviewToolsTab() {
  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <SectionHeader
          eyebrow="Interview tools"
          title="Turn your own work into interviewer follow-ups."
          body="Every resume bullet is covered, and project answers are prepared for architecture, ownership, challenges and trade-offs."
        />
        <ResumeInterrogation />
        <ProjectDefence />
      </div>
    </section>
  );
}

function PracticeTab({
  company,
  dailyComplete,
  streak,
  completeDailyTask
}: {
  company: CompanyName;
  dailyComplete: boolean;
  streak: number;
  completeDailyTask: () => void;
}) {
  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <SectionHeader
          eyebrow="Focused practice"
          title="Improve the answer, not the activity count."
          body="Complete one useful task, retry a weak answer, then turn a real experience into a structured HR story."
        />
        <DailyTaskCard
          company={company}
          dailyComplete={dailyComplete}
          streak={streak}
          completeDailyTask={completeDailyTask}
        />
        <WeakAnswerRetry />
        <HrStoryBuilder />
      </div>
    </section>
  );
}

function ReportsTab({
  company,
  setCompany,
  studentName
}: {
  company: CompanyName;
  setCompany: Dispatch<SetStateAction<CompanyName>>;
  studentName: string;
}) {
  const [checked, setChecked] = useDashboardValue<Record<string, boolean>>(
    "readinessChecks",
    emptyReadinessChecks
  );
  const expectations = companyExpectations[company];
  const completed = expectations.filter((item) => checked[`${company}:${item}`]);
  const score = completed.length
    ? Math.round((completed.length / expectations.length) * 100)
    : null;

  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <SectionHeader
          eyebrow="Readiness and reports"
          title="See why you are ready, and share what still needs work."
          body="The score below is an explicit self-check, not a hidden AI verdict or a live percentile."
        />
        <CompanyReadiness
          company={company}
          setCompany={setCompany}
          checked={checked}
          setChecked={setChecked}
        />
        <InterviewHistoryPanel />
        <ShareableReport company={company} score={score} studentName={studentName} />
      </div>
    </section>
  );
}

function DailyTaskCard({
  company,
  dailyComplete,
  streak,
  completeDailyTask,
  openPractice
}: {
  company: CompanyName;
  dailyComplete: boolean;
  streak: number;
  completeDailyTask: () => void;
  openPractice?: () => void;
}) {
  const { hydrated } = useDashboardState();
  const dayIndex = hydrated ? new Date().getDay() : 0;
  const expectation = companyExpectations[company][dayIndex % companyExpectations[company].length];

  return (
    <article className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-emerald-700">
            <Flame size={17} aria-hidden="true" /> Today&apos;s placement task
          </p>
          <h2 className="mt-2 text-2xl font-black">
            Give a two-minute {company} answer on: {expectation}.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Include one definition, one example, one trade-off and the follow-up you expect next.
          </p>
          <p className="mt-3 text-sm font-bold text-emerald-800">
            Current streak: {streak} {streak === 1 ? "day" : "days"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <button
            type="button"
            onClick={completeDailyTask}
            disabled={dailyComplete}
            className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:bg-emerald-700"
          >
            <CheckCircle2 size={17} aria-hidden="true" />
            {dailyComplete ? "Completed today" : "Mark complete"}
          </button>
          {openPractice ? (
            <button type="button" onClick={openPractice} className="h-10 text-sm font-black text-emerald-800">
              Open answer retry
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ResumeInterrogation() {
  const [resumeText, setResumeText] = useDashboardValue("resumeText", "");
  const [generated, setGenerated] = useDashboardValue("resumeQuestionsGenerated", false);
  const bullets = useMemo(() => parseResumeBullets(resumeText), [resumeText]);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <FileQuestion className="mt-1 text-emerald-700" size={22} aria-hidden="true" />
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">Resume interrogation</p>
          <h2 className="mt-1 text-2xl font-black">Questions from every resume bullet</h2>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <label className="text-sm font-bold text-slate-700" htmlFor="resume-bullets">
            Paste resume bullets and project lines
          </label>
          <textarea
            id="resume-bullets"
            value={resumeText}
            onChange={(event) => {
              setResumeText(event.target.value);
              setGenerated(false);
            }}
            rows={12}
            placeholder={"Built a React dashboard used by 200 students\nReduced API response time by 35% using caching\nFinal-year project: campus placement portal"}
            className="mt-2 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm leading-6"
          />
          <button
            type="button"
            onClick={() => setGenerated(bullets.length > 0)}
            disabled={bullets.length === 0}
            className="lift-button mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:opacity-50"
          >
            <Wand2 size={17} aria-hidden="true" /> Build structured follow-ups
          </button>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Uses transparent, rule-based prompts. Start a mock interview for AI-evaluated follow-ups.
          </p>
        </div>
        <div className="min-w-0">
          {!generated ? (
            <EmptyState title="No resume questions yet" body="Add one achievement, responsibility or project per line. Every non-empty line will receive two follow-ups." />
          ) : (
            <div>
              <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-800">
                Coverage: {bullets.length}/{bullets.length} resume lines interrogated
              </p>
              <div className="mt-4 grid max-h-[520px] gap-4 overflow-y-auto pr-1">
                {bullets.map((bullet, index) => (
                  <div key={`${bullet}-${index}`} className="rounded-lg border border-slate-200 p-4">
                    <p className="text-xs font-black uppercase text-emerald-700">Resume line {index + 1}</p>
                    <p className="mt-1 font-bold text-slate-950">{bullet}</p>
                    <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-700">
                      {buildResumeQuestions(bullet).map((question) => <li key={question}>{question}</li>)}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectDefence() {
  const [details, setDetails] = useDashboardValue<ProjectDetails>(
    "projectDetails",
    emptyProjectDetails
  );
  const [generated, setGenerated] = useDashboardValue("projectQuestionsGenerated", false);
  const complete = Object.values(details).every((value) => value.trim());

  function update(field: keyof typeof details, value: string) {
    setDetails((current) => ({ ...current, [field]: value }));
    setGenerated(false);
  }

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <Building2 className="mt-1 text-emerald-700" size={22} aria-hidden="true" />
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">Project defence mode</p>
          <h2 className="mt-1 text-2xl font-black">Prepare for the second and third follow-up</h2>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="grid gap-4">
          <Field label="Project title" value={details.title} onChange={(value) => update("title", value)} />
          <Field label="Architecture and data flow" value={details.architecture} onChange={(value) => update("architecture", value)} multiline />
          <Field label="Hardest challenge" value={details.challenge} onChange={(value) => update("challenge", value)} multiline />
          <Field label="Your personal contribution" value={details.contribution} onChange={(value) => update("contribution", value)} multiline />
          <Field label="Trade-off you made" value={details.tradeoff} onChange={(value) => update("tradeoff", value)} multiline />
          <button
            type="button"
            onClick={() => setGenerated(complete)}
            disabled={!complete}
            className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:opacity-50"
          >
            <Wand2 size={17} aria-hidden="true" /> Build defence questions
          </button>
        </div>
        {!generated ? (
          <EmptyState title="Complete all five project fields" body="The defence uses your architecture, challenge, ownership and trade-off rather than generic project questions." />
        ) : (
          <div className="grid gap-4">
            <Output title="Opening answer" body={`${details.title} uses ${details.architecture}. My contribution was ${details.contribution}. The hardest challenge was ${details.challenge}, and the key trade-off was ${details.tradeoff}.`} />
            <QuestionList
              title="Interviewer follow-ups"
              questions={[
                `Draw the request and data flow for ${details.title}. Where is the first bottleneck?`,
                `Why did you choose this architecture instead of a simpler alternative?`,
                `How did you prove that your contribution, not the team's work generally, changed the outcome?`,
                `What did the challenge teach you, and what would you do differently now?`,
                `Defend this trade-off: ${details.tradeoff}`,
                "What fails first at 10x usage, and how would you detect it?"
              ]}
            />
          </div>
        )}
      </div>
    </article>
  );
}

function WeakAnswerRetry() {
  const [question, setQuestion] = useDashboardValue("retryQuestion", defaultRetryQuestion);
  const [first, setFirst] = useDashboardValue("firstAnswer", "");
  const [retry, setRetry] = useDashboardValue("retryAnswer", "");
  const [compared, setCompared] = useDashboardValue("answersCompared", false);
  const firstScore = scoreAnswer(first);
  const retryScore = scoreAnswer(retry);
  const delta = retryScore - firstScore;

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <RefreshCcw className="mt-1 text-emerald-700" size={22} aria-hidden="true" />
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">Weak-answer retry</p>
          <h2 className="mt-1 text-2xl font-black">Compare the answer, side by side</h2>
        </div>
      </div>
      <label className="mt-5 block text-sm font-bold text-slate-700">
        Interview question
        <input value={question} onChange={(event) => setQuestion(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3" />
      </label>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <AnswerEditor label="First answer" value={first} onChange={(value) => { setFirst(value); setCompared(false); }} score={compared ? firstScore : null} />
        <AnswerEditor label="Retry" value={retry} onChange={(value) => { setRetry(value); setCompared(false); }} score={compared ? retryScore : null} />
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setCompared(Boolean(first.trim() && retry.trim()))}
          disabled={!first.trim() || !retry.trim()}
          className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:opacity-50"
        >
          <BarChart3 size={17} aria-hidden="true" /> Compare answer structure
        </button>
        {compared ? (
          <p className={`text-sm font-black ${delta > 0 ? "text-emerald-700" : "text-amber-700"}`}>
            {delta > 0 ? `Improved by ${delta} points` : delta === 0 ? "No measurable change yet" : `Retry is ${Math.abs(delta)} points weaker`}. Add concrete evidence, a trade-off and a result.
          </p>
        ) : null}
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Transparent rule-based self-check using length, specificity, evidence, trade-offs and outcomes.
        It is not AI evaluation or an employer assessment.
      </p>
    </article>
  );
}

function HrStoryBuilder() {
  const [story, setStory] = useDashboardValue<HrStory>("hrStory", emptyHrStory);
  const filled = Object.values(story).filter((value) => value.trim()).length;

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <BriefcaseBusiness className="mt-1 text-emerald-700" size={22} aria-hidden="true" />
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">HR story builder</p>
          <h2 className="mt-1 text-2xl font-black">Turn one real experience into a STAR answer</h2>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="grid gap-4">
          {(Object.keys(story) as Array<keyof typeof story>).map((field) => (
            <Field
              key={field}
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              value={story[field]}
              onChange={(value) => setStory((current) => ({ ...current, [field]: value }))}
              multiline
            />
          ))}
        </div>
        {filled < 4 ? (
          <EmptyState title={`${filled}/4 STAR parts complete`} body="Use a specific situation, your responsibility, the actions you personally took and a measurable or observable result." />
        ) : (
          <div className="grid content-start gap-4">
            <Output title="Your STAR answer" body={`Situation: ${story.situation} Task: ${story.task} Action: ${story.action} Result: ${story.result}`} />
            <QuestionList title="Likely HR follow-ups" questions={["What would you do differently?", "How did others respond to your action?", "What evidence shows the result was successful?", "What did this experience teach you about teamwork?"]} />
          </div>
        )}
      </div>
    </article>
  );
}

function CompanyReadiness({
  company,
  setCompany,
  checked,
  setChecked
}: {
  company: CompanyName;
  setCompany: Dispatch<SetStateAction<CompanyName>>;
  checked: Record<string, boolean>;
  setChecked: Dispatch<SetStateAction<Record<string, boolean>>>;
}) {
  const expectations = companyExpectations[company];
  const completed = expectations.filter((item) => checked[`${company}:${item}`]);
  const score = completed.length
    ? Math.round((completed.length / expectations.length) * 100)
    : null;
  const missing = expectations.filter((item) => !checked[`${company}:${item}`]);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">Company readiness score</p>
          <h2 className="mt-2 text-2xl font-black">Prepared for this interview style?</h2>
          <label className="mt-5 block text-sm font-bold text-slate-700">
            Target company
            <select value={company} onChange={(event) => setCompany(event.target.value as CompanyName)} className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-bold">
              {Object.keys(companyExpectations).map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <div className="mt-5 rounded-lg bg-slate-950 p-5 text-white">
            <p className="text-sm font-bold text-teal-100">Self-check readiness</p>
            <p className="mt-1 text-5xl font-black">{score === null ? "Not assessed" : `${score}/100`}</p>
            <p className="mt-2 text-sm leading-6 text-white/65">
              {score === null
                ? "Mark an expectation only after you can defend it with an answer."
                : score >= 80
                  ? "Core expectations covered. Use a full mock to test depth."
                  : score >= 60
                    ? "Partly prepared. Close the missing expectations before the interview."
                    : "Important company-style expectations are still uncovered."}
            </p>
          </div>
        </div>
        <div>
          <p className="font-black text-slate-950">Mark only what you can defend with an answer</p>
          <div className="mt-3 grid gap-3">
            {expectations.map((item) => {
              const key = `${company}:${item}`;
              return (
                <label key={item} className="flex items-start gap-3 rounded-lg border border-slate-200 p-4 text-sm font-bold text-slate-700">
                  <input type="checkbox" checked={Boolean(checked[key])} onChange={(event) => setChecked((current) => ({ ...current, [key]: event.target.checked }))} className="mt-0.5 h-4 w-4 accent-emerald-600" />
                  {item}
                </label>
              );
            })}
          </div>
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-black text-amber-950">
              {score === null ? "What to assess" : "Why the score is not higher"}
            </p>
            <p className="mt-2 text-sm leading-6 text-amber-900">
              {missing.length ? missing.join("; ") : "No unchecked expectations. Validate them under timed follow-ups in a mock interview."}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

function ShareableReport({
  company,
  score,
  studentName
}: {
  company: CompanyName;
  score: number | null;
  studentName: string;
}) {
  const [student, setStudent] = useDashboardValue("reportStudentName", studentName);
  const [strengths, setStrengths] = useDashboardValue(
    "reportStrengths",
    "Add the strongest skills you can support with interview evidence"
  );
  const [focus, setFocus] = useDashboardValue(
    "reportFocus",
    "Add the next topics or answer gaps you plan to practise"
  );
  const [shareStatus, setShareStatus] = useState("");
  const scoreLabel = score === null ? "Not assessed" : `${score}/100`;
  const reportText = `${student || "Student"} - ${company} self-check summary\nScore: ${scoreLabel}\nStrengths: ${strengths}\nFocus next: ${focus}\nPrepared with PrepSetu.`;

  async function shareReport() {
    if (score === null) {
      setShareStatus("Complete at least one readiness check before sharing.");
      return;
    }

    try {
      if (navigator.share) {
        await navigator.share({ title: `${company} readiness summary`, text: reportText });
        setShareStatus("Report shared.");
      } else {
        await navigator.clipboard.writeText(reportText);
        setShareStatus("Report copied.");
      }
    } catch {
      setShareStatus("Sharing was cancelled.");
    }
  }

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <Share2 className="mt-1 text-emerald-700" size={22} aria-hidden="true" />
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">Shareable report</p>
          <h2 className="mt-1 text-2xl font-black">A concise update for students, mentors and coordinators</h2>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="grid gap-4 print:hidden">
          <Field label="Student name" value={student} onChange={setStudent} autoComplete="name" />
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-500">Report source</p>
            <p className="mt-1 font-black text-slate-950">{company} · {scoreLabel} self-check</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              This score is linked to the readiness checklist above and cannot be edited separately.
            </p>
          </div>
          <Field label="Strengths" value={strengths} onChange={setStrengths} multiline />
          <Field label="Focus next" value={focus} onChange={setFocus} multiline />
        </div>
        <div className="rounded-lg bg-slate-950 p-6 text-white">
          <p className="text-sm font-black uppercase text-teal-100">Placement readiness summary</p>
          <h3 className="mt-2 text-3xl font-black">{student || "Student"} - {company}</h3>
          <p className="mt-5 text-5xl font-black">{scoreLabel}</p>
          <div className="mt-6 grid gap-4 text-sm leading-7">
            <div><p className="font-black text-teal-100">Strengths</p><p className="text-white/75">{strengths}</p></div>
            <div><p className="font-black text-amber-200">Focus next</p><p className="text-white/75">{focus}</p></div>
          </div>
          <p className="mt-6 text-xs leading-5 text-white/50">Practice readiness summary. Not an employer hiring decision.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row print:hidden">
            <button type="button" onClick={() => void shareReport()} disabled={score === null} className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-black text-slate-950 disabled:cursor-not-allowed disabled:opacity-50">
              <Share2 size={17} aria-hidden="true" /> Share report
            </button>
            <button type="button" onClick={() => window.print()} disabled={score === null} className="lift-button h-11 rounded-lg border border-white/30 px-4 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-50">
              Print / save PDF
            </button>
          </div>
          {shareStatus ? <p className="mt-3 text-sm font-bold text-teal-100 print:hidden" role="status" aria-live="polite">{shareStatus}</p> : null}
        </div>
      </div>
    </article>
  );
}

function SectionHeader({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <header className="max-w-3xl">
      <p className="text-sm font-black uppercase text-emerald-700">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-black sm:text-4xl">{title}</h2>
      <p className="mt-3 text-base leading-7 text-slate-600">{body}</p>
    </header>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  autoComplete
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-slate-700">{label}</label>
      {multiline ? (
        <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} rows={3} className="mt-2 w-full resize-y rounded-lg border border-slate-300 p-3 font-normal leading-6" />
      ) : (
        <input id={id} value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" />
      )}
    </div>
  );
}

function AnswerEditor({ label, value, onChange, score }: { label: string; value: string; onChange: (value: string) => void; score: number | null }) {
  const id = useId();
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-black text-slate-950">{label}</label>
        {score !== null ? <span className="rounded-lg bg-slate-950 px-3 py-1 text-sm font-black text-white">{score}/100</span> : null}
      </div>
      <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} rows={8} className="mt-3 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm leading-6" placeholder="Write the answer exactly as you would say it..." />
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid min-h-48 content-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <FileText className="mx-auto text-slate-400" size={24} aria-hidden="true" />
      <h3 className="mt-3 text-lg font-black">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{body}</p>
    </div>
  );
}

function Output({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-sm font-black text-emerald-800">{title}</p>
      <p className="mt-2 text-sm leading-7 text-slate-800">{body}</p>
    </div>
  );
}

function QuestionList({ title, questions }: { title: string; questions: string[] }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="font-black text-slate-950">{title}</p>
      <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-700">
        {questions.map((question) => <li key={question}>{question}</li>)}
      </ol>
    </div>
  );
}

function parseResumeBullets(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter((line) => line.length > 4);
}

function buildResumeQuestions(bullet: string) {
  const lower = bullet.toLowerCase();
  const questions: string[] = [];
  if (/\d|%|users|requests|latency|revenue/.test(lower)) {
    questions.push("What was the baseline, how was this result measured, and what evidence would verify the number?");
  }
  if (/built|developed|implemented|designed|created/.test(lower)) {
    questions.push("Walk me through the architecture and name the component you personally implemented end to end.");
  }
  if (/reduced|improved|optimised|optimized|increased/.test(lower)) {
    questions.push("Which change caused the improvement, what alternatives did you test, and what trade-off did you accept?");
  }
  if (/led|managed|team|collaborated|coordinated/.test(lower)) {
    questions.push("Describe one disagreement in this work, your decision, and how the team outcome changed.");
  }
  if (/react|node|java|python|sql|api|database|cloud|aws|cache/.test(lower)) {
    questions.push("Why was this technology appropriate here, and in what situation would you replace it?");
  }
  questions.push("What failed or surprised you, and what would you change if you rebuilt this today?");
  questions.push("Which exact part was yours, and what could a teammate say to confirm that ownership?");
  return Array.from(new Set(questions)).slice(0, 3);
}

function scoreAnswer(value: string) {
  if (!value.trim()) return 0;
  const words = value.trim().split(/\s+/).length;
  const lower = value.toLowerCase();
  let score = Math.min(30, words);
  if (/\b(i|my)\b/.test(lower)) score += 10;
  if (/\b(because|therefore|so that|trade-off|tradeoff)\b/.test(lower)) score += 15;
  if (/\b(for example|such as|specifically|when)\b/.test(lower)) score += 15;
  if (/\b(result|improved|reduced|increased|learned|outcome)\b/.test(lower)) score += 15;
  if (/\d|%/.test(value)) score += 15;
  return Math.min(100, score);
}

function splitItems(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 5);
}

function getDaysLeft(value: string) {
  if (!value) return null;
  const target = new Date(`${value}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function toDateKey(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatCountdown(daysLeft: number | null) {
  if (daysLeft === null) return "Add your date";
  if (daysLeft < 0) return "Interview date passed";
  if (daysLeft === 0) return "Interview today";
  if (daysLeft === 1) return "1 day left";
  return `${daysLeft} days left`;
}

function countdownHeadline(company: CompanyName, daysLeft: number | null) {
  if (daysLeft === null) return `Prepare for ${company}.`;
  if (daysLeft < 0) return `Update your ${company} interview date.`;
  if (daysLeft === 0) return `${company} interview today.`;
  if (daysLeft === 1) return `${company} interview tomorrow.`;
  return `${company} interview in ${daysLeft} days.`;
}

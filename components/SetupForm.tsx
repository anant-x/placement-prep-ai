"use client";

import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Code2,
  FileText,
  GraduationCap,
  Languages,
  Layers3,
  Lightbulb,
  Mic,
  ShieldCheck,
  Target,
  Timer
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, ReactNode, useMemo, useState } from "react";
import type {
  CompanyType,
  InterviewDifficulty,
  InterviewLevel,
  InterviewRound,
  InterviewSetup,
  PracticeMode,
  QuestionCount,
  StudentProfile,
  TargetCompany,
  TargetRole,
  Track
} from "@/lib/types";
import {
  COMPANY_TYPE_LABELS,
  INTERVIEW_LEVEL_LABELS,
  INTERVIEW_ROUND_LABELS,
  PRACTICE_MODE_LABELS,
  TARGET_COMPANY_LABELS,
  TARGET_ROLE_LABELS,
  WEAK_TOPIC_OPTIONS
} from "@/lib/types";

const storageKey = "placement-prep-ai:setup";

const targetRoles = Object.keys(TARGET_ROLE_LABELS) as TargetRole[];
const practiceModes = Object.keys(PRACTICE_MODE_LABELS) as PracticeMode[];
const interviewRounds = Object.keys(INTERVIEW_ROUND_LABELS) as InterviewRound[];
const companyTypes = Object.keys(COMPANY_TYPE_LABELS) as CompanyType[];
const interviewLevels = Object.keys(INTERVIEW_LEVEL_LABELS) as InterviewLevel[];
const targetCompanies = Object.keys(TARGET_COMPANY_LABELS) as TargetCompany[];
const quickTargetCompanies = targetCompanies.filter(
  (company) => company !== "custom"
) as TargetCompany[];

const setupSteps = [
  { title: "Target", detail: "Role, company, date" },
  { title: "Interview", detail: "Mode, round, topics" },
  { title: "Personalise", detail: "Resume, project, JD" },
  { title: "Device", detail: "Mic and privacy check" },
  { title: "Start", detail: "Review and consent" }
] as const;

const programmingLanguages = [
  "Java",
  "Python",
  "C++",
  "JavaScript",
  "TypeScript",
  "Go",
  "Other"
];

const preferredLanguages = ["English", "Hinglish", "Hindi + English support"];

const collegeYearOptions = [
  "First year",
  "Second year",
  "Third year",
  "Final year",
  "Graduated fresher"
];

const experienceOptions = [
  "Fresher",
  "Internship experience",
  "Project-only experience",
  "0-1 year experience"
];

const ctcOptions = [
  "Not sure yet",
  "3-6 LPA",
  "6-10 LPA",
  "10-20 LPA",
  "20+ LPA"
];

const questionOptions: Array<{
  value: QuestionCount;
  label: string;
  note: string;
}> = [
  { value: 3, label: "3", note: "Quick practice" },
  { value: 5, label: "5", note: "Standard practice" },
  { value: 10, label: "10", note: "Full simulation" }
];

const profileDefaults: StudentProfile = {
  resumeFileName: "",
  resumeText: "",
  jobDescription: "",
  targetCompany: "tcs",
  customCompanyName: "",
  strongestSubjects: "",
  weakTopics: ["DBMS", "Projects"],
  finalYearProject: "",
  programmingLanguage: "Java",
  internshipExperience: "",
  collegeYear: "Final year",
  experienceLevel: "Fresher",
  targetCtcRange: "3-6 LPA",
  interviewDate: "",
  preferredLanguage: "English"
};

type MicStatus = "idle" | "checking" | "granted" | "denied" | "unsupported";

export function SetupForm() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRole, setTargetRole] = useState<TargetRole>("software-developer");
  const [practiceMode, setPracticeMode] =
    useState<PracticeMode>("guided-practice");
  const [interviewRound, setInterviewRound] =
    useState<InterviewRound>("full-mock");
  const [companyType, setCompanyType] = useState<CompanyType>("service");
  const [difficultyLevel, setDifficultyLevel] =
    useState<InterviewLevel>("intermediate");
  const [questionCount, setQuestionCount] = useState<QuestionCount>(5);
  const [focusTopics, setFocusTopics] = useState<string[]>([
    "DSA",
    "DBMS",
    "Projects"
  ]);
  const [profile, setProfile] = useState<StudentProfile>(profileDefaults);
  const [micStatus, setMicStatus] = useState<MicStatus>("idle");
  const [processingConsent, setProcessingConsent] = useState(false);

  const estimatedMinutes = useMemo(
    () => estimateDuration(questionCount, interviewRound, practiceMode),
    [questionCount, interviewRound, practiceMode]
  );

  const currentStep = setupSteps[stepIndex];
  const isLastStep = stepIndex === setupSteps.length - 1;
  const canStart = processingConsent;
  const showCustomCompany = profile.targetCompany === "custom";

  function startInterview() {
    if (!canStart) {
      return;
    }

    const finalProfile: StudentProfile = {
      ...profile,
      consentToProcess: processingConsent,
      allowRecordingStorage: false,
      marketingConsent: false,
      deviceCheckCompleted: micStatus === "granted"
    };

    const setup: InterviewSetup = {
      targetRole,
      branch: "cse-it",
      practiceMode,
      interviewRound,
      companyType,
      difficultyLevel,
      focusTopics,
      estimatedMinutes,
      profile: finalProfile,
      track: deriveTrack(interviewRound, focusTopics),
      difficulty: deriveBankDifficulty(companyType),
      questionCount
    };

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(storageKey, JSON.stringify(setup));
    }

    router.push("/interview");
  }

  function startQuickInterview() {
    if (!processingConsent) {
      return;
    }

    const targetCompany =
      profile.targetCompany && profile.targetCompany !== "custom"
        ? profile.targetCompany
        : "tcs";
    const quickCompanyType = deriveQuickCompanyType(targetCompany);
    const quickPracticeMode: PracticeMode = "quick-practice";
    const quickInterviewRound: InterviewRound = "technical";
    const quickDifficultyLevel: InterviewLevel = "intermediate";
    const quickQuestionCount: QuestionCount = 3;
    const quickFocusTopics = ["DSA", "DBMS", "Projects"];
    const quickEstimatedMinutes = estimateDuration(
      quickQuestionCount,
      quickInterviewRound,
      quickPracticeMode
    );
    const quickProfile: StudentProfile = {
      ...profileDefaults,
      targetCompany,
      consentToProcess: true,
      allowRecordingStorage: false,
      marketingConsent: false,
      deviceCheckCompleted: false
    };
    const setup: InterviewSetup = {
      targetRole,
      branch: "cse-it",
      practiceMode: quickPracticeMode,
      interviewRound: quickInterviewRound,
      companyType: quickCompanyType,
      difficultyLevel: quickDifficultyLevel,
      focusTopics: quickFocusTopics,
      estimatedMinutes: quickEstimatedMinutes,
      profile: quickProfile,
      track: deriveTrack(quickInterviewRound, quickFocusTopics),
      difficulty: deriveBankDifficulty(quickCompanyType),
      questionCount: quickQuestionCount
    };

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(storageKey, JSON.stringify(setup));
    }

    router.push("/interview");
  }

  function goForward() {
    if (isLastStep) {
      startInterview();
      return;
    }

    setStepIndex((current) => Math.min(current + 1, setupSteps.length - 1));
  }

  function goBack() {
    setStepIndex((current) => Math.max(current - 1, 0));
  }

  async function runMicCheck() {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicStatus("unsupported");
      return;
    }

    setMicStatus("checking");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicStatus("granted");
    } catch {
      setMicStatus("denied");
    }
  }

  function toggleTopic(topic: string) {
    setFocusTopics((current) => {
      if (current.includes(topic)) {
        const next = current.filter((item) => item !== topic);
        return next.length > 0 ? next : [topic];
      }
      return [...current, topic];
    });
  }

  function toggleWeakTopic(topic: string) {
    setProfile((current) => {
      const weakTopics = current.weakTopics || [];
      const next = weakTopics.includes(topic)
        ? weakTopics.filter((item) => item !== topic)
        : [...weakTopics, topic];
      return { ...current, weakTopics: next };
    });
  }

  function updateProfile(field: keyof StudentProfile, value: string) {
    setProfile((current) => ({
      ...current,
      [field]: value
    }));
  }

  function handleResumeFile(event: ChangeEvent<HTMLInputElement>) {
    updateProfile("resumeFileName", event.target.files?.[0]?.name || "");
  }

  return (
    <div className="grid gap-6">
      <QuickStartPanel
        targetRole={targetRole}
        setTargetRole={setTargetRole}
        targetCompany={
          profile.targetCompany && profile.targetCompany !== "custom"
            ? profile.targetCompany
            : "tcs"
        }
        setTargetCompany={(value) => updateProfile("targetCompany", value)}
        processingConsent={processingConsent}
        setProcessingConsent={setProcessingConsent}
        onStart={startQuickInterview}
      />

      <details className="rounded-lg border border-slate-200 bg-white">
        <summary className="cursor-pointer list-none px-4 py-4 text-sm font-black uppercase text-slate-700 sm:px-5">
          Advanced setup
          <span className="ml-2 normal-case text-slate-500">
            choose round, difficulty, topics, resume context and device checks
          </span>
        </summary>
        <div className="grid gap-6 border-t border-slate-200 p-4 sm:p-5">
      <nav aria-label="Setup progress">
        <ol className="grid gap-2 md:grid-cols-5">
          {setupSteps.map((step, index) => {
            const selected = index === stepIndex;
            const complete = index < stepIndex;

            return (
              <li key={step.title}>
                <button
                  type="button"
                  onClick={() => setStepIndex(index)}
                  className={`flex min-h-20 w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition ${
                    selected
                      ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                      : complete
                        ? "border-slate-300 bg-white text-slate-800"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-md text-sm font-black ${
                      selected || complete
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {complete ? <CheckCircle2 size={17} /> : index + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-black">{step.title}</span>
                    <span className="mt-0.5 block text-xs">{step.detail}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase text-emerald-700">
              Step {stepIndex + 1} of {setupSteps.length}
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-950">
              {currentStep.title}
            </h2>
          </div>
          <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 text-sm font-bold text-amber-900">
            <Timer aria-hidden="true" size={17} />
            About {estimatedMinutes} min
          </span>
        </div>

        {stepIndex === 0 ? (
          <TargetStep
            targetRole={targetRole}
            setTargetRole={setTargetRole}
            companyType={companyType}
            setCompanyType={setCompanyType}
            profile={profile}
            updateProfile={updateProfile}
            showCustomCompany={showCustomCompany}
          />
        ) : null}

        {stepIndex === 1 ? (
          <InterviewStep
            practiceMode={practiceMode}
            setPracticeMode={setPracticeMode}
            interviewRound={interviewRound}
            setInterviewRound={setInterviewRound}
            difficultyLevel={difficultyLevel}
            setDifficultyLevel={setDifficultyLevel}
            questionCount={questionCount}
            setQuestionCount={setQuestionCount}
            focusTopics={focusTopics}
            toggleTopic={toggleTopic}
          />
        ) : null}

        {stepIndex === 2 ? (
          <PersonalisationStep
            profile={profile}
            updateProfile={updateProfile}
            handleResumeFile={handleResumeFile}
            toggleWeakTopic={toggleWeakTopic}
          />
        ) : null}

        {stepIndex === 3 ? (
          <DeviceStep micStatus={micStatus} runMicCheck={runMicCheck} />
        ) : null}

        {stepIndex === 4 ? (
          <StartStep
            targetRole={targetRole}
            practiceMode={practiceMode}
            interviewRound={interviewRound}
            companyType={companyType}
            difficultyLevel={difficultyLevel}
            questionCount={questionCount}
            focusTopics={focusTopics}
            estimatedMinutes={estimatedMinutes}
            profile={profile}
            processingConsent={processingConsent}
            setProcessingConsent={setProcessingConsent}
          />
        ) : null}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={stepIndex === 0}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ArrowLeft aria-hidden="true" size={17} />
          Previous
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={isLastStep && !canStart}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLastStep ? "Start Mock Interview" : "Continue"}
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
        </div>
      </details>
    </div>
  );
}

function QuickStartPanel({
  targetRole,
  setTargetRole,
  targetCompany,
  setTargetCompany,
  processingConsent,
  setProcessingConsent,
  onStart
}: {
  targetRole: TargetRole;
  setTargetRole: (value: TargetRole) => void;
  targetCompany: TargetCompany;
  setTargetCompany: (value: TargetCompany) => void;
  processingConsent: boolean;
  setProcessingConsent: (value: boolean) => void;
  onStart: () => void;
}) {
  return (
    <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black uppercase text-emerald-700">
            Quick Start
          </p>
          <h2 className="mt-1 text-2xl font-black text-slate-950">
            Start a 3-question mock with sensible defaults.
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Pick role and target company. PrepSetu uses a guided technical
            interview, intermediate difficulty and common placement topics.
          </p>
        </div>
        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
          <SelectField
            id="quickTargetRole"
            label="Target role"
            value={targetRole}
            onChange={(value) => setTargetRole(value as TargetRole)}
            options={targetRoles.map((value) => ({
              value,
              label: TARGET_ROLE_LABELS[value]
            }))}
          />
          <SelectField
            id="quickTargetCompany"
            label="Target company"
            value={targetCompany}
            onChange={(value) => setTargetCompany(value as TargetCompany)}
            options={quickTargetCompanies.map((value) => ({
              value,
              label: TARGET_COMPANY_LABELS[value]
            }))}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
        <CheckboxRow
          checked={processingConsent}
          onChange={setProcessingConsent}
          label="I agree that my setup details and interview answers may be processed to generate questions, scores and feedback."
          required
        />
        <button
          type="button"
          onClick={onStart}
          disabled={!processingConsent}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45 lg:w-auto"
        >
          Start Quick Mock
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </section>
  );
}

function TargetStep({
  targetRole,
  setTargetRole,
  companyType,
  setCompanyType,
  profile,
  updateProfile,
  showCustomCompany
}: {
  targetRole: TargetRole;
  setTargetRole: (value: TargetRole) => void;
  companyType: CompanyType;
  setCompanyType: (value: CompanyType) => void;
  profile: StudentProfile;
  updateProfile: (field: keyof StudentProfile, value: string) => void;
  showCustomCompany: boolean;
}) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          id="targetRole"
          label="Target role"
          value={targetRole}
          onChange={(value) => setTargetRole(value as TargetRole)}
          options={targetRoles.map((value) => ({
            value,
            label: TARGET_ROLE_LABELS[value]
          }))}
        />
        <SelectField
          id="targetCompany"
          label="Target company"
          value={profile.targetCompany || "tcs"}
          onChange={(value) =>
            updateProfile("targetCompany", value as TargetCompany)
          }
          options={targetCompanies.map((value) => ({
            value,
            label: TARGET_COMPANY_LABELS[value]
          }))}
          hint="Practice simulations use public placement patterns, not employer-provided question banks."
        />
        {showCustomCompany ? (
          <TextField
            id="customCompanyName"
            label="Custom company name"
            value={profile.customCompanyName || ""}
            onChange={(value) => updateProfile("customCompanyName", value)}
            placeholder="Company name"
          />
        ) : null}
      </div>

      <SegmentedCards
        label="Company style"
        columns="lg:grid-cols-5"
        items={companyTypes.map((value) => ({
          value,
          label: COMPANY_TYPE_LABELS[value],
          icon: companyTypeIcon(value)
        }))}
        selectedValue={companyType}
        onSelect={(value) => setCompanyType(value as CompanyType)}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          id="collegeYear"
          label="College year"
          value={profile.collegeYear || "Final year"}
          onChange={(value) => updateProfile("collegeYear", value)}
          options={collegeYearOptions.map((value) => ({ value, label: value }))}
        />
        <SelectField
          id="experienceLevel"
          label="Experience level"
          value={profile.experienceLevel || "Fresher"}
          onChange={(value) => updateProfile("experienceLevel", value)}
          options={experienceOptions.map((value) => ({ value, label: value }))}
        />
        <SelectField
          id="targetCtcRange"
          label="Target CTC range"
          value={profile.targetCtcRange || "Not sure yet"}
          onChange={(value) => updateProfile("targetCtcRange", value)}
          options={ctcOptions.map((value) => ({ value, label: value }))}
        />
        <DateField
          id="interviewDate"
          label="Interview date"
          value={profile.interviewDate || ""}
          onChange={(value) => updateProfile("interviewDate", value)}
        />
      </div>
    </div>
  );
}

function InterviewStep({
  practiceMode,
  setPracticeMode,
  interviewRound,
  setInterviewRound,
  difficultyLevel,
  setDifficultyLevel,
  questionCount,
  setQuestionCount,
  focusTopics,
  toggleTopic
}: {
  practiceMode: PracticeMode;
  setPracticeMode: (value: PracticeMode) => void;
  interviewRound: InterviewRound;
  setInterviewRound: (value: InterviewRound) => void;
  difficultyLevel: InterviewLevel;
  setDifficultyLevel: (value: InterviewLevel) => void;
  questionCount: QuestionCount;
  setQuestionCount: (value: QuestionCount) => void;
  focusTopics: string[];
  toggleTopic: (topic: string) => void;
}) {
  return (
    <div className="grid gap-6">
      <SegmentedCards
        label="Interview mode"
        columns="lg:grid-cols-5"
        items={practiceModes.map((value) => ({
          value,
          label: PRACTICE_MODE_LABELS[value],
          icon: practiceModeIcon(value)
        }))}
        selectedValue={practiceMode}
        onSelect={(value) => setPracticeMode(value as PracticeMode)}
      />

      <SegmentedCards
        label="Interview round"
        columns="lg:grid-cols-4"
        items={interviewRounds.map((value) => ({
          value,
          label: INTERVIEW_ROUND_LABELS[value],
          icon: roundIcon(value)
        }))}
        selectedValue={interviewRound}
        onSelect={(value) => setInterviewRound(value as InterviewRound)}
      />

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <SegmentedCards
          label="Difficulty"
          columns="sm:grid-cols-3"
          items={interviewLevels.map((value) => ({
            value,
            label: INTERVIEW_LEVEL_LABELS[value],
            icon: <GraduationCap size={18} />
          }))}
          selectedValue={difficultyLevel}
          onSelect={(value) => setDifficultyLevel(value as InterviewLevel)}
        />

        <fieldset>
          <legend className="mb-3 text-sm font-black uppercase text-slate-600">
            Number of questions
          </legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {questionOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setQuestionCount(option.value)}
                className={`min-h-20 rounded-lg border p-4 text-left transition ${
                  questionCount === option.value
                    ? "border-amber-500 bg-amber-50 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-400"
                }`}
              >
                <span className="block text-xl font-black text-slate-950">
                  {option.label}
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  {option.note}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <TopicPicker
        label="Focus topics"
        selectedTopics={focusTopics}
        onToggle={toggleTopic}
        selectedClass="border-emerald-600 bg-emerald-50 text-emerald-900"
      />
    </div>
  );
}

function PersonalisationStep({
  profile,
  updateProfile,
  handleResumeFile,
  toggleWeakTopic
}: {
  profile: StudentProfile;
  updateProfile: (field: keyof StudentProfile, value: string) => void;
  handleResumeFile: (event: ChangeEvent<HTMLInputElement>) => void;
  toggleWeakTopic: (topic: string) => void;
}) {
  return (
    <div className="grid gap-6">
      <div>
        <label
          htmlFor="resume"
          className="mb-2 block text-sm font-bold text-slate-700"
        >
          Upload resume
        </label>
        <input
          id="resume"
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleResumeFile}
          className="block w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
        />
        {profile.resumeFileName ? (
          <p className="mt-2 text-sm text-slate-600">
            Selected: {profile.resumeFileName}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          id="preferredLanguage"
          label="Preferred interview language"
          value={profile.preferredLanguage || "English"}
          onChange={(value) => updateProfile("preferredLanguage", value)}
          options={preferredLanguages.map((value) => ({ value, label: value }))}
          icon={<Languages size={17} />}
        />
        <SelectField
          id="programmingLanguage"
          label="Preferred programming language"
          value={profile.programmingLanguage || ""}
          onChange={(value) => updateProfile("programmingLanguage", value)}
          options={[
            { value: "", label: "Select language" },
            ...programmingLanguages.map((lang) => ({
              value: lang,
              label: lang
            }))
          ]}
          icon={<Code2 size={17} />}
        />
        <TextField
          id="strongestSubjects"
          label="Strongest subjects"
          value={profile.strongestSubjects || ""}
          onChange={(value) => updateProfile("strongestSubjects", value)}
          placeholder="OOP, SQL, React, Java..."
        />
        <TextField
          id="internshipExperience"
          label="Internship experience"
          value={profile.internshipExperience || ""}
          onChange={(value) => updateProfile("internshipExperience", value)}
          placeholder="Company, role, stack, project..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextAreaField
          id="jobDescription"
          label="Paste job description"
          value={profile.jobDescription || ""}
          onChange={(value) => updateProfile("jobDescription", value)}
          placeholder="Paste role requirements or job posting..."
        />
        <TextAreaField
          id="finalYearProject"
          label="Enter final-year project"
          value={profile.finalYearProject || ""}
          onChange={(value) => updateProfile("finalYearProject", value)}
          placeholder="What you built, your role, tech used, outcome..."
        />
      </div>

      <TopicPicker
        label="Weak topics"
        selectedTopics={profile.weakTopics || []}
        onToggle={toggleWeakTopic}
        selectedClass="border-amber-500 bg-amber-50 text-amber-950"
      />
    </div>
  );
}

function DeviceStep({
  micStatus,
  runMicCheck
}: {
  micStatus: MicStatus;
  runMicCheck: () => void;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <article className="rounded-lg border border-slate-200 bg-slate-50 p-5">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-white">
          <Mic aria-hidden="true" size={21} />
        </span>
        <h3 className="mt-5 text-xl font-black text-slate-950">
          Microphone readiness
        </h3>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Text answers work today. Run the check if you want to confirm browser
          microphone access before using voice-to-text answers.
        </p>
        <button
          type="button"
          onClick={runMicCheck}
          disabled={micStatus === "checking"}
          className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Mic aria-hidden="true" size={17} />
          {micStatus === "checking" ? "Checking..." : "Test microphone"}
        </button>
        <p className="mt-3 text-sm font-semibold text-slate-700">
          {micStatusMessage(micStatus)}
        </p>
      </article>

      <article className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-700 text-white">
          <ShieldCheck aria-hidden="true" size={21} />
        </span>
        <h3 className="mt-5 text-xl font-black text-slate-950">
          Consent before sensitive data
        </h3>
        <ul className="mt-3 space-y-3 text-sm leading-7 text-slate-700">
          <li>Resume text, answers and setup details are used for feedback.</li>
          <li>Setup details stay in this browser session during the active interview.</li>
          <li>AI feedback is educational practice, not a hiring guarantee.</li>
          <li>Company simulations are based on public patterns and student prep needs.</li>
        </ul>
      </article>
    </div>
  );
}

function StartStep({
  targetRole,
  practiceMode,
  interviewRound,
  companyType,
  difficultyLevel,
  questionCount,
  focusTopics,
  estimatedMinutes,
  profile,
  processingConsent,
  setProcessingConsent,
}: {
  targetRole: TargetRole;
  practiceMode: PracticeMode;
  interviewRound: InterviewRound;
  companyType: CompanyType;
  difficultyLevel: InterviewLevel;
  questionCount: QuestionCount;
  focusTopics: string[];
  estimatedMinutes: number;
  profile: StudentProfile;
  processingConsent: boolean;
  setProcessingConsent: (value: boolean) => void;
}) {
  const company =
    profile.targetCompany === "custom"
      ? profile.customCompanyName || "Custom company"
      : profile.targetCompany
        ? TARGET_COMPANY_LABELS[profile.targetCompany]
        : "Not selected";

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 md:grid-cols-2">
        <SummaryRow label="Target role" value={TARGET_ROLE_LABELS[targetRole]} />
        <SummaryRow label="Company" value={company} />
        <SummaryRow label="Mode" value={PRACTICE_MODE_LABELS[practiceMode]} />
        <SummaryRow label="Round" value={INTERVIEW_ROUND_LABELS[interviewRound]} />
        <SummaryRow label="Company style" value={COMPANY_TYPE_LABELS[companyType]} />
        <SummaryRow label="Difficulty" value={INTERVIEW_LEVEL_LABELS[difficultyLevel]} />
        <SummaryRow label="Questions" value={`${questionCount}`} />
        <SummaryRow label="Duration" value={`${estimatedMinutes} minutes`} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-black text-slate-950">Focus topics</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {focusTopics.map((topic) => (
            <span
              key={topic}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-700"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-3">
        <CheckboxRow
          checked={processingConsent}
          onChange={setProcessingConsent}
          label="I agree that my setup details, interview answers and uploaded resume text may be processed to generate questions, scores and feedback."
          required
        />
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">
          Voice input is converted to editable text by supported browsers. PrepSetu
          does not upload or retain a playable audio recording in this version.
        </p>
      </div>

      {!processingConsent ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Consent is required before starting because the interview evaluates
          personal answers and optional resume information.
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  hint,
  icon
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700"
      >
        {icon ? <span className="text-slate-500">{icon}</span> : null}
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 shadow-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p> : null}
    </div>
  );
}

function SegmentedCards({
  label,
  items,
  selectedValue,
  onSelect,
  columns
}: {
  label: string;
  items: Array<{ value: string; label: string; icon: ReactNode }>;
  selectedValue: string;
  onSelect: (value: string) => void;
  columns: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-black uppercase text-slate-600">
        {label}
      </legend>
      <div className={`grid gap-3 ${columns}`}>
        {items.map((item) => {
          const selected = selectedValue === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelect(item.value)}
              className={`min-h-20 rounded-lg border p-4 text-left transition ${
                selected
                  ? "border-blue-600 bg-blue-50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-400"
              }`}
              aria-pressed={selected}
            >
              <span className="mb-2 grid h-8 w-8 place-items-center rounded-md bg-slate-950 text-white">
                {item.icon}
              </span>
              <span className="block text-sm font-bold leading-5 text-slate-950">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TopicPicker({
  label,
  selectedTopics,
  onToggle,
  selectedClass
}: {
  label: string;
  selectedTopics: string[];
  onToggle: (topic: string) => void;
  selectedClass: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-black uppercase text-slate-600">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {WEAK_TOPIC_OPTIONS.map((topic) => {
          const selected = selectedTopics.includes(topic);
          return (
            <button
              key={topic}
              type="button"
              onClick={() => onToggle(topic)}
              className={`min-h-10 rounded-lg border px-3 text-sm font-bold transition ${
                selected
                  ? selectedClass
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
              aria-pressed={selected}
            >
              {topic}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm"
      />
    </div>
  );
}

function DateField({
  id,
  label,
  value,
  onChange
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700"
      >
        <CalendarDays aria-hidden="true" size={17} className="text-slate-500" />
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm"
      />
    </div>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-28 w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm leading-6 text-slate-900 shadow-sm"
      />
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <span className="text-sm font-bold text-slate-500">{label}</span>
      <span className="text-right text-sm font-black text-slate-950">{value}</span>
    </div>
  );
}

function CheckboxRow({
  checked,
  onChange,
  label,
  required
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300"
        required={required}
      />
      <span>{label}</span>
    </label>
  );
}

function companyTypeIcon(value: CompanyType) {
  if (value === "core") {
    return <Layers3 size={18} />;
  }
  if (value === "company-specific") {
    return <Target size={18} />;
  }
  return <Building2 size={18} />;
}

function practiceModeIcon(value: PracticeMode) {
  if (value === "quick-practice") {
    return <Timer size={18} />;
  }
  if (value === "guided-practice") {
    return <Lightbulb size={18} />;
  }
  if (value === "real-interview") {
    return <Timer size={18} />;
  }
  if (value === "resume-based") {
    return <FileText size={18} />;
  }
  if (value === "company-specific") {
    return <Building2 size={18} />;
  }
  if (value === "weak-topic-practice") {
    return <Target size={18} />;
  }
  return <BrainCircuit size={18} />;
}

function roundIcon(value: InterviewRound) {
  if (value === "coding") {
    return <Code2 size={18} />;
  }
  if (value === "hr" || value === "managerial") {
    return <BriefcaseBusiness size={18} />;
  }
  if (value === "resume-projects") {
    return <FileText size={18} />;
  }
  if (value === "aptitude") {
    return <Timer size={18} />;
  }
  return <BrainCircuit size={18} />;
}

function micStatusMessage(status: MicStatus) {
  switch (status) {
    case "checking":
      return "Requesting microphone permission...";
    case "granted":
      return "Microphone permission works on this browser.";
    case "denied":
      return "Microphone permission was blocked. Text practice is still available.";
    case "unsupported":
      return "This browser does not expose microphone access.";
    default:
      return "No microphone check run yet.";
  }
}

function deriveBankDifficulty(companyType: CompanyType): InterviewDifficulty {
  return companyType === "service" ? "service" : "product";
}

function deriveQuickCompanyType(company: TargetCompany): CompanyType {
  return ["amazon", "microsoft", "flipkart"].includes(company)
    ? "product"
    : "service";
}

function deriveTrack(round: InterviewRound, topics: string[]): Track {
  if (round === "coding") {
    return "dsa";
  }
  if (
    round === "hr" ||
    round === "resume-projects" ||
    round === "managerial" ||
    topics.includes("HR Communication")
  ) {
    return "hr-behavioral";
  }
  if (
    [
      "oop",
      "dbms",
      "operating-systems",
      "computer-networks",
      "sql",
      "aptitude"
    ].includes(round)
  ) {
    return "cs-fundamentals";
  }
  if (topics.includes("DSA")) {
    return "dsa";
  }
  return "cs-fundamentals";
}

function estimateDuration(
  questionCount: QuestionCount,
  round: InterviewRound,
  practiceMode: PracticeMode
) {
  if (practiceMode === "quick-practice") {
    return 10;
  }
  if (practiceMode === "real-interview") {
    return questionCount * 5;
  }

  const minutesPerQuestion =
    round === "coding"
      ? 8
      : round === "hr" || round === "resume-projects" || round === "managerial"
        ? 5
        : 6;

  return questionCount * minutesPerQuestion;
}

import type { SessionLogEntry } from "@/lib/types";

export const INSTITUTION_CATEGORIES = [
  "DSA",
  "DBMS & SQL",
  "Operating Systems",
  "Computer Networks",
  "OOP",
  "Projects",
  "HR & Communication",
  "Other Technical"
] as const;

export type InstitutionCategory = (typeof INSTITUTION_CATEGORIES)[number];

export type InstitutionStudentInput = {
  userId: string | null;
  name: string | null;
  email: string;
  status: "invited" | "joined" | "removed";
  joinedAt: string | null;
  sessions: SessionLogEntry[];
};

export type InstitutionStudentSummary = {
  userId: string | null;
  name: string;
  email: string;
  status: InstitutionStudentInput["status"];
  joinedAt: string | null;
  latestScore: number | null;
  latestMockAt: string | null;
  mockCount: number;
  categoryScores: Partial<Record<InstitutionCategory, number>>;
};

export type InstitutionAggregate = {
  students: InstitutionStudentSummary[];
  onboardedCount: number;
  invitedCount: number;
  assessedCount: number;
  averageReadiness: number | null;
  categoryAverages: Array<{
    category: InstitutionCategory;
    average: number | null;
    studentCount: number;
  }>;
};

export function aggregateInstitutionStudents(
  inputs: InstitutionStudentInput[]
): InstitutionAggregate {
  const students = inputs.map(summarizeStudent);
  const assessed = students.filter((student) => student.latestScore !== null);

  return {
    students,
    onboardedCount: students.filter((student) => student.status === "joined" && student.userId).length,
    invitedCount: students.filter((student) => student.status === "invited").length,
    assessedCount: assessed.length,
    averageReadiness: assessed.length
      ? roundAverage(assessed.map((student) => student.latestScore as number))
      : null,
    categoryAverages: INSTITUTION_CATEGORIES.map((category) => {
      const scores = students.flatMap((student) => {
        const score = student.categoryScores[category];
        return score === undefined ? [] : [score];
      });
      return {
        category,
        average: scores.length ? roundAverage(scores) : null,
        studentCount: scores.length
      };
    })
  };
}

function summarizeStudent(input: InstitutionStudentInput): InstitutionStudentSummary {
  const sessions = [...input.sessions].sort(
    (left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp)
  );
  const categoryScores: Partial<Record<InstitutionCategory, number>> = {};

  for (const session of sessions) {
    for (const question of [...session.questionsAsked].reverse()) {
      const category = canonicalCategory(question.topic, question.text);
      if (categoryScores[category] === undefined && Number.isFinite(question.score)) {
        categoryScores[category] = normalizeScore(question.score);
      }
    }
  }

  const latest = sessions[0];
  return {
    userId: input.userId,
    name: input.name || input.email.split("@")[0] || "Student",
    email: input.email,
    status: input.status,
    joinedAt: input.joinedAt,
    latestScore: latest ? normalizeScore(latest.averageScore) : null,
    latestMockAt: latest?.timestamp || null,
    mockCount: sessions.length,
    categoryScores
  };
}

export function canonicalCategory(topic: string, question = ""): InstitutionCategory {
  const value = `${topic} ${question}`.toLowerCase();
  if (/\b(dsa|array|string|linked list|stack|queue|tree|graph|heap|hash|algorithm|complexity|dynamic programming|recursion)\b/.test(value)) return "DSA";
  if (/\b(dbms|database|sql|normalization|transaction|acid|join|index)\b/.test(value)) return "DBMS & SQL";
  if (/\b(operating system|\bos\b|process|thread|deadlock|paging|memory management|scheduling)\b/.test(value)) return "Operating Systems";
  if (/\b(network|tcp|udp|http|dns|osi|ip address|socket)\b/.test(value)) return "Computer Networks";
  if (/\b(oop|oops|object oriented|inheritance|polymorphism|encapsulation|abstraction)\b/.test(value)) return "OOP";
  if (/\b(project|internship|resume|architecture|system design|deployment)\b/.test(value)) return "Projects";
  if (/\b(hr|behavior|behaviour|communication|leadership|conflict|team|strength|weakness|introduce yourself|tell me about yourself)\b/.test(value)) return "HR & Communication";
  return "Other Technical";
}

function normalizeScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score <= 5 ? score * 20 : score)));
}

function roundAverage(scores: number[]) {
  return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length);
}

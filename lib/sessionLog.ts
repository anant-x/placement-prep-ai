import { randomUUID } from "crypto";
import { getStudentSession } from "@/lib/auth";
import { ensureDatabaseSchema, getSql } from "@/lib/database";
import type { QuestionResult, SessionLogEntry, SummarizeRequest } from "@/lib/types";

type SessionLogRow = {
  payload: SessionLogEntry;
};

export async function readSessionLogs(): Promise<SessionLogEntry[]> {
  try {
    await ensureDatabaseSchema();
    const rows = (await getSql().query(
      `SELECT payload
       FROM prepsetu_session_logs
       ORDER BY created_at DESC
       LIMIT 200`
    )) as SessionLogRow[];

    return rows.map((row) => row.payload).filter(isSessionLogEntry);
  } catch (error) {
    console.error("Failed to read session logs", error);
    return [];
  }
}

export async function readStudentSessionLogs(userId: string): Promise<SessionLogEntry[]> {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT payload
     FROM prepsetu_session_logs
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  )) as SessionLogRow[];

  return rows.map((row) => row.payload).filter(isSessionLogEntry);
}

export async function appendSessionLog(request: SummarizeRequest, averageScore: number) {
  try {
    await ensureDatabaseSchema();
    const session = await getStudentSession();
    const entry: SessionLogEntry = {
      id: request.sessionId || randomUUID(),
      timestamp: new Date().toISOString(),
      track: request.setup.track,
      difficulty: request.setup.difficulty,
      targetRole: request.setup.targetRole,
      branch: request.setup.branch,
      interviewRound: request.setup.interviewRound,
      companyType: request.setup.companyType,
      difficultyLevel: request.setup.difficultyLevel,
      focusTopics: request.setup.focusTopics,
      questionCount: request.results.length,
      averageScore,
      questionsAsked: request.results.map(toLoggedQuestion)
    };

    await getSql().query(
      `INSERT INTO prepsetu_session_logs (id, user_id, payload, created_at)
       VALUES ($1, $2, $3::jsonb, $4::timestamptz)
       ON CONFLICT (id) DO NOTHING`,
      [entry.id, session?.userId || null, JSON.stringify(entry), entry.timestamp]
    );
  } catch (error) {
    console.error("Failed to append session log", error);
  }
}

function toLoggedQuestion(result: QuestionResult): SessionLogEntry["questionsAsked"][number] {
  return {
    id: result.question.id,
    text: result.question.text,
    topic: result.question.topic,
    score: result.score,
    skipped: result.skipped,
    answer: result.answers?.filter(Boolean).join("\n\nFollow-up: ").slice(0, 8_000),
    timeSpentSeconds: result.timeSpentSeconds
  };
}

function isSessionLogEntry(value: unknown): value is SessionLogEntry {
  return Boolean(
    value &&
      typeof value === "object" &&
      "id" in value &&
      "timestamp" in value &&
      "questionsAsked" in value
  );
}

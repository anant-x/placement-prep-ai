import assert from "node:assert/strict";
import test from "node:test";
import { aggregateInstitutionStudents } from "../lib/institutionAggregation";
import type { SessionLogEntry } from "../lib/types";

function mock(id: string, timestamp: string, averageScore: number, questions: Array<[string, number]>): SessionLogEntry {
  return {
    id,
    timestamp,
    track: "cs-fundamentals",
    difficulty: "service",
    questionCount: questions.length,
    averageScore,
    questionsAsked: questions.map(([topic, score], index) => ({
      id: `${id}-${index}`,
      text: topic,
      topic,
      score,
      skipped: false
    }))
  };
}

test("institution readiness uses each student's latest completed mock", () => {
  const aggregate = aggregateInstitutionStudents([
    {
      userId: "one",
      name: "One",
      email: "one@example.com",
      status: "joined",
      joinedAt: null,
      sessions: [
        mock("old", "2026-01-01T00:00:00.000Z", 2, [["DBMS", 2]]),
        mock("new", "2026-02-01T00:00:00.000Z", 4, [["DBMS", 4]])
      ]
    },
    {
      userId: "two",
      name: "Two",
      email: "two@example.com",
      status: "joined",
      joinedAt: null,
      sessions: [mock("only", "2026-01-15T00:00:00.000Z", 3, [["DBMS", 3]])]
    }
  ]);
  assert.equal(aggregate.averageReadiness, 70);
});

test("category averages use one latest answer per student so frequent users do not skew", () => {
  const aggregate = aggregateInstitutionStudents([
    {
      userId: "frequent",
      name: "Frequent",
      email: "frequent@example.com",
      status: "joined",
      joinedAt: null,
      sessions: [
        mock("new", "2026-03-01T00:00:00.000Z", 4, [["DBMS normalization", 5]]),
        mock("old", "2026-01-01T00:00:00.000Z", 2, [["SQL joins", 1], ["Database indexes", 1]])
      ]
    },
    {
      userId: "single",
      name: "Single",
      email: "single@example.com",
      status: "joined",
      joinedAt: null,
      sessions: [mock("single", "2026-02-01T00:00:00.000Z", 3, [["SQL", 3]])]
    }
  ]);
  const dbms = aggregate.categoryAverages.find((item) => item.category === "DBMS & SQL");
  assert.deepEqual(dbms, { category: "DBMS & SQL", average: 80, studentCount: 2 });
});

/** Normalize the model's score before returning it to the interview UI. */
export function normalizeInterviewScore(
  value: unknown,
  fallback: number,
  wholeNumber = false
): number {
  const parsed = typeof value === "string" && value.trim() ? Number(value) : value;
  const score =
    typeof parsed === "number" && Number.isFinite(parsed) ? parsed : fallback;
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(5, score)) : 0;
  return wholeNumber ? Math.round(safeScore) : Number(safeScore.toFixed(1));
}

import type { Quiz } from "./types";

export function hasQuizAttemptsRemaining(
  quiz: Pick<Quiz, "multipleAttempts" | "howManyAttempts">,
  attemptCount: number,
) {
  const limit = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  return attemptCount < limit;
}

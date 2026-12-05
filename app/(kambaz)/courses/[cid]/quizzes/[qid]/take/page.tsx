"use client";

import Link from "next/link";
import { redirect, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../../../../account/AccountContext";
import { hasQuizAttemptsRemaining } from "../../attempts";
import { findCurrentQuizAttempt, findQuizById, submitQuizAttempt } from "../../client";
import { formatQuizDate } from "../../dates";
import QuizResults from "../../QuizResults";
import QuizTaker from "../../QuizTaker";
import type { Quiz, QuizAttempt } from "../../types";

export default function TakeQuizPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const quizPath = `/courses/${cid}/quizzes/${qid}`;

  if (currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN") {
    redirect(`${quizPath}/preview`);
  }
  if (currentUser?.role !== "STUDENT") redirect(quizPath);

  return <TakeQuiz key={`${cid}/${qid}/${currentUser._id}`} cid={cid} qid={qid} />;
}

function TakeQuiz({ cid, qid }: { cid: string; qid: string }) {
  const [loaded, setLoaded] = useState<{ quiz: Quiz; attemptCount: number } | null>();
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([findQuizById(qid), findCurrentQuizAttempt(qid)]).then(
      ([quiz, { attemptCount }]) => {
        if (active) setLoaded(quiz?.course === cid ? { quiz, attemptCount } : null);
      },
      () => {
        if (active) setLoaded(null);
      },
    );
    return () => {
      active = false;
    };
  }, [cid, qid]);

  if (loaded === undefined) return <p role="status">Loading quiz...</p>;

  const backToQuiz = (
    <Link id="wd-back-to-quiz" href={`/courses/${cid}/quizzes/${qid}`} className="text-sm text-red-700 underline">
      Back to Quiz
    </Link>
  );

  if (loaded === null) {
    return (
      <div>
        <p role="alert">Unable to load this quiz.</p>
        {backToQuiz}
      </div>
    );
  }

  const { quiz, attemptCount } = loaded;

  if (attempt) {
    return (
      <div className="max-w-4xl space-y-4">
        <p id="wd-attempt-submitted" className="text-sm text-neutral-700">
          Submitted {formatQuizDate(attempt.submittedAt) ?? "-"}
        </p>
        <QuizResults quiz={quiz} grade={attempt} />
        {backToQuiz}
      </div>
    );
  }

  if (!hasQuizAttemptsRemaining(quiz, attemptCount)) {
    return (
      <div>
        <p>You have used all of your attempts.</p>
        {backToQuiz}
      </div>
    );
  }

  return (
    <QuizTaker
      quiz={quiz}
      onSubmit={async (answers) => setAttempt(await submitQuizAttempt(qid, answers))}
    />
  );
}

"use client";

import Link from "next/link";
import { redirect, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../../../../account/AccountContext";
import { findQuizById, previewQuiz } from "../../client";
import QuizResults from "../../QuizResults";
import QuizTaker from "../../QuizTaker";
import type { Quiz, QuizGrade } from "../../types";

export default function QuizPreviewPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const quizPath = `/courses/${cid}/quizzes/${qid}`;

  if (currentUser?.role !== "FACULTY" && currentUser?.role !== "ADMIN") {
    redirect(quizPath);
  }

  return (
    <QuizPreview key={`${cid}/${qid}/${currentUser._id}/${currentUser.role}`} cid={cid} qid={qid} />
  );
}

function QuizPreview({ cid, qid }: { cid: string; qid: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>();
  const [grade, setGrade] = useState<QuizGrade | null>(null);

  useEffect(() => {
    let active = true;
    findQuizById(qid).then(
      (data) => {
        if (active) setQuiz(data?.course === cid ? data : null);
      },
      () => {
        if (active) setQuiz(null);
      },
    );
    return () => {
      active = false;
    };
  }, [cid, qid]);

  if (quiz === undefined) return <p role="status">Loading quiz...</p>;
  if (quiz === null) return <p role="alert">Unable to load this quiz.</p>;

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex justify-end">
        <Link
          id="wd-edit-quiz"
          href={`/courses/${cid}/quizzes/${qid}/edit?tab=questions`}
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-900 no-underline hover:bg-neutral-100"
        >
          Edit Quiz
        </Link>
      </div>
      {grade ? (
        <QuizResults quiz={quiz} grade={grade} />
      ) : (
        <QuizTaker
          quiz={quiz}
          onSubmit={async (answers) => setGrade(await previewQuiz(qid, answers))}
        />
      )}
    </div>
  );
}

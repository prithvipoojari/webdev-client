"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import { hasQuizAttemptsRemaining } from "../attempts";
import { findCurrentQuizAttempt, findQuizById } from "../client";
import { formatQuizDate } from "../dates";
import QuizResults from "../QuizResults";
import type { CurrentQuizAttempt, Quiz } from "../types";

const primaryLinkClass = "rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline hover:bg-red-700";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const role = currentUser?.role;
  const canManage = role === "FACULTY" || role === "ADMIN";

  return (
    <div id="wd-quiz-details">
      {currentUser && (canManage || role === "STUDENT") ? (
        <QuizDetailsContent
          key={`${cid}/${qid}/${currentUser._id}/${role}`}
          cid={cid}
          qid={qid}
          canManage={canManage}
        />
      ) : (
        <QuizUnavailable cid={cid} />
      )}
    </div>
  );
}

function QuizUnavailable({ cid }: { cid: string }) {
  return (
    <div>
      <p role="alert">Unable to load this quiz.</p>
      <Link href={`/courses/${cid}/quizzes`} className="text-sm text-red-700 hover:underline">
        Back to Quiz List
      </Link>
    </div>
  );
}

function QuizDetailsContent({
  cid,
  qid,
  canManage,
}: {
  cid: string;
  qid: string;
  canManage: boolean;
}) {
  const [quiz, setQuiz] = useState<Quiz | null>();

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
  if (quiz === null) return <QuizUnavailable cid={cid} />;

  const quizPath = `/courses/${cid}/quizzes/${qid}`;
  const title = quiz.title ?? "Unnamed Quiz";

  if (!canManage) {
    return <StudentQuizDetails quiz={quiz} quizPath={quizPath} title={title} />;
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-300 pb-3">
        <h1 className="m-0 min-w-0 break-words text-2xl font-semibold text-neutral-900">{title}</h1>
        <div className="flex gap-2">
          <Link
            id="wd-quiz-preview"
            href={`${quizPath}/preview`}
            prefetch={false}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-900 no-underline hover:bg-neutral-100"
          >
            Preview
          </Link>
          <Link id="wd-quiz-edit" href={`${quizPath}/edit`} className={primaryLinkClass}>
            Edit
          </Link>
        </div>
      </div>
      <QuizSummary quiz={quiz} />
    </>
  );
}

function StudentQuizDetails({ quiz, quizPath, title }: { quiz: Quiz; quizPath: string; title: string }) {
  const [attempt, setAttempt] = useState<CurrentQuizAttempt | null>();

  useEffect(() => {
    let active = true;
    findCurrentQuizAttempt(quiz._id).then(
      (data) => {
        if (active) setAttempt(data);
      },
      () => {
        if (active) setAttempt(null);
      },
    );
    return () => {
      active = false;
    };
  }, [quiz._id]);

  const lastAttempt = attempt?.lastAttempt;

  return (
    <>
      <h1 className="mb-4 mt-0 break-words text-2xl font-semibold text-neutral-900">{title}</h1>
      {attempt === undefined && <p role="status">Loading quiz attempts...</p>}
      {attempt === null && <p role="alert">Unable to load your quiz attempts.</p>}
      {attempt && (hasQuizAttemptsRemaining(quiz, attempt.attemptCount) ? (
        <Link id="wd-start-quiz" href={`${quizPath}/take`} prefetch={false} className={primaryLinkClass}>
          Start Quiz
        </Link>
      ) : (
        <p id="wd-start-blocked">You have used all of your attempts.</p>
      ))}
      {lastAttempt && (
        <section id="wd-last-attempt" aria-labelledby="wd-last-attempt-title" className="mt-6 space-y-3">
          <h2 id="wd-last-attempt-title" className="m-0 text-xl font-semibold text-neutral-900">Last Attempt</h2>
          <p id="wd-attempt-submitted" className="m-0 text-sm text-neutral-600">
            Submitted {formatQuizDate(lastAttempt.submittedAt) ?? "-"}
          </p>
          <QuizResults quiz={quiz} grade={lastAttempt} />
        </section>
      )}
    </>
  );
}

function readableEnum(value: string | null | undefined) {
  if (!value) return "-";
  return value.toLowerCase().replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

function QuizSummary({ quiz }: { quiz: Quiz }) {
  const summary = [
    ["Quiz Type", readableEnum(quiz.quizType)],
    ["Points", quiz.points],
    ["Assignment Group", readableEnum(quiz.assignmentGroup)],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", quiz.howManyAttempts],
    ["Show Correct Answers", readableEnum(quiz.showCorrectAnswers)],
    ["Access Code", quiz.accessCode?.trim() ? quiz.accessCode : "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ] as const;

  return (
    <>
      <dl className="mb-6 mt-0 space-y-2 text-sm text-neutral-900">
        {summary.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)] gap-3">
            <dt className="font-semibold">{label}</dt>
            <dd className="m-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto">
        <table aria-label="Quiz dates" className="w-full border-collapse text-left text-sm">
          <thead className="border border-neutral-300 bg-neutral-200">
            <tr>
              <th scope="col" className="p-3 font-semibold">Due</th>
              <th scope="col" className="p-3 font-semibold">Available from</th>
              <th scope="col" className="p-3 font-semibold">Until</th>
            </tr>
          </thead>
          <tbody className="border border-neutral-300 text-neutral-700">
            <tr>
              <td className="p-3">{formatQuizDate(quiz.dueDate) ?? "-"}</td>
              <td className="p-3">{formatQuizDate(quiz.availableDate) ?? "-"}</td>
              <td className="p-3">{formatQuizDate(quiz.untilDate) ?? "-"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

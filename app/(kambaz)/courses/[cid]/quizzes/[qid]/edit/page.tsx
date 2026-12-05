"use client";

import Link from "next/link";
import { redirect, useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAccountContext } from "../../../../../account/AccountContext";
import { findQuizById, updateQuiz } from "../../client";
import { fromLocalDateTime, toLocalDateTime } from "../../dates";
import QuestionsEditor from "../../QuestionsEditor";
import RichTextEditor from "../../RichTextEditor";
import type { Quiz, QuizInput } from "../../types";

type DateField = "dueDate" | "availableDate" | "untilDate";
type NumberField = "timeLimit" | "howManyAttempts";
type QuizDraft = Omit<Quiz, "_id" | "course" | "points" | DateField | NumberField> &
  Record<DateField | NumberField, string>;
type EditorTab = "details" | "questions";

const labelClass = "mb-1 block text-sm font-medium text-neutral-800";
const inputClass = "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900";
const cancelClass = "rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-800 no-underline";
const openQuestionsError = "Update or cancel the open questions before saving.";

const quizTypes: Record<Quiz["quizType"], string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};
const assignmentGroups: Record<Quiz["assignmentGroup"], string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
const correctAnswerOptions: Record<Quiz["showCorrectAnswers"], string> = {
  IMMEDIATELY: "Immediately",
  AFTER_DUE_DATE: "After Due Date",
  NEVER: "Never",
};
const dateFields = [
  { field: "dueDate", id: "wd-due-date", label: "Due" },
  { field: "availableDate", id: "wd-available-date", label: "Available from" },
  { field: "untilDate", id: "wd-until-date", label: "Until" },
] as const;
const quizOptions = [
  { field: "oneQuestionAtATime", id: "wd-one-question-at-a-time", label: "One Question at a Time" },
  { field: "webcamRequired", id: "wd-webcam-required", label: "Webcam Required" },
  { field: "lockQuestionsAfterAnswering", id: "wd-lock-questions-after-answering", label: "Lock Questions After Answering" },
] as const;
const editorTabs = [
  { id: "details", label: "Details" },
  { id: "questions", label: "Questions" },
] as const;

function draftFromQuiz(quiz: Quiz): QuizDraft {
  return {
    title: quiz.title ?? "",
    description: quiz.description ?? "",
    quizType: quiz.quizType,
    assignmentGroup: quiz.assignmentGroup,
    shuffleAnswers: quiz.shuffleAnswers,
    timeLimit: String(quiz.timeLimit),
    multipleAttempts: quiz.multipleAttempts,
    howManyAttempts: String(quiz.howManyAttempts ?? 1),
    showCorrectAnswers: quiz.showCorrectAnswers,
    accessCode: quiz.accessCode ?? "",
    oneQuestionAtATime: quiz.oneQuestionAtATime,
    webcamRequired: quiz.webcamRequired,
    lockQuestionsAfterAnswering: quiz.lockQuestionsAfterAnswering,
    dueDate: toLocalDateTime(quiz.dueDate),
    availableDate: toLocalDateTime(quiz.availableDate),
    untilDate: toLocalDateTime(quiz.untilDate),
    published: quiz.published,
    questions: quiz.questions ?? [],
  };
}

function saveDate(value: string, original?: string | null) {
  if (!value) return null;
  // Preserve the precise timestamp when the displayed local time has not changed.
  if (original && value === toLocalDateTime(original)) return original;
  return fromLocalDateTime(value);
}

export default function QuizEditPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const canManage = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const listPath = `/courses/${cid}/quizzes`;
  const detailsPath = `${listPath}/${qid}`;

  if (!canManage) redirect(detailsPath);

  return (
    <QuizEditor
      key={`${cid}/${qid}/${currentUser._id}/${currentUser.role}`}
      cid={cid}
      qid={qid}
      listPath={listPath}
      detailsPath={detailsPath}
    />
  );
}

function QuizEditor({
  cid, qid, listPath, detailsPath,
}: {
  cid: string;
  qid: string;
  listPath: string;
  detailsPath: string;
}) {
  const [quiz, setQuiz] = useState<Quiz | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    findQuizById(qid)
      .then((loaded) => {
        if (active) setQuiz(loaded?.course === cid ? loaded : null);
      })
      .catch(() => {
        if (active) setQuiz(null);
      });
    return () => {
      active = false;
    };
  }, [cid, qid]);

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      {quiz === undefined && <p role="status">Loading quiz...</p>}
      {quiz === null && (
        <>
          <p role="alert">Unable to load this quiz.</p>
          <Link href={listPath} className="text-red-700 underline">
            Back to Quizzes
          </Link>
        </>
      )}
      {quiz && (
        <Suspense fallback={<p role="status">Loading quiz...</p>}>
          <QuizEditorForm quiz={quiz} listPath={listPath} detailsPath={detailsPath} />
        </Suspense>
      )}
    </div>
  );
}

function QuizEditorForm({
  quiz, listPath, detailsPath,
}: {
  quiz: Quiz;
  listPath: string;
  detailsPath: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState(() => draftFromQuiz(quiz));
  const [tab, setTab] = useState<EditorTab>(() => searchParams.get("tab") === "questions" ? "questions" : "details");
  const [hasOpenQuestions, setHasOpenQuestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isMounted = useRef(false);
  const points = draft.questions.reduce((total, question) => total + (question.points ?? 0), 0);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  function changeDraft<Field extends keyof QuizDraft>(field: Field, value: QuizDraft[Field]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function changeQuestionEditing(hasOpen: boolean) {
    setHasOpenQuestions(hasOpen);
    if (!hasOpen) {
      setError((current) => current === openQuestionsError ? "" : current);
    }
  }

  async function saveQuiz(publish: boolean) {
    if (saving) return;
    if (hasOpenQuestions) {
      setTab("questions");
      setError(openQuestionsError);
      return;
    }
    setError("");
    const timeLimit = Number(draft.timeLimit);
    const attempts = Number(draft.howManyAttempts);
    const validAttempts = Number.isInteger(attempts) && attempts >= 1;

    if (!draft.timeLimit.trim() || !Number.isFinite(timeLimit)) {
      setTab("details");
      setError("Enter a time limit in minutes.");
      return;
    }
    if (draft.multipleAttempts && !validAttempts) {
      setTab("details");
      setError("Enter a whole number of attempts of at least 1.");
      return;
    }

    let payload: QuizInput;
    try {
      payload = {
        ...draft,
        timeLimit,
        howManyAttempts: validAttempts ? attempts : 1,
        dueDate: saveDate(draft.dueDate, quiz.dueDate),
        availableDate: saveDate(draft.availableDate, quiz.availableDate),
        untilDate: saveDate(draft.untilDate, quiz.untilDate),
        published: publish || draft.published,
      };
    } catch {
      setTab("details");
      setError("Enter valid quiz dates and times.");
      return;
    }

    setSaving(true);
    try {
      await updateQuiz(quiz._id, payload);
      if (isMounted.current) router.push(publish ? listPath : detailsPath);
    } catch {
      setError("Unable to save the quiz. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      aria-busy={saving}
      onSubmit={(event) => {
        event.preventDefault();
        const { submitter } = event.nativeEvent as SubmitEvent;
        void saveQuiz(submitter?.id === "wd-save-publish");
      }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3 text-sm">
        <span id="wd-quiz-points" className="font-semibold">Points {points}</span>
        <span id="wd-quiz-publish-status" className={quiz.published ? "text-green-700" : "text-neutral-600"}>
          <span aria-hidden="true">{quiz.published ? "✅" : "🚫"}</span>{" "}
          {quiz.published ? "Published" : "Not Published"}
        </span>
      </div>
      <div role="tablist" aria-label="Quiz editor" className="flex gap-1 border-b border-neutral-300">
        {editorTabs.map(({ id, label }) => (
          <button
            key={id}
            id={`wd-quiz-${id}-tab`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`wd-quiz-${id}-panel`}
            tabIndex={tab === id ? 0 : -1}
            className={`rounded-t border-b-2 px-4 py-2 text-sm font-medium ${tab === id ? "border-red-600 text-red-700" : "border-transparent text-neutral-600 hover:bg-neutral-100"}`}
            onClick={() => setTab(id)}
            onKeyDown={(event) => {
              const otherTab = id === "details" ? "questions" : "details";
              const tabForKey: Record<string, EditorTab | undefined> = {
                ArrowLeft: otherTab,
                ArrowRight: otherTab,
                Home: "details",
                End: "questions",
              };
              const nextTab = tabForKey[event.key];
              if (!nextTab) return;
              event.preventDefault();
              setTab(nextTab);
              document.getElementById(`wd-quiz-${nextTab}-tab`)?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        id="wd-quiz-details-panel"
        role="tabpanel"
        aria-labelledby="wd-quiz-details-tab"
        hidden={tab !== "details"}
        inert={saving}
        className="space-y-5 py-5"
      >
        <div>
          <label htmlFor="wd-quiz-name" className={labelClass}>Title</label>
          <input
            id="wd-quiz-name"
            type="text"
            className={inputClass}
            value={draft.title}
            onChange={(event) => changeDraft("title", event.target.value)}
          />
        </div>
        <div>
          <p id="wd-quiz-description-label" className={labelClass}>Description</p>
          <RichTextEditor
            id="wd-quiz-description"
            labelledBy="wd-quiz-description-label"
            value={draft.description}
            onChange={(html) => changeDraft("description", html)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wd-quiz-type" className={labelClass}>Quiz Type</label>
            <select
              id="wd-quiz-type"
              className={inputClass}
              value={draft.quizType}
              onChange={(event) => changeDraft("quizType", event.target.value as Quiz["quizType"])}
            >
              {Object.entries(quizTypes).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wd-assignment-group" className={labelClass}>Assignment Group</label>
            <select
              id="wd-assignment-group"
              className={inputClass}
              value={draft.assignmentGroup}
              onChange={(event) => changeDraft("assignmentGroup", event.target.value as Quiz["assignmentGroup"])}
            >
              {Object.entries(assignmentGroups).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-3 rounded border border-neutral-200 p-4 text-sm">
          <label htmlFor="wd-shuffle-answers" className="flex items-center gap-2">
            <input
              id="wd-shuffle-answers"
              type="checkbox"
              className="accent-red-600"
              checked={draft.shuffleAnswers}
              onChange={(event) => changeDraft("shuffleAnswers", event.target.checked)}
            />
            Shuffle Answers
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wd-time-limit" className="font-medium">Time Limit</label>
            <input
              id="wd-time-limit"
              type="number"
              step="any"
              className={`${inputClass} max-w-24`}
              value={draft.timeLimit}
              onChange={(event) => changeDraft("timeLimit", event.target.value)}
            />
            <span>Minutes</span>
          </div>
          <label htmlFor="wd-multiple-attempts" className="flex items-center gap-2">
            <input
              id="wd-multiple-attempts"
              type="checkbox"
              className="accent-red-600"
              checked={draft.multipleAttempts}
              onChange={(event) => changeDraft("multipleAttempts", event.target.checked)}
            />
            Multiple Attempts
          </label>
          {draft.multipleAttempts && (
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="wd-how-many-attempts" className="font-medium">How Many Attempts</label>
              <input
                id="wd-how-many-attempts"
                type="number"
                min={1}
                step={1}
                className={`${inputClass} max-w-24`}
                value={draft.howManyAttempts}
                onChange={(event) => changeDraft("howManyAttempts", event.target.value)}
              />
            </div>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wd-show-correct-answers" className={labelClass}>Show Correct Answers</label>
            <select
              id="wd-show-correct-answers"
              className={inputClass}
              value={draft.showCorrectAnswers}
              onChange={(event) => changeDraft("showCorrectAnswers", event.target.value as Quiz["showCorrectAnswers"])}
            >
              {Object.entries(correctAnswerOptions).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wd-access-code" className={labelClass}>Access Code</label>
            <input
              id="wd-access-code"
              type="text"
              className={inputClass}
              value={draft.accessCode}
              onChange={(event) => changeDraft("accessCode", event.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {quizOptions.map(({ field, id, label }) => (
            <label key={field} htmlFor={id} className="flex items-center gap-2">
              <input
                id={id}
                type="checkbox"
                className="accent-red-600"
                checked={draft[field]}
                onChange={(event) => changeDraft(field, event.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>
        <div className="grid gap-4 rounded border border-neutral-200 p-4 md:grid-cols-3">
          {dateFields.map(({ field, id, label }) => (
            <div key={field}>
              <label htmlFor={id} className={labelClass}>{label}</label>
              <input
                id={id}
                type="datetime-local"
                className={inputClass}
                value={draft[field]}
                onChange={(event) => changeDraft(field, event.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
      <div
        id="wd-quiz-questions-panel"
        role="tabpanel"
        aria-labelledby="wd-quiz-questions-tab"
        hidden={tab !== "questions"}
        inert={saving}
        className="py-5"
      >
        <QuestionsEditor
          questions={draft.questions}
          onChange={(questions) => changeDraft("questions", questions)}
          onEditingChange={changeQuestionEditing}
        />
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-300 pt-4">
        <Link
          id="wd-cancel"
          href={listPath}
          aria-disabled={saving}
          className={`${cancelClass} ${saving ? "cursor-not-allowed opacity-60" : ""}`}
          onClick={(event) => {
            if (saving) event.preventDefault();
          }}
        >
          Cancel
        </Link>
        <button
          id="wd-save"
          type="submit"
          disabled={saving}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-800 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          id="wd-save-publish"
          type="submit"
          disabled={saving}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Save &amp; Publish
        </button>
      </div>
    </form>
  );
}

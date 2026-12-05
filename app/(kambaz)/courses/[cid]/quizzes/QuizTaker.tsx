import { useId, useRef, useState, type FormEvent } from "react";
import RichTextView from "./RichTextView";
import type { Quiz, QuizAnswer, QuizQuestion } from "./types";

type Answer = string | boolean | null;

const optionClass = "flex w-fit cursor-pointer items-start gap-2 break-words text-sm text-neutral-900";
const radioClass = "mt-0.5 shrink-0 accent-red-600";

function QuestionAnswer({ question, answer, onChange }: {
  question: QuizQuestion;
  answer: Answer;
  onChange: (answer: Answer) => void;
}) {
  const id = useId();

  if (question.type === "MULTIPLE_CHOICE") {
    return (
      <div className="space-y-2" role="radiogroup" aria-label="Choose an answer">
        {question.choices?.map((choice, index) => (
          <label key={choice._id} htmlFor={`${id}-${index}`} className={optionClass}>
            <input
              type="radio"
              id={`${id}-${index}`}
              name={id}
              value={choice._id}
              checked={answer === choice._id}
              onChange={() => onChange(choice._id)}
              className={`wd-take-choice ${radioClass}`}
            />
            <span>{choice.text}</span>
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "TRUE_FALSE") {
    return (
      <div className="space-y-2" role="radiogroup" aria-label="Choose True or False">
        {[true, false].map((option) => (
          <label key={String(option)} htmlFor={`${id}-${option}`} className={optionClass}>
            <input
              type="radio"
              id={`${id}-${option}`}
              name={id}
              value={String(option)}
              checked={answer === option}
              onChange={() => onChange(option)}
              className={`wd-take-true-false ${radioClass}`}
            />
            {option ? "True" : "False"}
          </label>
        ))}
      </div>
    );
  }

  return (
    <label htmlFor={id} className="block text-sm font-medium text-neutral-800">
      Your answer
      <input
        type="text"
        id={id}
        value={typeof answer === "string" ? answer : ""}
        onChange={(event) => onChange(event.target.value || null)}
        className="wd-take-blank mt-1 block w-full max-w-xl rounded border border-neutral-300 px-3 py-2 font-normal"
      />
    </label>
  );
}

export default function QuizTaker({ quiz, onSubmit }: {
  quiz: Quiz;
  onSubmit: (answers: QuizAnswer[]) => Promise<void>;
}) {
  const [answers, setAnswers] = useState(() => new Map<string, Answer>());
  const [submitting, setSubmitting] = useState(false);
  const [submissionFailed, setSubmissionFailed] = useState(false);
  const requestPending = useRef(false);
  const questions = quiz.questions ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestPending.current) return;
    requestPending.current = true;
    setSubmitting(true);
    setSubmissionFailed(false);

    try {
      await onSubmit(questions.map((question) => ({
        question: question._id,
        answer: answers.get(question._id) ?? null,
      })));
    } catch {
      setSubmissionFailed(true);
    } finally {
      requestPending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} aria-busy={submitting} className="max-w-4xl space-y-4">
      <h1 className="m-0 break-words text-2xl font-semibold text-neutral-900">
        {quiz.title ?? "Unnamed Quiz"}
      </h1>
      <fieldset disabled={submitting} aria-label="Quiz questions" className="m-0 min-w-0 space-y-4 border-0 p-0">
        {questions.map((question) => (
          <article key={question._id} className="wd-take-question rounded border border-neutral-300 bg-white">
            <header className="flex flex-wrap items-baseline justify-between gap-2 rounded-t border-b border-neutral-300 bg-neutral-100 px-4 py-2">
              <h2 className="m-0 min-w-0 break-words text-base font-semibold text-neutral-900">
                {question.title}
              </h2>
              <span className="shrink-0 text-sm text-neutral-600">{question.points} pts</span>
            </header>
            <div className="space-y-3 p-4">
              <RichTextView value={question.question ?? ""} />
              <QuestionAnswer
                question={question}
                answer={answers.get(question._id) ?? null}
                onChange={(answer) => setAnswers((current) => new Map(current).set(question._id, answer))}
              />
            </div>
          </article>
        ))}
      </fieldset>
      {submissionFailed && (
        <p role="alert" className="text-sm text-red-700">Unable to submit this quiz. Try again.</p>
      )}
      <button
        type="submit"
        id="wd-submit-quiz"
        disabled={submitting}
        className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
      >
        Submit Quiz
      </button>
    </form>
  );
}

import { useId, useState } from "react";
import RichTextEditor from "./RichTextEditor";
import type { QuizChoice, QuizQuestion } from "./types";

type QuestionType = QuizQuestion["type"];

export const questionTypeLabels: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

const instructions: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question, then select whether the correct answer is True or False.",
  FILL_IN_BLANK: "Enter your question and all possible correct answers.",
};

const labelClass = "mb-1 block text-sm font-medium text-neutral-800";
const inputClass = "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900";
const buttonClass = "rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100";

type PossibleAnswerDraft = { id: string; text: string };
type QuestionDraft = Omit<QuizQuestion, "points" | "choices" | "correctAnswer" | "possibleAnswers"> & {
  points: string;
  choices: QuizChoice[];
  correctAnswer: boolean;
  possibleAnswers: PossibleAnswerDraft[];
};

function createBlankChoice(correct: boolean): QuizChoice {
  return { _id: crypto.randomUUID(), text: "", correct };
}

export function createBlankChoices(): QuizChoice[] {
  return [createBlankChoice(true), createBlankChoice(false)];
}

function createPossibleAnswer(): PossibleAnswerDraft {
  return { id: crypto.randomUUID(), text: "" };
}

function createDraft(question: QuizQuestion): QuestionDraft {
  const choices = question.choices ?? [];
  const correctChoiceIndex = Math.max(choices.findIndex((choice) => choice.correct), 0);
  const possibleAnswers = question.possibleAnswers ?? [];

  return {
    ...question,
    title: question.title ?? "",
    points: String(question.points ?? ""),
    question: question.question ?? "",
    choices: choices.map((choice, index) => ({
      _id: choice._id,
      text: choice.text ?? "",
      correct: index === correctChoiceIndex,
    })),
    correctAnswer: question.correctAnswer ?? true,
    possibleAnswers: possibleAnswers.map((text, index) => ({ id: `answer-${index}`, text: text ?? "" })),
  };
}

export default function QuestionEditor({
  question,
  onCancel,
  onUpdate,
}: {
  question: QuizQuestion;
  onCancel: () => void;
  onUpdate: (updated: QuizQuestion) => void;
}) {
  const inputId = `wd-question-${useId()}`;
  const [draft, setDraft] = useState(() => createDraft(question));
  const [error, setError] = useState("");

  function changeDraft<Field extends keyof QuestionDraft>(field: Field, value: QuestionDraft[Field]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function changeType(type: QuestionType) {
    const choices = type === "MULTIPLE_CHOICE" && !draft.choices.length ? createBlankChoices() : draft.choices;
    const possibleAnswers = type === "FILL_IN_BLANK" && !draft.possibleAnswers.length
      ? [createPossibleAnswer()]
      : draft.possibleAnswers;
    setDraft((current) => ({ ...current, type, choices, possibleAnswers }));
    setError("");
  }

  function removeChoice(choiceId: string) {
    const choices = draft.choices.filter((choice) => choice._id !== choiceId);
    if (choices.length && !choices.some((choice) => choice.correct)) {
      choices[0] = { ...choices[0], correct: true };
    }
    changeDraft("choices", choices);
  }

  function updateQuestion() {
    const points = Number(draft.points);
    if (!draft.title.trim()) {
      setError("Enter a question title.");
      return;
    }
    if (!draft.points.trim() || !Number.isFinite(points) || points < 0) {
      setError("Enter a points value of at least 0.");
      return;
    }

    const updated: QuizQuestion = {
      _id: draft._id,
      title: draft.title,
      type: draft.type,
      points,
      question: draft.question,
    };

    if (draft.type === "MULTIPLE_CHOICE") {
      const choices = draft.choices
        .map(({ _id, text, correct }) => ({ _id, text: text.trim(), correct: correct === true }))
        .filter((choice) => choice.text);
      if (choices.length < 2 || !choices.some((choice) => choice.correct)) {
        setError("Enter at least two answers and select a non-blank answer as correct.");
        return;
      }
      updated.choices = choices;
    } else if (draft.type === "TRUE_FALSE") {
      updated.correctAnswer = draft.correctAnswer;
    } else {
      const possibleAnswers = draft.possibleAnswers.map(({ text }) => text.trim()).filter(Boolean);
      if (!possibleAnswers.length) {
        setError("Enter at least one possible answer.");
        return;
      }
      updated.possibleAnswers = possibleAnswers;
    }

    onUpdate(updated);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_6rem]">
        <div>
          <label htmlFor={`${inputId}-title`} className={labelClass}>Title</label>
          <input
            id={`${inputId}-title`}
            type="text"
            className={`wd-question-title ${inputClass}`}
            value={draft.title}
            onChange={(event) => changeDraft("title", event.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`${inputId}-type`} className={labelClass}>Question Type</label>
          <select
            id={`${inputId}-type`}
            className={`wd-question-type ${inputClass}`}
            value={draft.type}
            onChange={(event) => changeType(event.target.value as QuestionType)}
          >
            {Object.entries(questionTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${inputId}-points`} className={labelClass}>Points</label>
          <input
            id={`${inputId}-points`}
            type="number"
            min={0}
            step="any"
            className={`wd-question-points ${inputClass}`}
            value={draft.points}
            onChange={(event) => changeDraft("points", event.target.value)}
          />
        </div>
      </div>
      <p className="m-0 text-sm text-neutral-600">{instructions[draft.type]}</p>
      <div>
        <p id={`${inputId}-text-label`} className={labelClass}>Question Text</p>
        <RichTextEditor
          id={`${inputId}-text`}
          labelledBy={`${inputId}-text-label`}
          value={draft.question}
          onChange={(html) => changeDraft("question", html)}
        />
      </div>

      {draft.type === "MULTIPLE_CHOICE" && (
        <fieldset className="m-0 min-w-0 space-y-3 rounded border border-neutral-200 p-3">
          <legend className="px-1 text-sm font-medium text-neutral-800">Answers</legend>
          {draft.choices.map((choice, index) => {
            const choiceId = `${inputId}-choice-${index}`;
            return (
              <div key={choice._id} className="wd-choice flex flex-wrap items-end gap-3 rounded bg-neutral-50 p-3">
                <label htmlFor={`${choiceId}-correct`} className="flex items-center gap-2 py-2 text-sm">
                  <input
                    id={`${choiceId}-correct`}
                    type="radio"
                    name={`${inputId}-correct-choice`}
                    className="wd-choice-correct accent-green-700"
                    checked={choice.correct === true}
                    onChange={() => changeDraft("choices", draft.choices.map((item) => ({
                      ...item,
                      correct: item._id === choice._id,
                    })))}
                  />
                  Correct <span className="sr-only">answer {index + 1}</span>
                </label>
                <div className="min-w-40 flex-1">
                  <label htmlFor={`${choiceId}-text`} className={labelClass}>Answer {index + 1}</label>
                  <textarea
                    id={`${choiceId}-text`}
                    className={`wd-choice-text ${inputClass}`}
                    rows={2}
                    value={choice.text}
                    onChange={(event) => changeDraft("choices", draft.choices.map((item) =>
                      item._id === choice._id ? { ...item, text: event.target.value } : item,
                    ))}
                  />
                </div>
                <button
                  type="button"
                  className={`wd-choice-remove ${buttonClass}`}
                  aria-label={`Remove answer ${index + 1}`}
                  onClick={() => removeChoice(choice._id)}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className={`wd-add-choice ${buttonClass}`}
            onClick={() => changeDraft("choices", [...draft.choices, createBlankChoice(!draft.choices.length)])}
          >
            + Add Another Answer
          </button>
        </fieldset>
      )}

      {draft.type === "TRUE_FALSE" && (
        <fieldset className="m-0 flex gap-4 rounded border border-neutral-200 p-3">
          <legend className="px-1 text-sm font-medium text-neutral-800">Correct Answer</legend>
          {[true, false].map((value) => (
            <label key={String(value)} htmlFor={`${inputId}-${value}`} className="flex items-center gap-2 text-sm">
              <input
                id={`${inputId}-${value}`}
                name={`${inputId}-true-false`}
                type="radio"
                className="wd-true-false accent-green-700"
                checked={draft.correctAnswer === value}
                onChange={() => changeDraft("correctAnswer", value)}
              />
              {value ? "True" : "False"}
            </label>
          ))}
        </fieldset>
      )}

      {draft.type === "FILL_IN_BLANK" && (
        <fieldset className="m-0 min-w-0 space-y-3 rounded border border-neutral-200 p-3">
          <legend className="px-1 text-sm font-medium text-neutral-800">Possible Answers</legend>
          <p className="m-0 text-sm text-neutral-600">Answers are compared case-insensitively.</p>
          {draft.possibleAnswers.map((answer, index) => (
            <div key={answer.id} className="wd-possible-answer flex flex-wrap items-end gap-3">
              <div className="min-w-40 flex-1">
                <label htmlFor={`${inputId}-possible-${answer.id}`} className={labelClass}>Answer {index + 1}</label>
                <input
                  id={`${inputId}-possible-${answer.id}`}
                  type="text"
                  className={`wd-possible-answer-text ${inputClass}`}
                  value={answer.text}
                  onChange={(event) => changeDraft("possibleAnswers", draft.possibleAnswers.map((item) =>
                    item.id === answer.id ? { ...item, text: event.target.value } : item,
                  ))}
                />
              </div>
              <button
                type="button"
                className={`wd-possible-answer-remove ${buttonClass}`}
                aria-label={`Remove answer ${index + 1}`}
                onClick={() => changeDraft("possibleAnswers", draft.possibleAnswers.filter((item) => item.id !== answer.id))}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className={`wd-add-possible-answer ${buttonClass}`}
            onClick={() => changeDraft("possibleAnswers", [...draft.possibleAnswers, createPossibleAnswer()])}
          >
            + Add Another Answer
          </button>
        </fieldset>
      )}

      {error && <p role="alert" className="m-0 text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className={`wd-question-cancel ${buttonClass}`} onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="wd-question-update rounded bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
          onClick={updateQuestion}
        >
          Update Question
        </button>
      </div>
    </div>
  );
}

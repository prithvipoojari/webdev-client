import { questionTypeLabels } from "./QuestionEditor";
import RichTextView from "./RichTextView";
import type { QuizQuestion } from "./types";

type QuestionPreviewProps = {
  question: QuizQuestion;
  onEdit: () => void;
  onDelete: () => void;
};

const buttonClass = "rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-neutral-100";
const answersClass = "m-0 list-disc space-y-1 break-words ps-5 text-sm text-neutral-800";

function QuestionAnswers({ question }: { question: QuizQuestion }) {
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return (
        <ul aria-label="Choices" className={answersClass}>
          {question.choices?.map((choice) => (
            <li key={choice._id}>
              {choice.text}
              {choice.correct && <span className="ms-2 font-medium text-green-700">Correct</span>}
            </li>
          ))}
        </ul>
      );
    case "TRUE_FALSE": {
      const answer = typeof question.correctAnswer === "boolean"
        ? question.correctAnswer ? "True" : "False"
        : "Not set";
      return <p className="m-0 text-sm text-neutral-800">Correct answer: {answer}</p>;
    }
    case "FILL_IN_BLANK":
      return (
        <ul aria-label="Possible answers" className={answersClass}>
          {question.possibleAnswers?.map((answer, index) => (
            <li key={index}>{answer}</li>
          ))}
        </ul>
      );
  }
}

export default function QuestionPreview({ question, onEdit, onDelete }: QuestionPreviewProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 break-words text-base font-semibold text-neutral-900">
            {question.title || "Untitled Question"}
          </h3>
          <p className="mb-0 mt-1 flex flex-wrap gap-x-3 text-sm text-neutral-600">
            <span>{questionTypeLabels[question.type]}</span>
            <span>{question.points ?? 0} pts</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={`wd-question-edit ${buttonClass}`} onClick={onEdit}>
            Edit
          </button>
          <button type="button" className={`wd-question-delete text-red-700 ${buttonClass}`} onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
      <RichTextView value={question.question ?? ""} />
      <QuestionAnswers question={question} />
    </div>
  );
}

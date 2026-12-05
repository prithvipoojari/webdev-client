import { useState } from "react";
import QuestionEditor, { createBlankChoices } from "./QuestionEditor";
import QuestionPreview from "./QuestionPreview";
import type { QuizQuestion } from "./types";

type QuestionsEditorProps = {
  questions: QuizQuestion[];
  onChange: (questions: QuizQuestion[]) => void;
  onEditingChange: (hasOpen: boolean) => void;
};

type EditMode = "new" | "existing";

export default function QuestionsEditor({ questions, onChange, onEditingChange }: QuestionsEditorProps) {
  const [openQuestions, setOpenQuestions] = useState(() => new Map<string, EditMode>());

  function changeEditMode(questionId: string, mode?: EditMode) {
    const next = new Map(openQuestions);
    if (mode) {
      next.set(questionId, mode);
    } else {
      next.delete(questionId);
    }
    setOpenQuestions(next);
    onEditingChange(next.size > 0);
  }

  function addQuestion() {
    const question: QuizQuestion = {
      _id: crypto.randomUUID(),
      type: "MULTIPLE_CHOICE",
      title: "New Question",
      points: 1,
      question: "",
      choices: createBlankChoices(),
    };
    onChange([...questions, question]);
    changeEditMode(question._id, "new");
  }

  function removeQuestion(questionId: string) {
    onChange(questions.filter((question) => question._id !== questionId));
  }

  return (
    <>
      <ol id="wd-question-list" className="m-0 list-none space-y-3 p-0">
        {questions.map((question) => {
          const mode = openQuestions.get(question._id);
          return (
            <li key={question._id} className="wd-question rounded border border-neutral-300 bg-white p-4">
              {mode ? (
                <QuestionEditor
                  question={question}
                  onCancel={() => {
                    if (mode === "new") removeQuestion(question._id);
                    changeEditMode(question._id);
                  }}
                  onUpdate={(updated) => {
                    onChange(questions.map((item) => item._id === question._id ? updated : item));
                    changeEditMode(question._id);
                  }}
                />
              ) : (
                <QuestionPreview
                  question={question}
                  onEdit={() => changeEditMode(question._id, "existing")}
                  onDelete={() => removeQuestion(question._id)}
                />
              )}
            </li>
          );
        })}
      </ol>
      <button
        id="wd-new-question"
        type="button"
        className="mt-4 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-200"
        onClick={addQuestion}
      >
        + New Question
      </button>
    </>
  );
}

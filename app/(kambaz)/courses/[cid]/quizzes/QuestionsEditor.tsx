import type { QuizQuestion } from "./types";

type QuestionsEditorProps = {
  questions: QuizQuestion[];
  onChange: (questions: QuizQuestion[]) => void;
};

export default function QuestionsEditor({ questions }: QuestionsEditorProps) {
  return (
    <p className="m-0 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
      {questions.length} {questions.length === 1 ? "question" : "questions"}. Question editing will be available here.
    </p>
  );
}

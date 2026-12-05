import RichTextView from "./RichTextView";
import type { Quiz, QuizGrade, QuizQuestion } from "./types";

function formatAnswer(question: QuizQuestion, answer: unknown) {
  if (answer == null || (typeof answer === "string" && !answer.trim())) {
    return "No answer";
  }

  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return question.choices?.find((choice) => choice._id === answer)?.text || "Choice no longer available";
    case "TRUE_FALSE":
      if (answer === true) return "True";
      if (answer === false) return "False";
      return "Answer unavailable";
    case "FILL_IN_BLANK":
      return typeof answer === "string" ? answer : "Answer unavailable";
  }
}

export default function QuizResults({ quiz, grade }: { quiz: Quiz; grade: QuizGrade }) {
  const gradedByQuestion = new Map(grade.answers.map((answer) => [answer.question, answer]));

  return (
    <section id="wd-quiz-results" aria-labelledby="wd-quiz-score" className="space-y-3">
      <h2 id="wd-quiz-score" className="m-0 text-xl font-semibold text-neutral-900">
        Score: {grade.score} out of {quiz.points}
      </h2>
      {quiz.questions?.map((question) => {
        const graded = gradedByQuestion.get(question._id);
        if (!graded) return null;

        return (
          <article
            key={question._id}
            className={`wd-result-question space-y-3 rounded border bg-white p-4 ${
              graded.correct ? "wd-result-correct border-green-600" : "wd-result-incorrect border-red-600"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="m-0 break-words text-base font-semibold text-neutral-900">
                {question.title || "Untitled Question"}
              </h3>
              <p className={`m-0 text-sm font-medium ${graded.correct ? "text-green-700" : "text-red-700"}`}>
                <span aria-hidden="true">{graded.correct ? "✓" : "✗"}</span>{" "}
                {graded.correct ? "Correct" : "Incorrect"}
              </p>
            </div>
            <RichTextView value={question.question ?? ""} />
            <dl className="m-0 text-sm text-neutral-800">
              <dt className="font-medium">Your answer</dt>
              <dd className="m-0 whitespace-pre-wrap break-words">{formatAnswer(question, graded.answer)}</dd>
            </dl>
          </article>
        );
      })}
    </section>
  );
}

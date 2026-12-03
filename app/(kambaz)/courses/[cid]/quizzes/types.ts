export type QuizChoice = {
  _id: string;
  text: string;
  correct?: boolean;
};

export type QuizQuestion = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  title: string;
  points: number;
  question: string;
  choices?: QuizChoice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
  assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
  points: number;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string | null;
  availableDate?: string | null;
  untilDate?: string | null;
  published: boolean;
  questions: QuizQuestion[];
};

export type QuizInput = Partial<Omit<Quiz, "_id" | "course" | "points" | "questions">> & {
  questions?: (Partial<Omit<QuizQuestion, "choices">> & {
    choices?: Partial<QuizChoice>[];
  })[];
};

export type QuizAnswer = {
  question: string;
  answer: unknown;
};

export type GradedAnswer = QuizAnswer & {
  correct: boolean;
  points: number;
};

export type QuizGrade = {
  answers: GradedAnswer[];
  score: number;
};

export type QuizAttempt = QuizGrade & {
  _id: string;
  quiz: string;
  user: string;
  course: string;
  attemptNumber: number;
  submittedAt: string;
};

export type CurrentQuizAttempt = {
  attemptCount: number;
  lastAttempt: QuizAttempt | null;
};

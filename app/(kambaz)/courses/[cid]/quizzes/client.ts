import axios from "axios";
import type { CurrentQuizAttempt, Quiz, QuizAnswer, QuizAttempt, QuizGrade, QuizInput } from "./types";

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<Quiz[]>(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};

export const createQuizForCourse = async (courseId: string, quiz: QuizInput = {}) => {
  const { data } = await axiosWithCredentials.post<Quiz>(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};

export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get<Quiz>(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const updateQuiz = async (quizId: string, quiz: QuizInput) => {
  const { data } = await axiosWithCredentials.put<Quiz>(`${QUIZZES_API}/${quizId}`, quiz);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
};

export const previewQuiz = async (quizId: string, answers: QuizAnswer[]) => {
  const { data } = await axiosWithCredentials.post<QuizGrade>(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};

export const submitQuizAttempt = async (quizId: string, answers: QuizAnswer[]) => {
  const { data } = await axiosWithCredentials.post<QuizAttempt>(`${QUIZZES_API}/${quizId}/attempts`, { answers });
  return data;
};

export const findCurrentQuizAttempt = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get<CurrentQuizAttempt>(`${QUIZZES_API}/${quizId}/attempts/current`);
  return data;
};

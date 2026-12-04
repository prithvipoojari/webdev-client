"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";
import QuizListItem, { type QuizSort } from "./QuizListItem";
import type { Quiz } from "./types";

function dateSortValue(value?: string | null) {
  const time = Date.parse(value ?? "");
  return Number.isFinite(time) ? time : Infinity;
}

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser } = useAccountContext();
  const role = currentUser?.role;
  const canManage = role === "FACULTY" || role === "ADMIN";

  return (
    <div id="wd-quizzes">
      {currentUser && (canManage || role === "STUDENT") ? (
        <QuizList key={`${cid}/${currentUser._id}/${role}`} cid={cid} canManage={canManage} />
      ) : (
        <p>{currentUser ? "Quizzes are unavailable for your role." : "Sign in to view quizzes."}</p>
      )}
    </div>
  );
}

function QuizList({ cid, canManage }: { cid: string; canManage: boolean }) {
  const router = useRouter();
  const mounted = useRef(false);
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<QuizSort | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [actionError, setActionError] = useState("");
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    let active = true;
    mounted.current = true;

    async function loadQuizzes() {
      try {
        const data = await client.findQuizzesForCourse(cid);
        if (!active) return;
        setNow(Date.now());
        setQuizzes(data);
        if (canManage) return;

        for (const quiz of data) {
          client.findCurrentQuizAttempt(quiz._id).then(({ lastAttempt }) => {
            if (active && lastAttempt) {
              setScores((current) => ({ ...current, [quiz._id]: lastAttempt.score }));
            }
          }).catch(() => {
            if (active) setActionError("Unable to load some quiz scores.");
          });
        }
      } catch {
        if (active) setLoadFailed(true);
      }
    }

    void loadQuizzes();
    return () => {
      active = false;
      mounted.current = false;
    };
  }, [cid, canManage]);

  useEffect(() => {
    const nextChange = (quizzes ?? []).reduce((next, quiz) => {
      const opens = dateSortValue(quiz.availableDate);
      const closes = dateSortValue(quiz.untilDate) + 1;
      if (opens > now) next = Math.min(next, opens);
      if (closes > now) next = Math.min(next, closes);
      return next;
    }, Infinity);
    if (!Number.isFinite(nextChange)) return;

    const delay = Math.min(Math.max(nextChange - Date.now(), 0), 2_147_483_647);
    const timer = window.setTimeout(() => setNow(Date.now()), delay);
    return () => window.clearTimeout(timer);
  }, [now, quizzes]);

  const query = search.trim().toLowerCase();
  const visibleQuizzes = (quizzes ?? []).filter((quiz) =>
    (quiz.title ?? "Unnamed Quiz").toLowerCase().includes(query),
  );
  if (sort === "name") {
    visibleQuizzes.sort((a, b) => (a.title ?? "Unnamed Quiz").localeCompare(b.title ?? "Unnamed Quiz"));
  } else if (sort) {
    visibleQuizzes.sort((a, b) => dateSortValue(a[sort]) - dateSortValue(b[sort]));
  }

  const addQuiz = async () => {
    setPending(true);
    setActionError("");
    try {
      const quiz = await client.createQuizForCourse(cid);
      if (mounted.current) router.push(`/courses/${cid}/quizzes/${quiz._id}`);
    } catch {
      setActionError("Unable to create the quiz.");
    } finally {
      setPending(false);
    }
  };

  const changeQuiz = async (quiz: Quiz, action: "delete" | "publish") => {
    setPending(true);
    setOpenMenuId(null);
    setActionError("");
    try {
      if (action === "delete") {
        await client.deleteQuiz(quiz._id);
        setQuizzes((current) => current?.filter((item) => item._id !== quiz._id) ?? null);
      } else {
        const saved = await client.updateQuiz(quiz._id, { published: !quiz.published });
        setQuizzes((current) => current?.map((item) => item._id === saved._id ? saved : item) ?? null);
      }
    } catch {
      setActionError(action === "delete" ? "Unable to delete the quiz." : "Unable to change the quiz's publish status.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            id="wd-search-quiz"
            aria-label="Search for Quiz"
            placeholder="Search for Quiz"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpenMenuId(null);
            }}
          />
        </div>
        {canManage && (
          <button
            type="button"
            id="wd-add-quiz"
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
            disabled={pending}
            onClick={addQuiz}
          >
            <FaPlus aria-hidden="true" /> Quiz
          </button>
        )}
      </div>
      <section aria-labelledby="wd-quizzes-title">
        <h3 id="wd-quizzes-title" className="mb-0 rounded-t border border-neutral-300 bg-neutral-200 p-3 text-lg">
          Assignment Quizzes
        </h3>
        {loadFailed && <p role="alert">Unable to load quizzes.</p>}
        {actionError && <p role="alert">{actionError}</p>}
        {!quizzes && !loadFailed && <p role="status">Loading quizzes...</p>}
        {quizzes?.length === 0 && (
          <p>{canManage ? "Click + Quiz to add a quiz." : "There are no quizzes yet."}</p>
        )}
        {!!quizzes?.length && visibleQuizzes.length === 0 && <p>No quizzes match your search.</p>}
        <ul id="wd-quiz-list" className="m-0 list-none p-0">
          {visibleQuizzes.map((quiz) => (
            <QuizListItem
              key={quiz._id}
              quiz={quiz}
              now={now}
              canManage={canManage}
              score={scores[quiz._id]}
              pending={pending}
              menuOpen={openMenuId === quiz._id}
              onToggleMenu={() => setOpenMenuId((current) => current === quiz._id ? null : quiz._id)}
              onDelete={() => changeQuiz(quiz, "delete")}
              onTogglePublished={() => changeQuiz(quiz, "publish")}
              onSort={(nextSort) => {
                setSort(nextSort);
                setOpenMenuId(null);
              }}
            />
          ))}
        </ul>
      </section>
    </>
  );
}

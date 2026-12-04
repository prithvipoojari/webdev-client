import Link from "next/link";
import { useEffect, useRef } from "react";
import { FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import type { Quiz } from "./types";

export type QuizSort = "name" | "dueDate" | "availableDate";

type QuizListItemProps = {
  quiz: Quiz;
  now: number;
  canManage: boolean;
  score?: number;
  pending?: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onDelete: () => void;
  onTogglePublished: () => void;
  onSort: (sort: QuizSort) => void;
};

const sortOptions: { field: QuizSort; label: string }[] = [
  { field: "name", label: "Sort by name" },
  { field: "dueDate", label: "Sort by due date" },
  { field: "availableDate", label: "Sort by available date" },
];

const menuItemClass = "block w-full px-3 py-2 text-left text-sm text-neutral-800 no-underline hover:bg-neutral-100 focus-visible:bg-neutral-100 disabled:cursor-wait disabled:text-neutral-400";
const monthAndDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function parseDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatQuizDate(date: Date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const minuteSuffix = minutes ? `:${String(minutes).padStart(2, "0")}` : "";
  return `${monthAndDay.format(date)} at ${hours % 12 || 12}${minuteSuffix}${hours < 12 ? "am" : "pm"}`;
}

function getAvailability(quiz: Quiz, now: number) {
  const until = parseDate(quiz.untilDate);
  if (until && now > until.getTime()) return "Closed";

  const available = parseDate(quiz.availableDate);
  if (available && now < available.getTime()) {
    return `Not available until ${formatQuizDate(available)}`;
  }
  return "Available";
}

export default function QuizListItem({
  quiz,
  now,
  canManage,
  score,
  pending = false,
  menuOpen,
  onToggleMenu,
  onDelete,
  onTogglePublished,
  onSort,
}: QuizListItemProps) {
  const menuContainer = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuId = `wd-quiz-menu-${quiz._id}`;
  const href = `/courses/${quiz.course}/quizzes/${quiz._id}`;
  const title = quiz.title ?? "Unnamed Quiz";
  const publishAction = quiz.published ? "Unpublish" : "Publish";
  const due = parseDate(quiz.dueDate);
  const details = [
    getAvailability(quiz, now),
    due ? `Due ${formatQuizDate(due)}` : "No due date",
    `${quiz.points} pts`,
    `${quiz.questions?.length ?? 0} Questions`,
  ].join(" | ");

  useEffect(() => {
    if (!canManage || !menuOpen) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menuContainer.current?.contains(event.target)) {
        onToggleMenu();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [canManage, menuOpen, onToggleMenu]);

  return (
    <li className="wd-quiz-list-item flex items-center gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaRocket aria-hidden="true" className="shrink-0 text-lg text-green-700" />
      <div className="min-w-0 flex-1">
        <Link href={href} prefetch={false} className="wd-quiz-title break-words font-semibold text-neutral-900 no-underline hover:underline">
          {title}
        </Link>
        <p className="mb-0 mt-1 text-sm text-neutral-600">{details}</p>
        {!canManage && score !== undefined && (
          <p className="wd-quiz-score mb-0 mt-1 text-sm text-neutral-700">Score {score}/{quiz.points}</p>
        )}
      </div>
      {canManage && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            className="wd-quiz-status rounded px-2 py-1 hover:bg-neutral-100 disabled:cursor-wait"
            aria-label={`${publishAction} ${title}`}
            title={publishAction}
            disabled={pending}
            onClick={onTogglePublished}
          >
            <span aria-hidden="true">{quiz.published ? "✅" : "🚫"}</span>
          </button>
          <div
            ref={menuContainer}
            className="relative"
            onKeyDown={(event) => {
              if (menuOpen && event.key === "Escape") {
                event.preventDefault();
                onToggleMenu();
                menuTrigger.current?.focus();
              }
            }}
          >
            <button
              ref={menuTrigger}
              type="button"
              className="wd-quiz-menu-button rounded p-2 hover:bg-neutral-100"
              aria-label={`Options for ${title}`}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? menuId : undefined}
              onClick={onToggleMenu}
            >
              <IoEllipsisVertical aria-hidden="true" />
            </button>
            {menuOpen && (
              <div
                id={menuId}
                role="group"
                aria-label={`Options for ${title}`}
                className="wd-quiz-menu absolute end-0 top-full z-10 mt-1 w-44 rounded border border-neutral-300 bg-white py-1 shadow-lg"
              >
                <Link className={menuItemClass} href={href} prefetch={false}>Edit</Link>
                <button type="button" className={menuItemClass} disabled={pending} onClick={onDelete}>
                  Delete
                </button>
                <button type="button" className={menuItemClass} disabled={pending} onClick={onTogglePublished}>
                  {publishAction}
                </button>
                <div className="my-1 border-t border-neutral-200" />
                {sortOptions.map(({ field, label }) => (
                  <button key={field} type="button" className={menuItemClass} onClick={() => onSort(field)}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

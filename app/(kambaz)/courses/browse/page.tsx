"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../account/AccountContext";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import * as client from "../client";

export default function BrowseCourses() {
  const { currentUser } = useAccountContext();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>Browse courses</h1>
        <Link href="/dashboard" className="text-blue-600 underline">
          Dashboard
        </Link>
      </div>
      <hr />
      {currentUser?.role === "STUDENT" ? (
        <CourseCatalog key={currentUser._id} userId={currentUser._id} />
      ) : (
        <p>Sign in as a student to browse courses.</p>
      )}
    </div>
  );
}

function CourseCatalog({ userId }: { userId: string }) {
  const invalidateCourses = useCoursesStore((state) => state.invalidateCourses);
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        const [catalog, myCourses]: [Course[], Course[]] = await Promise.all([
          client.fetchAllCourses(),
          client.findMyCourses(),
        ]);
        if (active) {
          setCourses(catalog);
          setEnrolledIds(myCourses.map((course) => course._id));
        }
      } catch {
        if (active) setError("Unable to load courses.");
      }
    };

    loadCourses();
    return () => {
      active = false;
    };
  }, []);

  const toggleEnrollment = async (courseId: string, enrolled: boolean) => {
    setPending(true);
    setError("");
    try {
      if (enrolled) {
        await client.unenrollFromCourse(userId, courseId);
        setEnrolledIds((ids) => ids.filter((id) => id !== courseId));
      } else {
        await client.enrollIntoCourse(userId, courseId);
        setEnrolledIds((ids) => [...ids, courseId]);
      }
      invalidateCourses();
    } catch {
      setError("Unable to change your enrollment.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {!courses && !error && <p>Loading courses...</p>}
      {courses?.length === 0 && <p>No courses available.</p>}
      <ul className="m-0 list-none space-y-3 p-0">
        {courses?.map((course) => {
          const enrolled = enrolledIds.includes(course._id);
          return (
            <li
              key={course._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <h2 className="mb-2 text-lg font-semibold">{course.name}</h2>
                <p className="m-0 text-sm text-neutral-600">{course.description}</p>
              </div>
              <button
                type="button"
                id="wd-enrollment-click"
                className={
                  "ms-2 inline-flex items-center justify-center rounded " +
                  "px-3 py-1.5 text-sm font-medium text-white " +
                  (enrolled ? "bg-red-600" : "bg-green-600")
                }
                disabled={pending}
                onClick={() => toggleEnrollment(course._id, enrolled)}
              >
                {enrolled ? "Unenroll" : "Enroll"}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

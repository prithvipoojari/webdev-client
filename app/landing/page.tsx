import Link from "next/link";
import "../labs/lab2/tailwind/utilities.css";

const resourceLink = "text-sm font-medium text-slate-700 underline decoration-slate-400 underline-offset-4 hover:text-red-700";

export default function LandingPage() {
  return (
    <main id="wd-landing" className="mx-auto box-border w-full max-w-3xl px-5 py-12 font-sans text-slate-900 sm:py-20">
      <section className="rounded-2xl border border-solid border-slate-200 bg-slate-50 p-6 sm:p-10">
        <h1 className="m-0 text-3xl font-bold tracking-tight sm:text-5xl">Kambaz Quizzes</h1>
        <p className="mb-0 mt-4 leading-relaxed text-slate-700">
          This CS 5610 final project adds a Quizzes section to Kambaz.
        </p>
        <p id="wd-team" className="mb-0 mt-6 text-sm leading-relaxed">
          <strong className="block">Prithvi Manjunath Poojari</strong>
          <span className="text-slate-700">Section CS 5610-02</span>
        </p>
        <Link
          id="wd-open-kambaz"
          href="/account/signin"
          className="mt-6 inline-block rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
        >
          Open Kambaz
        </Link>
        <nav aria-label="Project resources" className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
          <a
            id="wd-client-repo"
            href="https://github.com/prithvipoojari/webdev-client/tree/project"
            target="_blank"
            rel="noreferrer"
            className={resourceLink}
          >
            Client repository
          </a>
          <a
            id="wd-server-repo"
            href="https://github.com/prithvipoojari/webdev-server/tree/project"
            target="_blank"
            rel="noreferrer"
            className={resourceLink}
          >
            Server repository
          </a>
          <a
            id="wd-design-doc"
            href="https://github.com/prithvipoojari/webdev-client/blob/project/DESIGN.md"
            target="_blank"
            rel="noreferrer"
            className={resourceLink}
          >
            Design and user document
          </a>
        </nav>
      </section>
    </main>
  );
}

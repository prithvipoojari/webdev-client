# Kambaz Quizzes

Kambaz Quizzes is a CS 5610 final project that adds a Quizzes section to Kambaz courses. Faculty can create, preview, and publish quizzes with multiple-choice, true/false, and fill-in-the-blank questions. Students can take published quizzes, receive scores, and review their latest attempt.

## Team

Prithvi Manjunath Poojari (solo), section CS 5610-02.

## Project links

- [Live landing page](https://webdev-client-git-project-prithvi-93be.vercel.app/landing)
- [Live API](https://webdev-server-project-ewht.onrender.com)
- [Server repository](https://github.com/prithvipoojari/webdev-server/tree/project)
- [Design and user document](DESIGN.md)

## Tech stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, Axios, Zustand, and Tiptap.

## Run locally

1. Install the client dependencies.

   ```bash
   npm install
   ```

2. Set the API address in `.env.development`.

   ```dotenv
   NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
   ```

3. Start the API using the server repository's README, then start the client.

   ```bash
   npm run dev
   ```

4. Open the [local landing page](http://localhost:3000/landing).

## Quiz code

The quiz pages, shared components, types, and API client live in `app/(kambaz)/courses/[cid]/quizzes/`.

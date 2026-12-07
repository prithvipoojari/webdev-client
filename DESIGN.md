# Kambaz Quizzes Design and User Document

## Goals

The Quizzes section gives instructors a place to create and manage assessments within a Kambaz course. Instructors can write questions, assign points, preview a quiz as a student would see it, and publish it when it is ready. Students can find published quizzes in their courses, submit answers, and review their score and most recent attempt. They can take a quiz again when its attempt limit allows it.

## Architecture

The Next.js client organizes quizzes under each course. The list, details, editor, preview, and quiz-taking screens use the same course navigation. Axios sends requests with credentials to the Express API. Express uses Mongoose models to read and write MongoDB documents.

MongoDB's `users` collection stores account information and roles. `courses` stores courses and records the creator for courses added through the app. `enrollments` connects users to courses. A `quizzes` document belongs to a course and contains its title, description, settings, publication status, and ordered questions. Multiple-choice options are embedded within their question. A `quizAttempts` document stores the quiz, course, student, attempt number, graded answers, score, and submission time.

Signing in establishes an Express session. The browser sends the session cookie with its API requests, and the server reads the user's identity and role from the session. The client uses the current user's course list to decide whether to display a course. The quiz API checks roles for its operations. Faculty and administrators can manage and preview quizzes. Students can open published quizzes and submit attempts. Each user can retrieve their own attempt count and latest attempt.

## Design decisions

Questions and choices are embedded because the editor loads and saves them with the rest of the quiz. Question and choice IDs stay stable when an item is edited. The server matches submitted answers to question IDs and matches multiple-choice answers to choice IDs. Every quiz save recomputes the total points from the question values, so the quiz total reflects the saved questions.

Attempts have a separate collection so submitting a quiz adds a record for that student without editing the quiz document. The server numbers attempts in order for each student and quiz and checks the configured limit before saving. The default is one attempt. A unique index on quiz, user, and attempt number prevents concurrent requests from saving the same number. If an insert collides, the server reads the latest attempt and checks the limit again before retrying. Deleting a quiz also deletes its attempts.

The server uses the same grading function for previews and student submissions. It compares multiple-choice IDs and True/False values. For fill-in questions, it trims the response and accepted answers, then compares them without regard to case. Correct answers earn the question's points. Unanswered questions earn zero. The API removes the answer key from quiz data sent to students. Result screens show the student's submitted answer and whether it was correct.

The editor keeps a local quiz draft while the instructor switches between **Details** and **Questions**. Each open question has its own draft. **Update Question** validates the changes and applies them to the quiz draft. All open question edits must be updated or canceled before the quiz can be saved. **Save** and **Save & Publish** send the draft to the API. **Cancel** discards it. TipTap provides rich-text editing for descriptions and questions and renders stored question text in read-only previews, quizzes, and results.

## User guide

### Faculty

From the landing page, select **Open Kambaz** and sign in with a faculty account. On the dashboard, enter a name and description under **New Course** and select **Add**. Open the course card, choose **Quizzes** in the course navigation, and select **+ Quiz**. The app creates an unpublished quiz and opens its details page.

Select **Edit**. On the **Details** tab, enter a title and description and configure available settings such as dates and the number of attempts. On the **Questions** tab, select **+ New Question**. Enter the title, points, and question text, then complete the answer field for the question type.

- **Multiple Choice** requires at least two answers. Mark the correct choice and use **+ Add Another Answer** if you need more options.
- **True/False** asks you to mark either **True** or **False** as correct.
- **Fill in the Blank** accepts one or more possible answers. Add a row for each accepted response.

Select **Update Question** to apply each question to the draft. Select **Save** to keep the changes and return to Quiz Details. Select **Preview** on that page to answer the quiz and review its grading without recording an attempt. From Preview, **Edit Quiz** opens the Questions tab directly. When the quiz is ready, select **Save & Publish** to make it available to students and return to the quiz list.

### Students

Sign in with a student account. On the dashboard, select **Browse courses**, then select **Enroll** for the course. Return to the dashboard, open that course, and choose **Quizzes**. Select a published quiz and choose **Start Quiz**. All questions appear on one page. Select an option or enter a response for each question, then choose **Submit Quiz**.

The results show the total score, your answer to each question, and whether it was correct. Select **Back to Quiz** to see **Last Attempt** with its submission time and results. Start the quiz again from this page if another attempt is allowed.

## Known limitations

Time Limit, Access Code, Webcam Required, Lock Questions After Answering, Show Correct Answers, One Question at a Time, and Shuffle Answers are stored and shown in the editor and quiz settings. The quiz-taking flow does not enforce those settings. The quiz list displays availability from the configured dates. Those dates do not block starting or submitting a published quiz.

# PassEduAI mobile: roadmap

Sources: the Hoppscotch API docs (PassEduAI Backend API) and the live web app at passeduai.com.

## Where we are

Done: launch splash, Welcome, Login (CBT ID / email / phone), Signup, Signup success, Forgot password (support contact), session handling (refresh, 401 retry, secure storage), and a placeholder Home.

## Routing rule (copied from the web app)

After login or on app start, the web app sends a student to:

| User state                                                       | Goes to                                                             |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| role is admin / teacher / parent / super_admin                   | Their own dashboard (web only). On mobile, show "Use passeduai.com" |
| has `schoolId`                                                   | Dashboard                                                           |
| `prepType = POST_UTME` and no `academicProfile`                  | Post-UTME setup                                                     |
| `prepType = POST_UTME` and has `academicProfile`                 | Dashboard                                                           |
| `prepType = JAMB` and has not picked both department and courses | Department + course setup                                           |
| `prepType = JAMB` and has picked both                            | Dashboard                                                           |
| no `prepType` and has picked neither department nor courses      | Prep selection                                                      |
| no `prepType` but has picked a department or courses             | Dashboard                                                           |

This becomes one `getNextRoute(user)` function. `src/app/index.tsx` and the login and signup success handlers will all use it.

## Phase 1: Onboarding ✅ built (src/features/onboarding)

1. **Prep selection** (JAMB or Post-UTME). Calls `PATCH /api/user/prep-type`.
2. **Department selection** (JAMB). Calls `GET /api/departments`, then **Course selection** with `GET /api/departments/:id/courses`. The student picks 4 subjects; English is always included and locked. Saves with `POST /api/user-courses { userId, departmentId, courseIds }`.
3. **Post-UTME academic profile**, a multi-step form:
   - target institution and course
   - JAMB score
   - 4 JAMB subjects
   - O-level grades

   Saves with `POST /api/user/academic-profile`. The response includes `projectedAggregate`, `competitiveness` and a **new accessToken**, which must be swapped into the session.

4. **Profile refresh**: `GET /api/user/:id/profile` (the web reads `res.data.data`). After each step, refresh the user, then route again using the table above.
5. Non-student roles get a "this account is for the web" screen.

Done means a new JAMB student and a new Post-UTME student can both sign up and finish setup, and both land on Home with no dead ends. Relaunching the app resumes at the right step.

## Phase 2: Main app shell

1. Bottom tabs: **Home**, **Practice**, **AI Tutor**, **Progress**, **Profile**.
2. **Home**:
   - greeting, prep type and target
   - AI credits balance (`user.aiCredits`)
   - "Start a practice exam" card
   - the student's subjects (`GET /api/user-courses/:userId`)
   - for Post-UTME students, a projected aggregate and competitiveness card
3. **Profile**:
   - details and CBT ID (with a copy button)
   - academic profile
   - change subjects or prep type (reuses the Phase 1 screens)
   - support, legal links, log out

Done means the full navigation exists, every tab renders, and Home and Profile show real data.

## Phase 3: Core features

### Exam endpoints now in the docs (added 6 Dec 2026)

| What                              | Call                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Generate a practice exam          | `POST /api/questions/generate-multiple { subjects: string[], exam_type: "practice" }`                                  |
| Generate a mock exam              | same call with `exam_type: "mock"`                                                                                     |
| Stream question generation        | `POST /api/questions/generate-multiple?stream=true`                                                                    |
| Questions for one subject         | `GET /api/questions/:subjectId`                                                                                        |
| Submit an exam                    | `/api/submit { attemptId, userId, subjects, duration, answers: [{ questionId, subject, userAnswer, correctAnswer }] }` |
| A student's attempts              | `GET /api/attempts/:userId`                                                                                            |
| One full attempt                  | `GET /api/:attemptId`                                                                                                  |
| Its correct / wrong / all answers | `GET /api/:attemptId/correct`, `/wrong`, `/full`                                                                       |

Subjects are sent by **name** ("English Language"), not by course id. The user object now also carries `mock_enabled` and `mock_registered`. Mock exams are probably gated on these.

None of the new endpoints has a response example yet, so the screens are built against a typed mock service shaped on our best guess. Each response shape is swapped in once the backend confirms it.

**Items 1 to 3 are ✅ built (src/features/exam)** and run on sample questions (`src/features/exam/mock`). The real endpoints are wired in `liveExamApi.ts`; set `EXPO_PUBLIC_EXAM_SOURCE=live` to use them. Its response readers are guesses until the docs gain examples.

1. **CBT exam**:
   - setup (practice or mock, subjects)
   - question screen with timer, question grid, flag and next/previous
   - submit confirmation
   - auto-submit when time runs out
2. **Results**: score, per-subject breakdown, review each answer (correct / wrong / all), "Explain with AI".
3. **Attempt history**: list of past exams, then each exam's results.
4. **AI Tutor**: chat that uses credits. Voice comes later.
5. **Analytics** ✅ built (src/features/progress): score trend, accuracy by subject, streak and a "focus next" subject, all computed from exam history. Weak _topics_ need topic tags on questions from the backend.
6. **Credits and plans**:
   - Starter ₦2,000/mo (100 credits)
   - Standard ₦5,000/mo (400 credits)
   - Custom top-up for returning subscribers

   Payment uses Paystack checkout in an in-app browser. Show the plans sheet whenever the backend returns "insufficient credits".

## Questions for the backend team

- **Custom API domain (urgent).** Some Nigerian networks block every `*.vercel.app` address: the backend times out on them, while the same server answers on Vercel's custom-domain IP (76.76.21.21). Students on those networks can't log in. Please serve the API from a custom domain such as `api.passeduai.com`.
- **Exam endpoints (new):**
  - Response examples for every new endpoint. What does `generate-multiple` return: an `attemptId`, the questions, and in what shape (options, answer key)?
  - What format does `?stream=true` send (SSE, NDJSON), and what does each chunk contain?
  - `Submit Exam` is listed as **GET** with a body. Should it be POST?
  - Submit expects the app to send `correctAnswer` for every question. That means the answer key reaches the phone before submission, so a student could read it. Can the server grade from `userAnswer` alone?
  - What does `duration` mean (seconds taken or time allowed), and is there a time limit per exam type?
  - `GET /api/:attemptId` sits at the API root. Is that the final path, or will it move under `/api/attempts/`?
  - What do `mock_enabled` and `mock_registered` control, and how does a student register for mock?
  - How many credits does each exam cost, and what error comes back when credits run out?
- Endpoints and response shapes for the AI tutor, analytics, and payment (transaction init and verify).
- `POST /api/signup` isn't in the docs, but the app and the website both use it. Please confirm it's the supported path.
- What is the response shape for `GET /user/:id/profile` and `PATCH /user/prep-type`? The docs show none.
- Is there a password reset flow, and should phone/CBT ID logins require a password?
- Universities list: "University of Ilorin" appears twice (UNILORIN and ILR).

## Also on the list

- Fix the splash layout on Android (Expo Go).
- Replace the Expo placeholder app icon and adaptive icon.

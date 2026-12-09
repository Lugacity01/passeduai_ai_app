import type { User } from "@/features/auth";

import type { ExamBackend } from "../exam.backend";
import type {
  AnswerSheet,
  AttemptDetail,
  Exam,
  GenerateExamInput,
  Question,
} from "../exam.types";
import { gradeExam } from "../grading";

import { bankQuestionsFor } from "./questionBank";

/** Mock exams follow JAMB pacing: about 40 seconds a question. */
const MOCK_SECONDS_PER_QUESTION = 40;
const PRACTICE_PER_SUBJECT = 4;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Held in memory: attempts are lost when the app restarts.
const attempts = new Map<string, AttemptDetail>();

/** Stands in for the exam endpoints until their responses are documented. */
export const mockExamApi: ExamBackend = {
  async generate({ subjects, examType }: GenerateExamInput): Promise<Exam> {
    await wait(700);
    const attemptId = `sample-${Date.now().toString(36)}`;

    const questions: Question[] = subjects.flatMap((subject) => {
      const bank = shuffle(bankQuestionsFor(subject));
      const picked =
        examType === "practice" ? bank.slice(0, PRACTICE_PER_SUBJECT) : bank;
      return picked.map((question, index) => ({
        ...question,
        id: `${attemptId}-${subject}-${index}`,
        subject,
      }));
    });

    return {
      attemptId,
      examType,
      subjects,
      questions,
      durationSeconds:
        examType === "mock"
          ? questions.length * MOCK_SECONDS_PER_QUESTION
          : null,
    };
  },

  async submit(
    _user: User,
    exam: Exam,
    answers: AnswerSheet,
    durationSeconds: number,
  ) {
    await wait(600);
    const detail = gradeExam(exam, answers, durationSeconds);
    attempts.set(detail.attemptId, detail);
    return detail;
  },

  async getAttempts() {
    await wait(300);
    return [...attempts.values()]
      .map(({ items: _items, ...summary }) => summary)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  },

  async getAttempt(attemptId: string) {
    await wait(300);
    const detail = attempts.get(attemptId);
    if (!detail) throw new Error("We couldn't find that exam.");
    return detail;
  },
};

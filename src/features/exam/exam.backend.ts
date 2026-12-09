import type { User } from "@/features/auth";

import type {
  AnswerSheet,
  AttemptDetail,
  AttemptSummary,
  Exam,
  GenerateExamInput,
} from "./exam.types";

/** What the exam screens need from a backend, real or mock. */
export interface ExamBackend {
  generate(input: GenerateExamInput): Promise<Exam>;
  submit(
    user: User,
    exam: Exam,
    answers: AnswerSheet,
    durationSeconds: number,
  ): Promise<AttemptDetail>;
  getAttempts(userId: string): Promise<AttemptSummary[]>;
  getAttempt(attemptId: string): Promise<AttemptDetail>;
}

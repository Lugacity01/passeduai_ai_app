import type { User } from "@/features/auth";
import { api } from "@/lib/api";

import type { ExamBackend } from "./exam.backend";
import type {
  AnswerSheet,
  AttemptDetail,
  AttemptSummary,
  Exam,
  ExamType,
  GenerateExamInput,
  Question,
  QuestionOption,
  ReviewItem,
} from "./exam.types";
import { gradeExam, summarize } from "./grading";

/*
 * The exam endpoints are documented without response examples, so every
 * reader below accepts the likely shapes (camelCase or snake_case, wrapped in
 * `data` or not). Tighten these once the backend confirms the shapes.
 */

type Json = Record<string, unknown>;

const LETTERS = ["a", "b", "c", "d", "e"];
const MOCK_SECONDS_PER_QUESTION = 40;

const isObject = (value: unknown): value is Json =>
  !!value && typeof value === "object" && !Array.isArray(value);

function pick(source: Json, ...keys: string[]): unknown {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
  }
  return undefined;
}

function text(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return undefined;
}

function number(value: unknown): number | undefined {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed)
    ? parsed
    : undefined;
}

function unwrap(body: unknown): unknown {
  return isObject(body) && body.data !== undefined ? body.data : body;
}

function readOptions(raw: unknown): QuestionOption[] {
  if (Array.isArray(raw)) {
    return raw.map((option, index) => {
      if (isObject(option)) {
        return {
          key: (
            text(pick(option, "key", "label", "option", "letter")) ??
            LETTERS[index]
          ).toLowerCase(),
          text: text(pick(option, "text", "value", "content")) ?? "",
        };
      }
      return { key: LETTERS[index], text: text(option) ?? "" };
    });
  }
  if (isObject(raw)) {
    return Object.entries(raw).map(([key, value]) => ({
      key: key.toLowerCase(),
      text: text(value) ?? "",
    }));
  }
  return [];
}

function readQuestion(raw: unknown, subject?: string): Question | null {
  if (!isObject(raw)) return null;
  const id = text(pick(raw, "id", "_id", "questionId", "question_id"));
  const body = text(pick(raw, "question", "text", "questionText", "body"));
  if (!id || !body) return null;

  return {
    id,
    subject:
      text(pick(raw, "subject", "subjectName", "subject_name")) ??
      subject ??
      "General",
    text: body,
    options: readOptions(pick(raw, "options", "choices")),
    correctAnswer: (
      text(pick(raw, "correctAnswer", "correct_answer", "answer")) ?? ""
    ).toLowerCase(),
    explanation: text(pick(raw, "explanation", "solution")),
  };
}

/** A flat list, `{ questions: [...] }`, or lists keyed by subject. */
function readQuestions(body: unknown): Question[] {
  const data = unwrap(body);
  const list = isObject(data) ? (data.questions ?? data) : data;

  if (Array.isArray(list)) {
    return list.flatMap((raw) => readQuestion(raw) ?? []);
  }
  if (isObject(list)) {
    return Object.entries(list).flatMap(([subject, items]) =>
      Array.isArray(items)
        ? items.flatMap((raw) => readQuestion(raw, subject) ?? [])
        : [],
    );
  }
  return [];
}

function readExamType(value: unknown): ExamType {
  return value === "mock" ? "mock" : "practice";
}

function readSummary(raw: unknown): AttemptSummary | null {
  if (!isObject(raw)) return null;
  const attemptId = text(pick(raw, "attemptId", "attempt_id", "_id", "id"));
  if (!attemptId) return null;

  const total =
    number(pick(raw, "total", "totalQuestions", "total_questions")) ?? 0;
  const correct = number(pick(raw, "correct", "score", "correctAnswers")) ?? 0;
  const subjects = pick(raw, "subjects");

  return {
    attemptId,
    examType: readExamType(pick(raw, "examType", "exam_type")),
    subjects: Array.isArray(subjects)
      ? subjects.flatMap((subject) => text(subject) ?? [])
      : [],
    correct,
    total,
    percentage:
      number(pick(raw, "percentage", "percent")) ??
      (total ? Math.round((correct / total) * 100) : 0),
    durationSeconds: number(pick(raw, "duration", "durationSeconds")) ?? 0,
    submittedAt:
      text(
        pick(raw, "submittedAt", "completedAt", "createdAt", "created_at"),
      ) ?? new Date().toISOString(),
    bySubject: [],
  };
}

export const liveExamApi: ExamBackend = {
  async generate({ subjects, examType }: GenerateExamInput): Promise<Exam> {
    const body = await api.post<unknown>("/api/questions/generate-multiple", {
      subjects,
      exam_type: examType,
    });
    const data = unwrap(body);
    const questions = readQuestions(body);
    if (questions.length === 0) {
      throw new Error(
        "The exam came back without questions. Please try again.",
      );
    }

    const record = isObject(data) ? data : {};
    return {
      attemptId:
        text(pick(record, "attemptId", "attempt_id", "_id", "id")) ??
        `local-${Date.now().toString(36)}`,
      examType,
      subjects,
      questions,
      durationSeconds:
        number(pick(record, "duration", "durationSeconds", "timeLimit")) ??
        (examType === "mock"
          ? questions.length * MOCK_SECONDS_PER_QUESTION
          : null),
    };
  },

  async submit(
    user: User,
    exam: Exam,
    answers: AnswerSheet,
    durationSeconds: number,
  ) {
    // The docs list this as GET with a body, which fetch can't send.
    await api.post("/api/submit", {
      attemptId: exam.attemptId,
      userId: user.id,
      subjects: exam.subjects,
      duration: durationSeconds,
      answers: exam.questions.map((question) => ({
        questionId: question.id,
        subject: question.subject,
        userAnswer: answers[question.id] ?? null,
        correctAnswer: question.correctAnswer,
      })),
    });
    return gradeExam(exam, answers, durationSeconds);
  },

  async getAttempts(userId: string) {
    const body = await api.get<unknown>(`/api/attempts/${userId}`);
    const data = unwrap(body);
    const list = isObject(data) ? (data.attempts ?? data.data) : data;
    return Array.isArray(list)
      ? list.flatMap((raw) => readSummary(raw) ?? [])
      : [];
  },

  async getAttempt(attemptId: string): Promise<AttemptDetail> {
    const [summaryBody, answersBody] = await Promise.all([
      api.get<unknown>(`/api/${attemptId}`),
      api.get<unknown>(`/api/${attemptId}/full`),
    ]);
    const summary = readSummary(unwrap(summaryBody));
    const answersData = unwrap(answersBody);
    const rawItems = isObject(answersData)
      ? (answersData.answers ?? answersData.items)
      : answersData;

    const items: ReviewItem[] = (
      Array.isArray(rawItems) ? rawItems : []
    ).flatMap((raw) => {
      if (!isObject(raw)) return [];
      const question = readQuestion(
        isObject(raw.question) ? { ...raw, ...raw.question } : raw,
      );
      if (!question) return [];
      const userAnswer =
        text(
          pick(raw, "userAnswer", "user_answer", "selected"),
        )?.toLowerCase() ?? null;
      return [
        {
          question,
          userAnswer,
          isCorrect:
            typeof raw.isCorrect === "boolean"
              ? raw.isCorrect
              : userAnswer !== null && userAnswer === question.correctAnswer,
        },
      ];
    });

    const subjects = [...new Set(items.map((item) => item.question.subject))];
    return summarize({
      attemptId,
      examType: summary?.examType ?? "practice",
      subjects: summary?.subjects.length ? summary.subjects : subjects,
      durationSeconds: summary?.durationSeconds ?? 0,
      submittedAt: summary?.submittedAt ?? new Date().toISOString(),
      items,
    });
  },
};

import type {
  AnswerSheet,
  AttemptDetail,
  Exam,
  ReviewItem,
  SubjectScore,
} from "./exam.types";

type DetailBase = Omit<
  AttemptDetail,
  "correct" | "total" | "percentage" | "bySubject"
>;

/** Fills in the totals and per-subject scores from the review items. */
export function summarize(base: DetailBase): AttemptDetail {
  const bySubject = new Map<string, SubjectScore>();
  for (const subject of base.subjects) {
    bySubject.set(subject, { subject, correct: 0, total: 0 });
  }
  for (const item of base.items) {
    const subject = item.question.subject;
    const score = bySubject.get(subject) ?? { subject, correct: 0, total: 0 };
    score.total += 1;
    if (item.isCorrect) score.correct += 1;
    bySubject.set(subject, score);
  }

  const total = base.items.length;
  const correct = base.items.filter((item) => item.isCorrect).length;

  return {
    ...base,
    correct,
    total,
    percentage: total === 0 ? 0 : Math.round((correct / total) * 100),
    bySubject: [...bySubject.values()].filter((score) => score.total > 0),
  };
}

/** Marks an exam on the device. */
export function gradeExam(
  exam: Exam,
  answers: AnswerSheet,
  durationSeconds: number,
): AttemptDetail {
  const items: ReviewItem[] = exam.questions.map((question) => {
    const userAnswer = answers[question.id] ?? null;
    return {
      question,
      userAnswer,
      isCorrect: userAnswer !== null && userAnswer === question.correctAnswer,
    };
  });

  return summarize({
    attemptId: exam.attemptId,
    examType: exam.examType,
    subjects: exam.subjects,
    durationSeconds,
    submittedAt: new Date().toISOString(),
    items,
  });
}

/** "12:04" or "1:05:09". */
export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** "45 s", "12 min" or "1 h 5 min". */
export function formatTaken(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function scoreTone(percentage: number) {
  if (percentage >= 70) return "success" as const;
  if (percentage >= 50) return "warning" as const;
  return "danger" as const;
}

export const EXAM_TYPE_LABEL = {
  practice: "Practice",
  mock: "Mock exam",
} as const;
